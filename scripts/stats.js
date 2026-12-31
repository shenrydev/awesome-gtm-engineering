#!/usr/bin/env node
'use strict';
// Counts the projects in README.md per section and per license.
// Reads README.md only. Writes nothing. Uses no network.
//
//   node scripts/stats.js             plain text counts
//   node scripts/stats.js --markdown  the "At a glance" tables, ready to paste
const fs = require('node:fs');
const path = require('node:path');

const ENTRY = /^- \[([^\]]+)\]\((https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?<![.][Gg][Ii][Tt]))\) - (.+\.) `([^`]+)`$/;
const SOURCE_AVAILABLE = ['Elastic-2.0', 'Sustainable Use License', 'FSL-1.1'];
// Sections that are not lists of projects. Links in them are not entries.
const NOT_LISTS = ['How to read this list', 'Starter stacks', 'At a glance', 'Contents', 'Index by job', 'Tags', 'Contributing', 'Who keeps this list', 'License'];

function compute(text) {
  const sections = [];
  const byLicense = new Map();
  // Lines in a list section that hold a link but are not a well-formed entry,
  // such as a star bullet or an indented one. They are never counted.
  const malformed = [];
  const entries = [];
  let cur = null;
  for (const line of text.split(/\r?\n/)) {
    const h = /^## (.+)$/.exec(line);
    if (h) { cur = { name: h[1], count: 0 }; sections.push(cur); continue; }
    if (!cur || NOT_LISTS.includes(cur.name)) continue;
    const m = ENTRY.exec(line);
    if (!m) {
      if (line.includes('](')) malformed.push({ section: cur.name, line });
      continue;
    }
    cur.count += 1;
    entries.push({ name: m[1], url: m[2], description: m[3], license: m[4], section: cur.name });
    byLicense.set(m[4], (byLicense.get(m[4]) || 0) + 1);
  }
  const licenses = Array.from(byLicense, ([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const listed = sections.filter((s) => s.count > 0);
  const total = listed.reduce((n, s) => n + s.count, 0);
  const sourceAvailable = licenses
    .filter((l) => SOURCE_AVAILABLE.includes(l.name))
    .reduce((n, l) => n + l.count, 0);
  return { total, openSource: total - sourceAvailable, sourceAvailable, sections: listed, licenses, malformed, entries };
}

function summary(s) {
  return `${s.total} projects in ${s.sections.length} sections: ${s.openSource} open source, ` +
    `${s.sourceAvailable} source available.`;
}

function table(head, rows) {
  return [`| ${head} | Projects |`, '| --- | ---: |']
    .concat(rows.map((r) => `| ${r.name} | ${r.count} |`));
}

function markdown(s) {
  return [summary(s), '']
    .concat(table('Section', s.sections), [''], table('License', s.licenses))
    .join('\n');
}

function plain(s) {
  const width = Math.max(...s.sections.concat(s.licenses).map((r) => r.name.length));
  const row = (r) => `  ${r.name.padEnd(width)}  ${String(r.count).padStart(3)}`;
  return [summary(s), '', 'Per section']
    .concat(s.sections.map(row), ['', 'Per license'], s.licenses.map(row))
    .join('\n');
}

module.exports = { compute, summary, markdown, plain, NOT_LISTS, SOURCE_AVAILABLE };

if (require.main === module) {
  const text = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  const stats = compute(text);
  console.log(process.argv.includes('--markdown') ? markdown(stats) : plain(stats));
  if (stats.malformed.length > 0) {
    for (const bad of stats.malformed) console.error(`Not counted, bad entry in "${bad.section}": ${bad.line}`);
    process.exitCode = 1;
  }
}
