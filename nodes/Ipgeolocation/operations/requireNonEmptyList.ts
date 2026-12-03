import {
	NodeOperationError,
	type IExecuteSingleFunctions,
	type IHttpRequestOptions,
} from 'n8n-workflow';

// Stops a bulk request before it is sent when its list is empty, for example when the
// field mapped from an earlier step has no values. The API would only answer "Bad request".
export function requireNonEmptyList(field: string, message: string, description: string) {
	return async function (
		this: IExecuteSingleFunctions,
		requestOptions: IHttpRequestOptions,
	): Promise<IHttpRequestOptions> {
		const list = (requestOptions.body as Record<string, unknown> | undefined)?.[field];
		if (!Array.isArray(list) || list.length === 0) {
			throw new NodeOperationError(this.getNode(), message, {
				description,
				itemIndex: this.getItemIndex(),
			});
		}
		return requestOptions;
	};
}

const mappedFieldHint = 'or check that the field you mapped from an earlier step has values.';

export const requireIps = requireNonEmptyList(
	'ips',
	'No IP addresses to look up',
	`Add at least one IP address, ${mappedFieldHint}`,
);

export const requireUserAgents = requireNonEmptyList(
	'uaStrings',
	'No user agents to look up',
	`Add at least one user agent string, ${mappedFieldHint}`,
);
