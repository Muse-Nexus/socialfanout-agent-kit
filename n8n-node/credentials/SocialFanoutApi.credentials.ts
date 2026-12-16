import type { Icon, IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

export class SocialFanoutApi implements ICredentialType {
	name = 'socialFanoutApi';

	displayName = 'Social Fanout API';

	icon: Icon = {
		light: 'file:../nodes/SocialFanout/socialfanout.svg',
		dark: 'file:../nodes/SocialFanout/socialfanout.dark.svg',
	};

	documentationUrl = 'https://socialfanout.com/docs/api.md';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your Social Fanout API key. It starts with spk_.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://socialfanout.com',
			description: 'Use the default for hosted accounts. For self-hosting, enter your own trusted server URL.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { 'x-api-key': '={{$credentials.apiKey}}' } },
	};

	test: ICredentialTestRequest = {
		request: { baseURL: '={{$credentials.baseUrl}}', url: '/v1/connections' },
	};
}
