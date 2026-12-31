#!/usr/bin/env node
'use strict';
// Writes list.json, the list in README.md as data, with the jobs, tags and
// last checked date of each project from meta.json.
// Reads README.md, meta.json (through meta.js) and list.json. Writes list.json
// only. Uses no network.
//
//   node scripts/build-json.js          write list.json
//   node scripts/build-json.js --check  write nothing, fail if list.json is out of date
const fs = require('node:fs');
const path = require('node:path');
const stats = require('./stats.js');
const metaFile = require('./meta.js');

const OUT = path.join(__dirname, '..', 'list.json');

// The text of list.json for a README and the hand-entered facts in meta.json.
// The same two inputs always give the same text: the only dates are the ones
// entered by hand, and no machine detail goes in. The fields a reader of an
// older list.json knows keep their names and their order: new ones come last.
function build(readme, meta) {
  const s = stats.compute(readme);
  if (s.malformed.length > 0) {
    throw new Error(`fix the README first, bad entry in "${s.malformed[0].section}": ${s.malformed[0].line}`);
  }
  const problems = metaFile.check(s.entries, meta);
  if (problems.length > 0) throw new Error(`fix meta.json first: ${problems[0]}`);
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
    projects: s.entries.map((e) => {
      const m = meta.entries[e.url];
      return {
        name: e.name,
        url: e.url,
        description: e.description,
        license: e.license,
        section: e.section,
        jobs: m.jobs.slice(),
        tags: { languages: m.tags.languages.slice(), install: m.tags.install, apiKey: m.tags.apiKey },
        lastChecked: m.lastChecked,
      };
    }),
    jobs: metaFile.jobIndex(s.entries, meta).map((j) => ({ name: j.name, projects: j.projects.map((e) => e.name) })),
  };
  return JSON.stringify(data, null, 2) + '\n';
}

// Line endings do not count as a difference.
// A README or a meta.json that cannot be built from is out of date too.
function upToDate(readme, existing, meta) {
  if (typeof existing !== 'string') return false;
  let want = null;
  try { want = build(readme, meta); } catch (e) { return false; }
  return existing.replace(/\r\n/g, '\n') === want;
}

module.exports = { build, upToDate };

if (require.main === module) {
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  let text = null;
  let meta = null;
  try { meta = metaFile.load(); text = build(readme, meta); } catch (e) { console.error(`list.json was not written: ${e.message}`); }
  if (text === null) {
    process.exitCode = 1;
  } else if (process.argv.includes('--check')) {
    let existing = null;
    try { existing = fs.readFileSync(OUT, 'utf8'); } catch (e) { existing = null; }
    if (upToDate(readme, existing, meta)) {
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
