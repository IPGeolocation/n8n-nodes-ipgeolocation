# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.1.1]

### Fixed
- The node's codex `nodeVersion` is now 2.0, matching the node's newest version, as n8n's community node review asked.

### Changed
- The full security audit also accepts three css-what advisories from n8n's lint plugin until 2027-02-01. `@n8n/node-cli` brings it in, no n8n CLI release fixes them yet, and css-what doesn't ship with the node.

## [2.1.0]

### Fixed
- Get Bulk IP Geolocation, Get Bulk IP Security and Get Bulk User Agents Info now accept a list from an earlier step, for example the output of an Aggregate node. Expressions in the list entries were previously sent as text.
- Get Bulk IP Geolocation and Get Bulk IP Security also accept several IP addresses separated by commas in one entry.
- The bulk actions stop with a clear message when there is nothing to look up, for example when a mapped field is empty, instead of sending an empty list that the API rejects as a bad request.
- Get Astronomy Timeseries Information and Get Time Conversion show their own short description in the action list.
- Fixes from n8n's community node review: the node's codex identifier is now `n8n-nodes-ipgeolocation.ipgeolocation`, its category is Development, and the package links to its GitHub repository as its homepage.
- Field hints are shorter, with the details moved to each field's tooltip.

### Changed
- New IPGeolocation nodes use node version 2, where Include starts empty in Get IP Geolocation and Get Bulk IP Geolocation. This returns the standard response and uses the fewest credits. Nodes in saved workflows stay on version 1 and keep Include set to All.
- Built with `@n8n/node-cli` 1.4.4, which supports publishing with npm provenance.
- Updated `release-it` to 21.2.0, the version n8n's node templates use.
- Removed the `overrides` field from `package.json`, which n8n community nodes may not use.
- The security audit check also reports the package's own runtime dependencies (currently none) next to the full audit.
- The full security audit accepts the known advisories in n8n's build tools (`@n8n/node-cli`: glob, minimatch, qs, stream-json and uuid) and the existing Zod advisory until 2027-02-01, because community nodes may not use `overrides`. None of these packages ship with the node. Any other advisory still fails the check.

## [2.0.1]

- Check saved API keys with the IP Geolocation API.
- Update the tools used to build and test the node.

## [2.0.0] — Targeting IPGeolocation.io v3 APIs

### Changed
- Upgraded all node actions to use **IPGeolocation.io v3 APIs**.
- Updated response output structure for:
  - Get IP Geolocation
  - Get Bulk IP Geolocation
- Removed deprecated response fields:
  - `handle` and `role` fields removed from **Get Abuse Contact Info**.
- Updated Timezone API response:
  - Replaced `date_time_unix` with `current_time_unix`
  - Added new field `current_time`
- Updated README documentation to reflect all v3 API changes.

### Added
- Added `fields` and `excludes` parameters to reduce payload size and return only required data in:
  - Get IP Geolocation
  - Get Bulk IP Geolocation
  - Get IP Security
  - Get Bulk IP Security
  - Get Abuse Contact Info
  - Get ASN Info
- Added `includes` parameter to enrich API responses with additional objects in:
  - Get IP Geolocation
  - Get Bulk IP Geolocation
  - Get ASN Info

---

## [1.0.0] — Initial Release

### Added
- First official release of **n8n-nodes-ipgeolocation** with full integration of **IPGeolocation.io API v2**.
- Supported actions:
  - IP Geolocation Lookup — Retrieve detailed geolocation data for a single IP address.
  - Bulk IP Geolocation — Process large batches of IPs (up to 50,000 per request).
  - IP Security Lookup — Detect proxy, VPN, TOR, cloud provider usage, and threat intelligence.
  - Bulk IP Security Lookup — Perform security checks on multiple IP addresses.
  - ASN / Network Lookup — Retrieve ASN, ISP, organization, and network range details.
  - Abuse Contact API — Get abuse contact information for an IP address.
  - Timezone API — Retrieve time, timezone, daylight-saving, and localization data.
  - Time Conversion API — Convert time between formats, locations, or timezones.
  - Astronomy API — Access sunrise, sunset, moonrise, moonset, and moon-phase details.
  - User-Agent Parser API — Parse user-agent strings into structured device, OS, and browser metadata.