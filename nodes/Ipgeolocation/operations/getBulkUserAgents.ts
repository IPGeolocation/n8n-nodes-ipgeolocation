import { INodeProperties } from 'n8n-workflow';
import { requireUserAgents } from './requireNonEmptyList';

export const getBulkUserAgents: INodeProperties[] = [
	{
		displayName: 'User Agent Strings',
		name: 'uaStrings',
		type: 'fixedCollection',
		typeOptions: {
			multipleValues: true,
		},
		placeholder: 'Add User-Agent',
		default: {},
		displayOptions: {
			show: {
				operation: ['getBulkUserAgent'],
			},
		},
		options: [
			{
				name: 'values',
				displayName: 'User Agent',
				values: [
					{
						displayName: 'User Agent String',
						name: 'uaString',
						type: 'string',
						default: '',
						placeholder: 'e.g., Mozilla/5.0 (Windows NT 10.0; Win64; x64)...',
						hint: 'Enter a User-Agent string, or an expression that returns a list of them. Add more entries to send multiple.',
						description: 'One User-Agent string, or a list mapped from an earlier step, such as the user agent field of an Aggregate node',
					},
				],
			},
		],
		routing: {
			send: {
				preSend: [requireUserAgents],
			},
			request: {
				body: {
					uaStrings: '={{ ($value.values || []).flatMap((entry) => entry.uaString).filter((ua) => ua !== undefined && ua !== null && String(ua).trim() !== "").map((ua) => String(ua)) }}',
				},
			},
		},
	},
];
