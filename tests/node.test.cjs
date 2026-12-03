const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Workflow, NodeHelpers } = require('n8n-workflow');
const { Ipgeolocation } = require('../dist/nodes/Ipgeolocation/Ipgeolocation.node.js');
const { IpgeolocationApi } = require('../dist/credentials/IpgeolocationApi.credentials.js');

const description = new Ipgeolocation().description;
const routes = {
	getAbuseInfo: ['GET', '/v3/abuse'],
	getAsnInfo: ['GET', '/v3/asn'],
	getAstronomy: ['GET', '/v3/astronomy'],
	getAstronomyTimeseries: ['GET', '/v3/astronomy/timeSeries'],
	getBulkIpGeolocation: ['POST', '/v3/ipgeo-bulk'],
	getBulkIPSecurity: ['POST', '/v3/security-bulk'],
	getBulkUserAgent: ['POST', '/v3/user-agent-bulk'],
	getIpInfo: ['GET', '/v3/ipgeo'],
	getIpSecurityInfo: ['GET', '/v3/security'],
	getTimeConversion: ['GET', '/v3/timezone/convert'],
	getTimezone: ['GET', '/v3/timezone'],
	getUserAgent: ['POST', '/v3/user-agent'],
};

test('existing workflows keep the same node, credential and operation identifiers', () => {
	assert.equal(description.name, 'ipgeolocation');
	// Version 1 stays available, so saved workflows keep working. New nodes use version 2.
	assert.deepEqual(description.version, [1, 2]);
	assert.equal(description.defaultVersion, 2);
	assert.deepEqual(description.inputs, ['main']);
	assert.deepEqual(description.outputs, ['main']);
	assert.deepEqual(description.credentials, [{ name: 'ipgeolocationApi', required: true }]);
	assert.equal(description.requestDefaults.baseURL, 'https://api.ipgeolocation.io');
	const operation = description.properties.find((p) => p.name === 'operation');
	assert.equal(operation.default, 'getIpInfo');
	assert.deepEqual(operation.options.map((o) => o.value).sort(), Object.keys(routes).sort());
});

for (const [operation, [method, url]] of Object.entries(routes)) {
	test(`${operation} keeps its HTTP method and endpoint`, () => {
		const option = description.properties.find((p) => p.name === 'operation').options.find((o) => o.value === operation);
		assert.deepEqual(option.routing.request, { method, url });
	});
}

function makeNode(parameters, typeVersion = 1) {
	return {
		id: 'test', name: 'IPGeolocation', type: 'n8n-nodes-ipgeolocation.ipgeolocation',
		typeVersion, position: [0, 0], parameters,
	};
}

// Resolves a property's request options the way n8n's routing does: $value is the
// parameter value with its expressions already resolved against the input item.
function resolveProperty(name, parameters, { input = {}, typeVersion = 1 } = {}) {
	const node = makeNode(parameters, typeVersion);
	const workflow = new Workflow({
		id: 'test', nodes: [node], connections: {}, active: false,
		nodeTypes: { getByNameAndVersion: () => ({ description }) },
	});
	const property = description.properties.find((p) => p.name === name && NodeHelpers.displayParameter(node.parameters, p, node));
	assert.ok(property, `${name} is visible`);
	const items = [{ json: input }];
	const $value = workflow.expression.getParameterValue(workflow.nodes[node.name].parameters[name], null, 0, 0, node.name, items, 'manual', {});
	return workflow.expression.getParameterValue(property.routing.request, null, 0, 0, node.name, items, 'manual', { $value });
}

function defaultsFor(parameters, typeVersion) {
	return NodeHelpers.getNodeParameters(description.properties, parameters, true, false, makeNode(parameters, typeVersion), description);
}

const ips = ['8.8.8.8', '2001:4860:4860::8888'];
for (const [operation, property, field] of [
	['getBulkIpGeolocation', 'ipsBulkGeo', 'ipGeo'],
	['getBulkIPSecurity', 'ipsBulkSecurity', 'ipSec'],
]) {
	test(`${operation} preserves IPv4 and IPv6 in the JSON body`, () => {
		assert.deepEqual(resolveProperty(property, {
			operation, [property]: { values: ips.map((ip) => ({ [field]: ip })) },
		}), { method: 'POST', body: { ips } });
	});
}

for (const [operation, property, field] of [
	['getBulkIpGeolocation', 'ipsBulkGeo', 'ipGeo'],
	['getBulkIPSecurity', 'ipsBulkSecurity', 'ipSec'],
]) {
	test(`${operation} takes a list mapped from an earlier step`, () => {
		// For example after an Aggregate node: one item with { ip: [...] }
		assert.deepEqual(resolveProperty(property, {
			operation, [property]: { values: [{ [field]: '={{ $json.ip }}' }] },
		}, { input: { ip: ips } }), { method: 'POST', body: { ips } });
	});

	test(`${operation} resolves an expression for a single IP`, () => {
		assert.deepEqual(resolveProperty(property, {
			operation, [property]: { values: [{ [field]: '={{ $json.ip }}' }, { [field]: '1.1.1.1' }] },
		}, { input: { ip: ips[0] } }), { method: 'POST', body: { ips: [ips[0], '1.1.1.1'] } });
	});

	test(`${operation} splits comma-separated IPs and drops empty entries`, () => {
		assert.deepEqual(resolveProperty(property, {
			operation, [property]: { values: [{ [field]: ' 8.8.8.8, 1.1.1.1 ' }, { [field]: '' }, { [field]: ips[1] }] },
		}), { method: 'POST', body: { ips: ['8.8.8.8', '1.1.1.1', ips[1]] } });
	});

	test(`${operation} never sends an unresolved expression`, () => {
		const { body } = resolveProperty(property, {
			operation, [property]: { values: [{ [field]: '={{ $json.ip }}' }] },
		}, { input: { ip: ips } });
		assert.ok(body.ips.every((ip) => !String(ip).includes('{{')));
	});
}

test('bulk user agents take a list mapped from an earlier step without splitting on commas', () => {
	const uaStrings = ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)', 'curl/8.0'];
	assert.deepEqual(resolveProperty('uaStrings', {
		operation: 'getBulkUserAgent', uaStrings: { values: [{ uaString: '={{ $json.user_agent }}' }] },
	}, { input: { user_agent: uaStrings } }), { body: { uaStrings } });
});

for (const [operation, propertyName, entryField, bodyField, message] of [
	['getBulkIpGeolocation', 'ipsBulkGeo', 'ipGeo', 'ips', 'No IP addresses to look up'],
	['getBulkIPSecurity', 'ipsBulkSecurity', 'ipSec', 'ips', 'No IP addresses to look up'],
	['getBulkUserAgent', 'uaStrings', 'uaString', 'uaStrings', 'No user agents to look up'],
]) {
	test(`${operation} stops with a clear message when the list is empty`, async () => {
		const [check] = description.properties.find((p) => p.name === propertyName).routing.send.preSend;
		const context = { getNode: () => makeNode({ operation }), getItemIndex: () => 0 };
		// For example an Aggregate field with no values, plus an entry left blank
		const { body } = resolveProperty(propertyName, {
			operation, [propertyName]: { values: [{ [entryField]: '={{ $json.list }}' }, { [entryField]: '' }] },
		}, { input: { list: [] } });
		assert.deepEqual(body, { [bodyField]: [] });
		await assert.rejects(check.call(context, { body }), { message });
		const filled = { body: { [bodyField]: ['8.8.8.8'] } };
		assert.equal(await check.call(context, filled), filled);
	});
}

test('version 1 nodes keep Include = All so saved workflows behave the same', () => {
	assert.deepEqual(defaultsFor({ operation: 'getIpInfo' }, 1).ipGeolocationInclude, ['all']);
	assert.deepEqual(defaultsFor({ operation: 'getBulkIpGeolocation' }, 1).bulkIpGeolocationInclude, ['all']);
	assert.deepEqual(resolveProperty('ipGeolocationInclude', { operation: 'getIpInfo' }), { qs: { include: 'all' } });
});

test('version 2 nodes start with no extra data in Include', () => {
	assert.deepEqual(defaultsFor({ operation: 'getIpInfo' }, 2).ipGeolocationInclude, []);
	assert.deepEqual(defaultsFor({ operation: 'getBulkIpGeolocation' }, 2).bulkIpGeolocationInclude, []);
	assert.deepEqual(resolveProperty('ipGeolocationInclude', { operation: 'getIpInfo', ipGeolocationInclude: ['security'] }, { typeVersion: 2 }), { qs: { include: 'security' } });
});

test('version 2 nodes leave include out of the request when Include is empty', () => {
	for (const [operation, property] of [
		['getIpInfo', 'ipGeolocationInclude'],
		['getBulkIpGeolocation', 'bulkIpGeolocationInclude'],
	]) {
		assert.deepEqual(resolveProperty(property, { operation, [property]: [] }, { typeVersion: 2 }), { qs: { include: undefined } });
		assert.deepEqual(resolveProperty(property, { operation, [property]: ['security', 'abuse'] }, { typeVersion: 2 }), { qs: { include: 'security,abuse' } });
	}
});

test('every action has its own short description', () => {
	const actions = description.properties.find((p) => p.name === 'operation').options.map((o) => o.action);
	assert.equal(new Set(actions).size, actions.length);
});

test('bulk user agents stay an array of strings', () => {
	const uaStrings = ['Mozilla/5.0', 'curl/8.0'];
	assert.deepEqual(resolveProperty('uaStrings', {
		operation: 'getBulkUserAgent', uaStrings: { values: uaStrings.map((uaString) => ({ uaString })) },
	}), { body: { uaStrings } });
});

test('single user agent stays in the JSON body', () => {
	assert.deepEqual(resolveProperty('uaString', { operation: 'getUserAgent', uaString: 'Mozilla/5.0' }), { body: { uaString: 'Mozilla/5.0' } });
});

test('selected include fields stay comma separated', () => {
	assert.deepEqual(resolveProperty('ipGeolocationInclude', { operation: 'getIpInfo', ipGeolocationInclude: ['security', 'abuse'] }), { qs: { include: 'security,abuse' } });
});

for (const [mode, property, query, value] of [
	['tzName', 'timezoneName', 'tz', 'Asia/Karachi'],
	['address', 'address', 'location', 'London, United Kingdom'],
	['coords', 'latitudeTimezone', 'lat', 0],
	['coords', 'longitudeTimezone', 'long', -0.1278],
	['ipTimezone', 'ipTimezone', 'ip', ips[1]],
	['iata', 'iataTimezone', 'iata_code', 'LHR'],
	['icao', 'icaoTimezone', 'icao_code', 'EGLL'],
	['unlocode', 'unlocodeTimezone', 'lo_code', 'GBLON'],
]) {
	test(`timezone ${property} keeps its query parameter`, () => {
		assert.deepEqual(resolveProperty(property, { operation: 'getTimezone', timezoneQueryBy: mode, [property]: value }), { qs: { [query]: value } });
	});
}

for (const [mode, prefix] of [['timezone', 'tz'], ['coords', 'lat'], ['coords', 'long'], ['location', 'location'], ['iata', 'iata'], ['icao', 'icao'], ['locode', 'locode']]) {
	test(`time conversion keeps ${prefix} source and destination separate`, () => {
		for (const [direction, value] of [['from', mode === 'coords' ? 0 : 'source'], ['to', mode === 'coords' ? 51.5 : 'destination']]) {
			const field = `${prefix}_${direction}`;
			assert.deepEqual(resolveProperty(field, { operation: 'getTimeConversion', convertTimeBy: mode, [field]: value }), { qs: { [field]: value } });
		}
	});
}

for (const operation of ['getAstronomy', 'getAstronomyTimeseries']) {
	for (const [mode, property, query, value] of [
		['ipAstronomy', 'ipAstronomy', 'ip', ips[0]],
		['coords', 'latitudeAstronomy', 'lat', 0],
		['coords', 'longitudeAstronomy', 'long', -0.1278],
		['location', 'locationAstronomy', 'location', 'London'],
		['timezone', 'timezoneAstronomy', 'time_zone', 'Asia/Karachi'],
	]) {
		test(`${operation} ${property} keeps its query parameter`, () => {
			assert.deepEqual(resolveProperty(property, { operation, astronomyQueryBy: mode, [property]: value }), { qs: { [query]: value } });
		});
	}
}

test('astronomy time series keeps the date range', () => {
	for (const [property, query, value] of [['startDate', 'dateStart', '2026-10-01'], ['endDate', 'dateEnd', '2026-10-02']]) {
		assert.deepEqual(resolveProperty(property, { operation: 'getAstronomyTimeseries', [property]: value }), { qs: { [query]: value } });
	}
});

test('ASN lookup supports both ASN and IP inputs', () => {
	assert.deepEqual(resolveProperty('asn', { operation: 'getAsnInfo', asnQueryBy: 'asn', asn: 'AS15169' }), { qs: { asn: 'AS15169' } });
	assert.deepEqual(resolveProperty('ipAsn', { operation: 'getAsnInfo', asnQueryBy: 'ipAsn', ipAsn: ips[0] }), { qs: { ip: ips[0] } });
});

test('API key credentials and the credential check remain compatible', () => {
	const credential = new IpgeolocationApi();
	assert.equal(credential.name, 'ipgeolocationApi');
	assert.equal(credential.properties[0].name, 'apiKey');
	assert.equal(credential.properties[0].typeOptions.password, true);
	assert.equal(credential.authenticate.type, 'generic');
	assert.deepEqual(credential.authenticate.properties.qs, { apiKey: '={{$credentials.apiKey}}' });
	assert.equal(credential.test.request.baseURL, 'https://api.ipgeolocation.io');
	assert.equal(credential.test.request.url, '/v3/ipgeo');
	assert.deepEqual(credential.test.request.qs, { apiKey: '={{$credentials.apiKey}}', ip: '8.8.8.8' });
});
