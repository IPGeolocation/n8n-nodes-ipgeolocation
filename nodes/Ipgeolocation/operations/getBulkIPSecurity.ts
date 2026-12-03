import { INodeProperties } from 'n8n-workflow';
import { requireIps } from './requireNonEmptyList';

export const getBulkIPSecurity: INodeProperties[] = [
	{
		displayName: 'IP Addresses',
		name: 'ipsBulkSecurity',
		type: 'fixedCollection',
		required: true,
		typeOptions: {
			multipleValues: true,
		},
		default: {},
		placeholder: 'Add IP Address',
		displayOptions: {
			show: {
				operation: ['getBulkIPSecurity'],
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
						name: 'ipSec',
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
					ips: '={{ ($value.values || []).flatMap((entry) => entry.ipSec).filter((ip) => ip !== undefined && ip !== null).flatMap((ip) => String(ip).split(/[\\s,]+/)).filter((ip) => ip !== "") }}',
				},
			},
		},
	},
	{
		displayName: 'Fields',
		name: 'bulkIpSecurityFields',
		type: 'string',
		default: '',
		placeholder: 'e.g., security.threat_score,security.is_vpn',
		hint: 'Comma-separated list of fields to return in the response. Use dot notation for nested fields (e.g. security.is_tor, security.threat_score). Leave empty to return all fields.',
		displayOptions: {
			show: {
				operation: ['getBulkIPSecurity'],
			},
		},
		description: 'Defines which fields should be included in the API response',
		routing: {
			request: {
				qs: {
					fields: '={{$parameter["bulkIpSecurityFields"]}}',
				},
			},
		},
	},
	{
		displayName: 'Exclude',
		name: 'bulkIpSecurityExclude',
		type: 'string',
		default: '',
		placeholder: 'e.g., security.threat_score,security.is_relay',
		hint: 'Comma-separated list of fields to exclude from the response. Use dot notation for nested fields (e.g. security.threat_score,security.is_relay).',
		displayOptions: {
			show: {
				operation: ['getBulkIPSecurity'],
			},
		},
		description: 'Defines which fields should be excluded from the API response',
		routing: {
			request: {
				qs: {
					excludes: '={{$parameter["bulkIpSecurityExclude"]}}',
				},
			},
		},
	},
];
