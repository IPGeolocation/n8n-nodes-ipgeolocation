import { INodeProperties } from 'n8n-workflow';

export const getIPGeolocation: INodeProperties[] = [
	{
		displayName: 'IP Address',
		name: 'ipGeolocation',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. 8.8.8.8',
		hint: 'Enter a valid IPv4 or IPv6 address',
		displayOptions: {
			show: {
				operation: ['getIpInfo'],
			},
		},
		description: 'The IP address to look up',
		routing: {
			request: {
				qs: {
					ip: '={{$parameter["ipGeolocation"]}}',
				},
			},
		},
	},
	{
		displayName: 'Include',
		name: 'ipGeolocationInclude',
		type: 'multiOptions',
		options: [
			{ name: 'Abuse', value: 'abuse' },
			{ name: 'All', value: 'all' },
			{ name: 'DMA Code', value: 'dma_code' },
			{ name: 'Geo Accuracy', value: 'geo_accuracy' },
			{ name: 'Security', value: 'security' },
			{ name: 'User Agent', value: 'user_agent' },
		],
		default: ['all'],
		hint: 'Select the information to include in the response (Paid Plan)',
		displayOptions: {
			show: {
				operation: ['getIpInfo'],
				'@version': [1],
			},
		},
		description:
			'Choose which fields to include in the response. Select multiple options if needed. Selecting "All" will include all available fields',
		routing: {
			request: {
				qs: {
					include: '={{$parameter["ipGeolocationInclude"].join(",")}}',
				},
			},
		},
	},
	// Version 1 keeps its original default so saved workflows behave the same.
	// Version 2 starts with no extra data, which uses the fewest credits.
	{
		displayName: 'Include',
		name: 'ipGeolocationInclude',
		type: 'multiOptions',
		options: [
			{ name: 'Abuse', value: 'abuse' },
			{ name: 'All', value: 'all' },
			{ name: 'DMA Code', value: 'dma_code' },
			{ name: 'Geo Accuracy', value: 'geo_accuracy' },
			{ name: 'Security', value: 'security' },
			{ name: 'User Agent', value: 'user_agent' },
		],
		default: [],
		hint: 'Leave empty for the standard response. Security (+2) and Abuse (+1) use extra credits per IP.',
		displayOptions: {
			show: {
				operation: ['getIpInfo'],
				'@version': [{ _cnd: { gte: 2 } }],
			},
		},
		description:
			'Extra data to add to the response. Needs a paid plan. Select multiple options if needed. "All" includes Security and Abuse, so it uses the most credits.',
		routing: {
			request: {
				qs: {
					// Left out of the request when empty.
					include: '={{ $value.length ? $value.join(",") : undefined }}',
				},
			},
		},
	},
	{
		displayName: 'Fields',
		name: 'ipGeolocationFields',
		type: 'string',
		default: '',
		placeholder: 'e.g., location,security.threat_score,asn.organization,abuse.emails',
		hint: 'Comma-separated fields to return, e.g. location.city, security.threat_score. Leave empty to return all fields.',
		displayOptions: {
			show: {
				operation: ['getIpInfo'],
			},
		},
		description: 'Fields to include in the API response, separated by commas. Use dot notation for nested fields.',
		routing: {
			request: {
				qs: {
					fields: '={{$parameter["ipGeolocationFields"]}}',
				},
			},
		},
	},
	{
		displayName: 'Exclude',
		name: 'ipGeolocationExclude',
		type: 'string',
		default: '',
		placeholder: 'e.g., location,security.threat_score,asn.organization,abuse.emails',
		hint: 'Comma-separated fields to leave out, e.g. location.city, security.threat_score.',
		displayOptions: {
			show: {
				operation: ['getIpInfo'],
			},
		},
		description: 'Fields to leave out of the API response, separated by commas. Use dot notation for nested fields.',
		routing: {
			request: {
				qs: {
					excludes: '={{$parameter["ipGeolocationExclude"]}}',
				},
			},
		},
	},
];
