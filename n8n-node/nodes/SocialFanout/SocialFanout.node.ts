import { NodeConnectionTypes } from 'n8n-workflow';
import type { INodeType, INodeTypeDescription } from 'n8n-workflow';

export class SocialFanout implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Social Fanout',
		name: 'socialFanout',
		icon: { light: 'file:socialfanout.svg', dark: 'file:socialfanout.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Check, publish or schedule a post with Social Fanout',
		defaults: { name: 'Social Fanout' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'socialFanoutApi', required: true }],
		requestDefaults: {
			baseURL: '={{$credentials.baseUrl}}',
			headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Post', value: 'post' },
					{ name: 'Connection', value: 'connection' },
					{ name: 'Provider', value: 'provider' },
					{ name: 'Job', value: 'job' },
				],
				default: 'post',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['post'] } },
				options: [
					{
						name: 'Publish',
						value: 'publish',
						action: 'Publish a post',
						description: 'Send one post to one or more connected accounts',
						routing: { request: { method: 'POST', url: '/v1/publish' } },
					},
				],
				default: 'publish',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['connection'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many connections',
						description: 'List the social accounts connected to this API key',
						routing: { request: { method: 'GET', url: '/v1/connections' } },
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['provider'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many providers',
						description: 'List the networks this Social Fanout server supports',
						routing: { request: { method: 'GET', url: '/v1/providers' } },
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['job'] } },
				options: [
					{
						name: 'Get',
						value: 'get',
						action: 'Get a job',
						description: 'Read the receipt for one publishing job',
						routing: { request: { method: 'GET', url: '=/v1/jobs/{{encodeURIComponent($parameter.jobId)}}' } },
					},
				],
				default: 'get',
			},
			{
				displayName: 'Text',
				name: 'text',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				required: true,
				displayOptions: { show: { resource: ['post'], operation: ['publish'] } },
				description: 'The post text. The same text goes to every target.',
				routing: { send: { type: 'body', property: 'text' } },
			},
			{
				displayName: 'Targets',
				name: 'targets',
				type: 'string',
				default: 'bluesky',
				required: true,
				placeholder: 'bluesky, threads, linkedin',
				displayOptions: { show: { resource: ['post'], operation: ['publish'] } },
				description:
					'Comma-separated platform names, up to 20. Use the names shown for your connected accounts (Connection > Get Many).',
				routing: {
					send: {
						type: 'body',
						property: 'targets',
						value: '={{ $value.split(",").map((name) => name.trim()).filter((name) => name) }}',
					},
				},
			},
			{
				displayName: 'Dry Run',
				name: 'dryRun',
				type: 'boolean',
				required: true,
				default: true,
				displayOptions: { show: { resource: ['post'], operation: ['publish'] } },
				description:
					'Whether to check routing and limits without posting. Turn off to publish or schedule the post.',
				routing: { send: { type: 'body', property: 'dryRun' } },
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['post'], operation: ['publish'] } },
				options: [
					{
						displayName: 'Media URLs',
						name: 'mediaUrls',
						type: 'string',
						default: '',
						placeholder: 'https://example.com/image.jpg',
						description: 'Comma-separated public HTTPS URLs of images or video to attach',
						routing: {
							send: {
								type: 'body',
								property: 'mediaUrls',
								value: '={{ $value.split(",").map((url) => url.trim()).filter((url) => url) }}',
							},
						},
					},
					{
						displayName: 'Scheduled At',
						name: 'scheduledAt',
						type: 'dateTime',
						default: '',
						description: 'When to publish. Leave empty to publish now.',
						routing: { send: { type: 'body', property: 'scheduledAt' } },
					},
				],
			},
			{
				displayName: 'Job ID',
				name: 'jobId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: { show: { resource: ['job'], operation: ['get'] } },
				description: 'The jobId returned by a publish request',
			},
		],
	};
}
