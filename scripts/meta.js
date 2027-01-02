#!/usr/bin/env node
'use strict';
// Works on meta.json, the facts about each project that are entered by hand:
// the jobs it does, its tags and the date its license was last checked.
// Reads README.md and meta.json. Writes README.md only, and only with --write.
// Uses no network.
//
//   node scripts/meta.js             check meta.json against the README, write nothing
//                                    (a lastChecked date after today is a problem)
//   node scripts/meta.js --write     write the "Index by job" and "Tags" sections of the README
//                                    (a lastChecked date after today is a problem and nothing is written)
//   node scripts/meta.js --stale 30  list entries whose license was not checked in the last 30 days
//   node scripts/meta.js --stale 30 --today 2027-03-01   the same, counted from a date you give
const fs = require('node:fs');
const path = require('node:path');
const stats = require('./stats.js');

const README = path.join(__dirname, '..', 'README.md');
const META = path.join(__dirname, '..', 'meta.json');

const INDEX = 'Index by job';
const TAGS = 'Tags';
const INSTALL = ['self-run server', 'CLI', 'library', 'browser', 'desktop app', 'agent add-on', 'unknown'];
const API_KEY = ['yes', 'no', 'unknown'];
// A job starts with a capital letter and is plain words: no Markdown, no HTML.
const JOB = /^[A-Z][A-Za-z0-9 ,'-]{2,59}$/;
const LANGUAGE = /^[A-Za-z][A-Za-z0-9+#. ]{0,19}$/;
const DAY = 24 * 60 * 60 * 1000;

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const sameKeys = (o, keys) => JSON.stringify(Object.keys(o)) === JSON.stringify(keys);
const byName = (a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), 'en') || (a < b ? -1 : a > b ? 1 : 0);

// The time of a YYYY-MM-DD date at midnight UTC, or null when the text is not
// a real calendar date written that way.
function dayTime(text) {
  if (typeof text !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return new Date(t).toISOString().slice(0, 10) === text ? t : null;
}
const isDate = (text) => dayTime(text) !== null;

// The day a clock shows where this machine is, as YYYY-MM-DD: its local year,
// month and day. The day in UTC can be the one before or the one after.
function localDay(date) {
  const two = (n) => String(n).padStart(2, '0');
  return `${String(date.getFullYear()).padStart(4, '0')}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

// Every problem with meta.json for these README entries, as plain sentences.
// An empty list means the two agree.
function check(entries, meta) {
  const out = [];
  if (!plain(meta) || !sameKeys(meta, ['jobs', 'entries']) || !Array.isArray(meta.jobs) || !plain(meta.entries)) {
    return ['meta.json must hold "jobs", a list, and then "entries", a record per project link'];
  }
  for (const j of meta.jobs) {
    if (typeof j !== 'string' || !JOB.test(j) || j !== j.trim() || / {2}/.test(j)) out.push(`job is not plain words of 3 to 60 characters that start with a capital: ${JSON.stringify(j)}`);
  }
  const jobs = meta.jobs.filter((j) => typeof j === 'string');
  if (new Set(jobs.map((j) => j.toLowerCase())).size !== jobs.length) out.push('a job is in the job list twice');
  if (JSON.stringify(jobs) !== JSON.stringify(jobs.slice().sort(byName))) out.push('the job list is not in alphabetical order');
  const used = new Set();
  const urls = new Set(entries.map((e) => e.url));
  for (const url of Object.keys(meta.entries)) {
    if (!urls.has(url)) out.push(`meta.json has a record for a link that is not an entry: ${url}`);
  }
  for (const e of entries) {
    const m = own(meta.entries, e.url) ? meta.entries[e.url] : undefined;
    if (!plain(m)) { out.push(`${e.name}: no record in meta.json for ${e.url}`); continue; }
    if (!sameKeys(m, ['jobs', 'tags', 'lastChecked'])) out.push(`${e.name}: the record holds "jobs", "tags" and "lastChecked", in that order, and nothing else`);
    if (!Array.isArray(m.jobs) || m.jobs.length < 1 || m.jobs.length > 3) {
      out.push(`${e.name}: needs one to three jobs`);
    } else {
      for (const j of m.jobs) {
        if (!jobs.includes(j)) out.push(`${e.name}: job is not in the job list: ${JSON.stringify(j)}`);
        used.add(j);
      }
      if (new Set(m.jobs).size !== m.jobs.length) out.push(`${e.name}: a job is named twice`);
    }
    if (!plain(m.tags) || !sameKeys(m.tags, ['languages', 'install', 'apiKey'])) {
      out.push(`${e.name}: tags hold "languages", "install" and "apiKey", in that order, and nothing else`);
    } else {
      const l = m.tags.languages;
      const fine = Array.isArray(l) && l.length >= 1 && l.length <= 3 && new Set(l).size === l.length &&
        l.every((x) => typeof x === 'string' && LANGUAGE.test(x) && x === x.trim()) && (!l.includes('unknown') || l.length === 1);
      if (!fine) out.push(`${e.name}: languages is a list of one to three names, or "unknown" alone`);
      if (!INSTALL.includes(m.tags.install)) out.push(`${e.name}: install is one of ${INSTALL.join(', ')}`);
      if (!API_KEY.includes(m.tags.apiKey)) out.push(`${e.name}: apiKey is one of ${API_KEY.join(', ')}`);
    }
    if (!own(m, 'lastChecked') || m.lastChecked === null || m.lastChecked === '') {
      out.push(`${e.name}: no lastChecked date`);
    } else if (!isDate(m.lastChecked)) {
      out.push(`${e.name}: lastChecked is not a real date written as YYYY-MM-DD: ${JSON.stringify(m.lastChecked)}`);
    }
  }
  for (const j of jobs) if (!used.has(j)) out.push(`no entry does this job, take it off the job list: ${j}`);
  return out;
}

function slug(name) {
  return name.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-');
}
// A project name as a link to its section, safe inside a table cell.
function cell(e) {
  const name = e.name.replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
  const label = stats.SOURCE_AVAILABLE.includes(e.license) ? ' (source available)' : '';
  return `[${name}](#${slug(e.section)})${label}`;
}

// Each job with the projects that do it. Jobs and projects are in
// alphabetical order: the order says nothing about which is better.
function jobIndex(entries, meta) {
  return meta.jobs.slice().sort(byName).map((job) => ({
    name: job,
    projects: entries.filter((e) => meta.entries[e.url].jobs.includes(job)).sort((a, b) => byName(a.name, b.name)),
  }));
}

function indexLines(entries, meta) {
  const index = jobIndex(entries, meta);
  return [
    `Every project on the list under the job it does: ${index.length} jobs for ${entries.length} projects. A project that does more than one job is in more than one row. Jobs and projects are in alphabetical order, so the order is not a ranking. Each name links to the project's section.`,
    '',
    '| Job | Projects |',
    '| --- | --- |',
  ].concat(index.map((j) => `| ${j.name} | ${j.projects.map(cell).join(', ')} |`), [
    '',
    'This table is made from `meta.json` with `node scripts/meta.js --write`. A check fails if an entry has no job or if this table is out of date.',
  ]);
}

function tagLines(entries, meta) {
  const rows = entries.slice().sort((a, b) => byName(a.name, b.name)).map((e) => {
    const t = meta.entries[e.url].tags;
    return `| ${cell(e)} | ${t.languages.join(', ')} | ${t.install} | ${t.apiKey} |`;
  });
  return [
    'Three facts about each project, in alphabetical order.',
    '',
    '- **Language**: the languages that hold most of the source files in the repository, from a count of file types. A second or third language is named when it has at least a quarter as many files as the first.',
    '- **Runs as**: how you run it. One of self-run server, CLI, library, browser, desktop app or agent add-on (skills, a plugin or an MCP server you add to an agent).',
    '- **Outside API key**: "yes" when the project\'s own setup guide asks for an account or a key at an outside service before its main job works, "no" when it does not. A database, a mail server or a key the project makes for itself does not count.',
    '',
    'The tags are entered by hand from each project\'s own repository and documents. A tag reads "unknown" where those did not settle it. A tag is a fact to check, not a review, and it can go out of date: if one is wrong, open an issue with the "Fix an entry" form.',
    '',
    '| Project | Language | Runs as | Outside API key |',
    '| --- | --- | --- | --- |',
  ].concat(rows, [
    '',
    'This table is made from `meta.json` with `node scripts/meta.js --write`. A check fails if it is out of date.',
  ]);
}

// The README with the body of one "## heading" section replaced.
function replaceSection(readme, heading, body) {
  const eol = readme.includes('\r\n') ? '\r\n' : '\n';
  const lines = readme.split(/\r?\n/);
  const start = lines.indexOf(`## ${heading}`);
  if (start < 0) throw new Error(`the README has no "## ${heading}" section`);
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end < 0) end = lines.length;
  return lines.slice(0, start + 1).concat([''], body, [''], lines.slice(end)).join(eol);
}

// The README with both generated sections written from meta.json.
function render(readme, meta) {
  const entries = stats.compute(readme).entries;
  const problems = check(entries, meta);
  if (problems.length > 0) throw new Error(`fix meta.json first: ${problems[0]}`);
  return replaceSection(replaceSection(readme, INDEX, indexLines(entries, meta)), TAGS, tagLines(entries, meta));
}

// Line endings do not count as a difference.
function upToDate(readme, meta) {
  let want = null;
  try { want = render(readme, meta); } catch (e) { return false; }
  return want.replace(/\r\n/g, '\n') === readme.replace(/\r\n/g, '\n');
}

// Entries whose license was last checked more than `days` days before `today`.
// An entry checked exactly `days` days ago was checked in the last `days` days.
function stale(entries, meta, today, days) {
  const now = dayTime(today);
  if (now === null) throw new Error(`not a date written as YYYY-MM-DD: ${today}`);
  if (!Number.isInteger(days) || days < 0) throw new Error('the number of days is a whole number, 0 or more');
  const out = [];
  for (const e of entries) {
    const m = own(meta.entries, e.url) ? meta.entries[e.url] : undefined;
    const t = plain(m) ? dayTime(m.lastChecked) : null;
    if (t === null) { out.push({ name: e.name, url: e.url, lastChecked: null, days: null }); continue; }
    const age = Math.round((now - t) / DAY);
    if (age > days) out.push({ name: e.name, url: e.url, lastChecked: m.lastChecked, days: age });
  }
  return out.sort((a, b) => (b.days === null ? Infinity : b.days) - (a.days === null ? Infinity : a.days) || byName(a.name, b.name));
}

// Entries whose license check is dated after `today`, in the order of the
// list. A check cannot have been made on a day that has not come, so each one
// is a mistake in meta.json or in the date given.
function ahead(entries, meta, today) {
  const now = dayTime(today);
  if (now === null) throw new Error(`not a date written as YYYY-MM-DD: ${today}`);
  const out = [];
  for (const e of entries) {
    const m = own(meta.entries, e.url) ? meta.entries[e.url] : undefined;
    const t = plain(m) ? dayTime(m.lastChecked) : null;
    if (t !== null && t > now) out.push({ name: e.name, url: e.url, lastChecked: m.lastChecked });
  }
  return out;
}

function load() {
  return JSON.parse(fs.readFileSync(META, 'utf8'));
}

// The command line. Returns the exit code: 0 fine, 1 a problem with the
// files, a date after today included, 2 a command that could not be read. io.today
// is today as YYYY-MM-DD. io.write is null or the function
// that saves the README.
function main(argv, io) {
  const args = argv.slice();
  const take = (flag) => {
    const i = args.indexOf(flag);
    if (i < 0) return undefined;
    const value = args[i + 1];
    args.splice(i, 2);
    return value === undefined ? null : value;
  };
  const days = take('--stale');
  const today = take('--today');
  const write = args.includes('--write');
  const rest = args.filter((a) => a !== '--write');
  const usage = () => { io.error('Usage: node scripts/meta.js [--write] | --stale <days> [--today YYYY-MM-DD]'); return 2; };
  if (rest.length > 0 || days === null || today === null) return usage();
  if (today !== undefined && days === undefined) return usage();
  if (days !== undefined && (write || !/^\d{1,5}$/.test(days))) return usage();
  if (today !== undefined && !isDate(today)) return usage();

  const entries = stats.compute(io.readme).entries;
  const problems = check(entries, io.meta);
  if (problems.length > 0) {
    for (const p of problems) io.error(p);
    return 1;
  }
  // The day to count from: the one given with --today, or today on this machine.
  // Every mode makes this check, --write included, and it comes before any write.
  const from = today === undefined ? io.today : today;
  const early = ahead(entries, io.meta, from);
  if (early.length > 0) {
    const why = today === undefined
      ? `which is after today, ${from}. A license cannot have been checked on a day that has not come. Correct the date in meta.json, or the clock or time zone of this machine.`
      : `which is after ${from}, the date given with --today. Give a date on or after it, or correct the date in meta.json.`;
    for (const s of early) io.error(`${s.name}: lastChecked is ${s.lastChecked}, ${why}`);
    return 1;
  }
  if (days !== undefined) {
    const list = stale(entries, io.meta, from, Number(days));
    for (const s of list) io.log(`${s.lastChecked === null ? 'no date   ' : s.lastChecked}  ${String(s.days === null ? '' : s.days).padStart(5)} days  ${s.name}  ${s.url}`);
    io.log(`${list.length} of ${entries.length} entries were not checked in the ${days} days before ${from}.`);
    return 0;
  }
  if (write) {
    io.write(render(io.readme, io.meta));
    io.log(`Wrote the "${INDEX}" and "${TAGS}" sections of README.md.`);
    return 0;
  }
  if (!upToDate(io.readme, io.meta)) {
    io.error('The README sections made from meta.json are out of date. Run: node scripts/meta.js --write');
    return 1;
  }
  io.log(`meta.json covers all ${entries.length} entries and the README sections are up to date.`);
  return 0;
}

module.exports = { check, isDate, localDay, ahead, jobIndex, indexLines, tagLines, replaceSection, render, upToDate, stale, load, main, INDEX, TAGS, INSTALL, API_KEY };

if (require.main === module) {
  let meta = null;
  try { meta = load(); } catch (e) { console.error(`meta.json could not be read: ${e.message}`); }
  if (meta === null) {
    process.exitCode = 1;
  } else {
    process.exitCode = main(process.argv.slice(2), {
      readme: fs.readFileSync(README, 'utf8'),
      meta,
      today: localDay(new Date()),
      log: (s) => console.log(s),
      error: (s) => console.error(s),
      write: (text) => fs.writeFileSync(README, text),
    });
  }
}
