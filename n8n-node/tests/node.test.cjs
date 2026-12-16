const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { dirname, resolve } = require('node:path');
const { Expression, NodeConnectionTypes } = require('n8n-workflow');
const pkg = require('../package.json');
const example = require('../examples/preview-post.json');
const [nodeFile] = pkg.n8n.nodes;
const [credFile] = pkg.n8n.credentials;
const node = new (require('../' + nodeFile).SocialFanout)().description;
const cred = new (require('../' + credFile).SocialFanoutApi)();
const field = (name) => node.properties.find((p) => p.name === name);
const route = (resource) => node.properties.find(
	(p) => p.name === 'operation' && p.displayOptions.show.resource.includes(resource),
).options[0].routing.request;
const evaluate = (expression, data) => new Expression({}).resolveSimpleParameterValue(expression, data);

test('manifest loads one node with a matching credential and themed icons', () => {
	assert.deepEqual(node.inputs, [NodeConnectionTypes.Main]);
	assert.deepEqual(node.outputs, [NodeConnectionTypes.Main]);
	assert.deepEqual(node.credentials, [{ name: cred.name, required: true }]);
	for (const [file, icon] of [[nodeFile, node.icon], [credFile, cred.icon]]) {
		for (const variant of [icon.light, icon.dark]) {
			assert.ok(existsSync(resolve(__dirname, '..', dirname(file), variant.slice(5))));
		}
	}
	assert.equal(require('../dist/nodes/SocialFanout/SocialFanout.node.json').node, pkg.name + '.' + node.name);
});

test('credentials mask keys, test with a read, and send the key in a header only', () => {
	const apiKey = cred.properties.find((p) => p.name === 'apiKey');
	assert.ok(apiKey.required && apiKey.typeOptions.password);
	assert.equal(apiKey.default, '');
	assert.equal(cred.test.request.url, '/v1/connections');
	assert.equal(cred.properties.find((p) => p.name === 'baseUrl').default, 'https://socialfanout.com');
	const data = { $credentials: { apiKey: 'fixture', baseUrl: 'https://example.org' } };
	assert.equal(evaluate(node.requestDefaults.baseURL, data), data.$credentials.baseUrl);
	assert.equal(evaluate(cred.test.request.baseURL, data), data.$credentials.baseUrl);
	assert.equal(evaluate(cred.authenticate.properties.headers['x-api-key'], data), 'fixture');
	assert.deepEqual(Object.keys(cred.authenticate.properties), ['headers']);
});

test('all four operations use the expected HTTP methods and encode the job ID', () => {
	assert.deepEqual(route('post'), { method: 'POST', url: '/v1/publish' });
	assert.deepEqual(route('connection'), { method: 'GET', url: '/v1/connections' });
	assert.deepEqual(route('provider'), { method: 'GET', url: '/v1/providers' });
	assert.equal(route('job').method, 'GET');
	assert.equal(evaluate(route('job').url, { $parameter: { jobId: 'a/b ?' } }), '/v1/jobs/a%2Fb%20%3F');
});

test('preview stays visible and enabled by default, and is sent as a boolean', () => {
	const dryRun = field('dryRun');
	assert.equal(dryRun.type, 'boolean');
	assert.equal(dryRun.default, true);
	assert.equal(dryRun.required, true);
	assert.deepEqual(dryRun.routing.send, { type: 'body', property: 'dryRun' });
	assert.deepEqual(field('text').routing.send, { type: 'body', property: 'text' });
});

test('n8n expressions trim comma-separated lists and ignore empty values', () => {
	const targets = field('targets').routing.send;
	assert.equal(targets.property, 'targets');
	assert.deepEqual(evaluate(targets.value, { $value: 'bluesky, discord, , ' }), ['bluesky', 'discord']);
	const [media, schedule] = field('additionalFields').options;
	assert.deepEqual(evaluate(media.routing.send.value, { $value: ' https://example.org/a.jpg, ' }), ['https://example.org/a.jpg']);
	assert.equal(media.routing.send.property, 'mediaUrls');
	assert.equal(schedule.routing.send.property, 'scheduledAt');
});

test('the example has a manual trigger, no credentials and no live publication', () => {
	assert.equal(example.active, false);
	assert.equal(example.nodes.some((n) => n.credentials), false);
	const [start, preview] = example.nodes;
	assert.equal(start.type, 'n8n-nodes-base.manualTrigger');
	assert.equal(example.connections[start.name].main[0][0].node, preview.name);
	assert.equal(preview.type, pkg.name + '.' + node.name);
	assert.equal(preview.parameters.dryRun, true);
	assert.equal(preview.parameters.operation, 'publish');
});
