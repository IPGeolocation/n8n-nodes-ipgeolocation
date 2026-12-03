import { INodeProperties } from 'n8n-workflow';
import { requireIps } from './requireNonEmptyList';

export const getBulkIPGeolocation: INodeProperties[] = [
	{
		displayName: 'IP Addresses',
		name: 'ipsBulkGeo',
		type: 'fixedCollection',
		required: true,
		typeOptions: {
			multipleValues: true,
		},
		default: {},
		placeholder: 'Add IP Address',
		displayOptions: {
			show: {
				operation: ['getBulkIpGeolocation'],
			},
		},
		description:
			'IP addresses to look up (maximum 50,000). Add them one per entry, or map a list from an earlier step, such as the IP field of an Aggregate node.',
		options: [
			{
				name: 'values',
				displayName: 'IP Address',
				values: [
					{
						displayName: 'IP Address',
						name: 'ipGeo',
						type: 'string',
						required: true,
						default: '',
						placeholder: 'e.g., 8.8.8.8',
						hint: 'An IPv4 or IPv6 address, a comma-separated list, or an expression that returns a list',
						description: 'One IP address, several separated by commas, or a list mapped from an earlier step',
					},
				],
			},
		],
		routing: {
			send: {
				preSend: [requireIps],
			},
			request: {
				method: 'POST',
				body: {
					ips: '={{ ($value.values || []).flatMap((entry) => entry.ipGeo).filter((ip) => ip !== undefined && ip !== null).flatMap((ip) => String(ip).split(/[\\s,]+/)).filter((ip) => ip !== "") }}',
				},
			},
		},
	},
	{
		displayName: 'Include',
		name: 'bulkIpGeolocationInclude',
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
				operation: ['getBulkIpGeolocation'],
				'@version': [1],
			},
		},
		description:
			'Choose which fields to include in the response. Select multiple options if needed. Selecting "All" will include all available fields',
		routing: {
			request: {
				qs: {
					include: '={{$parameter["bulkIpGeolocationInclude"].join(",")}}',
				},
			},
		},
	},
	// Version 1 keeps its original default so saved workflows behave the same.
	// Version 2 starts with no extra data, which uses the fewest credits.
	{
		displayName: 'Include',
		name: 'bulkIpGeolocationInclude',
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
		hint: 'Leave empty for the standard response. Extra data needs a paid plan, and Security (+2) and Abuse (+1) use extra credits per IP.',
		displayOptions: {
			show: {
				operation: ['getBulkIpGeolocation'],
				'@version': [{ _cnd: { gte: 2 } }],
			},
		},
		description:
			'Extra data to add to the response. Select multiple options if needed. "All" includes Security and Abuse, so it uses the most credits.',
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
		name: 'bulkIpGeolocationFields',
		type: 'string',
		default: '',
		placeholder: 'e.g., location,security.threat_score,asn.organization,abuse.emails',
		hint: 'Comma-separated list of fields to return in the response. Use dot notation for nested fields (e.g. location.city, security.threat_score). Leave empty to return all fields.',
		displayOptions: {
			show: {
				operation: ['getBulkIpGeolocation'],
			},
		},
		description: 'Defines which fields should be included in the API response',
		routing: {
			request: {
				qs: {
					fields: '={{$parameter["bulkIpGeolocationFields"]}}',
				},
			},
		},
	},
	{
		displayName: 'Exclude',
		name: 'bulkIpGeolocationExclude',
		type: 'string',
		default: '',
		placeholder: 'e.g., location,security.threat_score,asn.organization,abuse.emails',
		hint: 'Comma-separated list of fields to exclude from the response. Use dot notation for nested fields (e.g. location.city, security.threat_score).',
		displayOptions: {
			show: {
				operation: ['getBulkIpGeolocation'],
			},
		},
		description: 'Defines which fields should be excluded from the API response',
		routing: {
			request: {
				qs: {
					excludes: '={{$parameter["bulkIpGeolocationExclude"]}}',
				},
			},
		},
	},
];
