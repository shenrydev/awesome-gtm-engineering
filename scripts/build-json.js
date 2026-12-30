#!/usr/bin/env node
'use strict';
// Writes list.json, the list in README.md as data.
// Reads README.md and list.json. Writes list.json only. Uses no network.
//
//   node scripts/build-json.js          write list.json
//   node scripts/build-json.js --check  write nothing, fail if list.json is out of date
const fs = require('node:fs');
const path = require('node:path');
const stats = require('./stats.js');

const OUT = path.join(__dirname, '..', 'list.json');

// The text of list.json for a README. The same README always gives the same
// text: no date and no machine detail goes in.
function build(readme) {
  const s = stats.compute(readme);
  if (s.malformed.length > 0) {
    throw new Error(`fix the README first, bad entry in "${s.malformed[0].section}": ${s.malformed[0].line}`);
  }
  const data = {
    source: 'README.md',
    totals: {
      projects: s.total,
      sections: s.sections.length,
      openSource: s.openSource,
      sourceAvailable: s.sourceAvailable,
    },
    sections: s.sections.map((x) => ({ name: x.name, count: x.count })),
    licenses: s.licenses.map((x) => ({ name: x.name, count: x.count })),
    projects: s.entries.map((e) => ({
      name: e.name,
      url: e.url,
      description: e.description,
      license: e.license,
      section: e.section,
    })),
  };
  return JSON.stringify(data, null, 2) + '\n';
}

// Line endings do not count as a difference.
function upToDate(readme, existing) {
  return typeof existing === 'string' && existing.replace(/\r\n/g, '\n') === build(readme);
}

module.exports = { build, upToDate };

if (require.main === module) {
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  let text = null;
  try { text = build(readme); } catch (e) { console.error(`list.json was not written: ${e.message}`); }
  if (text === null) {
    process.exitCode = 1;
  } else if (process.argv.includes('--check')) {
    let existing = null;
    try { existing = fs.readFileSync(OUT, 'utf8'); } catch (e) { existing = null; }
    if (upToDate(readme, existing)) {
      console.log('list.json is up to date.');
    } else {
      console.error('list.json is out of date. Run: node scripts/build-json.js');
      process.exitCode = 1;
    }
  } else {
    fs.writeFileSync(OUT, text);
    console.log(`Wrote list.json: ${JSON.parse(text).totals.projects} projects.`);
  }
}
