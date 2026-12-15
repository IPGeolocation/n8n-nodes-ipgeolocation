const { spawnSync } = require('node:child_process');

const hostAdvisory = 'https://github.com/advisories/GHSA-mrhx-c7xc-m3w5';
const hostReview = '2027-02-01';

// shortcut: n8n's build tools (@n8n/node-cli 1.4.4) pull in these advisories, and community nodes may not
// use overrides to replace them. None of them ship: the package has no runtime dependencies. They are
// accepted in the full audit only, at this severity or lower, until the review date.
const severities = ['info', 'low', 'moderate', 'high', 'critical'];
const upstreamAdvisories = {
	'https://github.com/advisories/GHSA-3g3m-2fjr-6pw4': { name: 'glob', severity: 'moderate' },
	'https://github.com/advisories/GHSA-c6wh-w8c3-cv3g': { name: 'glob', severity: 'moderate' },
	'https://github.com/advisories/GHSA-g3hv-75wg-m249': { name: 'minimatch', severity: 'moderate' },
	'https://github.com/advisories/GHSA-c859-jr93-m5j4': { name: 'minimatch', severity: 'moderate' },
	'https://github.com/advisories/GHSA-6pq8-jhm2-2vcw': { name: 'qs', severity: 'moderate' },
	'https://github.com/advisories/GHSA-528h-pc64-c93x': { name: 'stream-json', severity: 'moderate' },
	'https://github.com/advisories/GHSA-hqr4-qq8f-hg3x': { name: 'stream-json', severity: 'moderate' },
	'https://github.com/advisories/GHSA-mjw6-4jj6-33hc': { name: 'stream-json', severity: 'moderate' },
	'https://github.com/advisories/GHSA-w5hq-g745-h8pq': { name: 'uuid', severity: 'moderate' },
	'https://github.com/advisories/GHSA-4x64-245j-54h4': { name: 'css-what', severity: 'moderate' },
	'https://github.com/advisories/GHSA-2xp8-p559-r942': { name: 'css-what', severity: 'moderate' },
	'https://github.com/advisories/GHSA-9j36-46c5-8qff': { name: 'css-what', severity: 'moderate' },
};

function isHostZodFinding(finding) {
	// shortcut: accept only n8n's Zod 3 advisory until a compatible fix is available, and only until the
	// review date. https://github.com/colinhacks/zod/issues/6653
	return (
		finding.severity === 'high' &&
		finding.nodes.length === 1 &&
		finding.nodes[0] === 'node_modules/zod' &&
		finding.via.length === 1 &&
		finding.via[0].url === hostAdvisory
	);
}

function isUpstreamAdvisory(name, finding, advisory) {
	const known = upstreamAdvisories[advisory.url];
	const allowed = known && severities.indexOf(known.severity);
	return (
		Boolean(known) &&
		known.name === name &&
		severities.indexOf(finding.severity) <= allowed &&
		severities.indexOf(advisory.severity ?? finding.severity) <= allowed
	);
}

// A finding is accepted when every advisory it leads to is accepted: its own, and those of the
// dependencies npm lists under "via".
function isAccepted(start, findings, upstream) {
	const seen = new Set();
	const queue = [start];
	while (queue.length) {
		const name = queue.pop();
		if (seen.has(name)) continue;
		seen.add(name);
		const finding = findings[name];
		if (!finding || !Array.isArray(finding.via) || !Array.isArray(finding.nodes)) return false;
		for (const via of finding.via) {
			if (typeof via === 'string') queue.push(via);
			else if (via.url === hostAdvisory) {
				if (name !== 'zod' || !isHostZodFinding(finding)) return false;
			} else if (!upstream || !isUpstreamAdvisory(name, finding, via)) return false;
		}
	}
	return true;
}

function checkAudit(report, today = new Date(), { upstream = false } = {}) {
	if (
		report.error ||
		!Number.isInteger(report.metadata?.vulnerabilities?.total) ||
		!report.vulnerabilities ||
		typeof report.vulnerabilities !== 'object' ||
		Array.isArray(report.vulnerabilities) ||
		report.metadata.vulnerabilities.total !== Object.keys(report.vulnerabilities).length
	) {
		throw new Error('npm audit did not return a complete report');
	}
	const findings = report.vulnerabilities;
	if (today > new Date(`${hostReview}T23:59:59Z`)) return Object.entries(findings);
	return Object.entries(findings).filter(([name]) => !isAccepted(name, findings, upstream));
}

// The full audit covers everything release CI installs, build tools included. It always runs.
// Users install only the package's own runtime dependencies (n8n-workflow comes from their n8n),
// so those get their own audit when there are any. Both audits block. npm 11 no longer marks
// n8n-workflow as a peer in the lockfile, so that audit would also list it. The accepted build-tool
// advisories apply to the full audit only.
function auditsFor(pkg) {
	const full = { label: 'Full audit, build tools included', args: ['audit', '--json'], upstream: true };
	if (!Object.keys(pkg.dependencies ?? {}).length) return [full];
	return [
		{
			label: 'Shipped package dependencies',
			args: ['audit', '--json', '--omit=dev', '--omit=peer'],
			upstream: false,
		},
		full,
	];
}

function runAudit(args) {
	const result = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', args, {
		encoding: 'utf8',
	});
	if (result.error || ![0, 1].includes(result.status)) {
		throw result.error || new Error(result.stderr || 'npm audit failed');
	}
	return JSON.parse(result.stdout);
}

if (require.main === module) {
	const pkg = require('../package.json');
	if (!Object.keys(pkg.dependencies ?? {}).length) {
		console.log('Shipped package dependencies:\n  none: the package has no runtime dependencies');
	}
	for (const { label, args, upstream } of auditsFor(pkg)) {
		try {
			const report = runAudit(args);
			const unexpected = new Set(checkAudit(report, new Date(), { upstream }).map(([name]) => name));
			console.log(`${label}:`);
			for (const [name, finding] of Object.entries(report.vulnerabilities)) {
				const note = unexpected.has(name)
					? ' (requires attention)'
					: ` (upstream n8n advisory, accepted until ${hostReview})`;
				console.log(`  ${name}: ${finding.severity}${note}`);
			}
			if (!Object.keys(report.vulnerabilities).length) console.log('  no advisories');
			if (unexpected.size) process.exitCode = 1;
		} catch (error) {
			console.error(`${label}: ${error.message}`);
			process.exitCode = 1;
		}
	}
}

module.exports = { checkAudit, auditsFor };
