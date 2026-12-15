const assert = require('node:assert/strict');
const { test } = require('node:test');
const pkg = require('../package.json');
const codex = require('../nodes/Ipgeolocation/Ipgeolocation.node.json');
const { Ipgeolocation } = require('../dist/nodes/Ipgeolocation/Ipgeolocation.node.js');

// Checks from n8n's community node review of 2.0.1, so they stay fixed.

test('the codex node identifier is <package name>.<node name>', () => {
	assert.equal(codex.node, `${pkg.name}.${new Ipgeolocation().description.name}`);
});

test('the codex nodeVersion matches the newest node version', () => {
	const newest = Math.max(...[new Ipgeolocation().description.version].flat());
	assert.equal(codex.nodeVersion, newest.toFixed(1));
});

test('the package has no overrides or resolutions, which community nodes may not use', () => {
	assert.equal(pkg.overrides, undefined);
	assert.equal(pkg.resolutions, undefined);
});

test('the n8n node CLI supports npm provenance publishing (0.23.0 or later)', () => {
	const [major, minor] = pkg.devDependencies['@n8n/node-cli'].split('.').map(Number);
	assert.ok(major > 0 || minor >= 23, `@n8n/node-cli ${pkg.devDependencies['@n8n/node-cli']} is below 0.23.0`);
});
