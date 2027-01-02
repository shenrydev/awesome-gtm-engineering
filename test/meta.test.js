'use strict';
// Checks meta.json, the facts entered by hand for each project (jobs, tags and
// the date its license was last checked), and everything made from it: the
// "Index by job" and "Tags" sections of the README and the same fields in
// list.json. No network is used. Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const lines = readme.split(/\r?\n/);
const stats = require('../scripts/stats.js');
const buildJson = require('../scripts/build-json.js');
const metaFile = require('../scripts/meta.js');
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'meta.json'), 'utf8'));
const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'list.json'), 'utf8'));

// This file's own reading of the entries, so the scripts are not checked
// against themselves.
const ENTRY = /^- \[([^\]]+)\]\((https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)\) - (.+\.) `([^`]+)`$/;
const SOURCE_AVAILABLE = ['Elastic-2.0', 'Sustainable Use License', 'FSL-1.1'];
const GENERATED = ['Index by job', 'Tags'];
const entries = [];
{
  let section = null;
  for (const line of lines) {
    const h = /^## (.+)$/.exec(line);
    if (h) { section = h[1]; continue; }
    const m = ENTRY.exec(line);
    if (m && !GENERATED.includes(section)) entries.push({ name: m[1], url: m[2], description: m[3], license: m[4], section });
  }
}
const copy = (v) => JSON.parse(JSON.stringify(v));
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-');
const alpha = (a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), 'en');
function body(heading) {
  const start = lines.indexOf(`## ${heading}`);
  assert.ok(start > 0, `the README has a "${heading}" section`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  return lines.slice(start + 1, end);
}
// The rows of the one table in a section, as lists of cells, without the two head rows.
function rows(heading) {
  return body(heading).filter((l) => l.startsWith('| ')).slice(2).map((l) => l.slice(2, -2).split(' | '));
}
// "[Name](#section) (source available)" as its parts.
function link(text) {
  const m = /^\[([^\]]+)\]\(#([a-z0-9-]+)\)( \(source available\))?$/.exec(text);
  assert.ok(m, `a project link: ${text}`);
  return { name: m[1], anchor: m[2], sourceAvailable: Boolean(m[3]) };
}
// A made-up list of two projects, with made-up facts, for the checks that need a mistake.
const SAMPLE = ['# T', '', '## CRM', '', '- [Alpha](https://github.com/o/alpha) - A fine tool. `MIT`',
  '- [Beta](https://github.com/o/beta) - Another fine tool. `Elastic-2.0`', '', '## Index by job', '', '## Tags', '', '## License', '', 'MIT.'].join('\n');
const SAMPLE_ENTRIES = stats.compute(SAMPLE).entries;
function sampleMeta() {
  return {
    jobs: ['Keep contacts and deals', 'Send a newsletter'],
    entries: {
      'https://github.com/o/alpha': { jobs: ['Keep contacts and deals'], tags: { languages: ['Python'], install: 'library', apiKey: 'no' }, lastChecked: '2026-12-27' },
      'https://github.com/o/beta': { jobs: ['Keep contacts and deals', 'Send a newsletter'], tags: { languages: ['unknown'], install: 'unknown', apiKey: 'unknown' }, lastChecked: '2026-12-30' },
    },
  };
}

test('every entry has a record in meta.json, and meta.json has no record for anything else', () => {
  assert.ok(entries.length >= 60, 'the entries are read');
  assert.deepStrictEqual(stats.compute(readme).entries, entries, 'the stats script reads the same entries');
  assert.deepStrictEqual(Object.keys(meta), ['jobs', 'entries']);
  // Same links, in the order of the list.
  assert.deepStrictEqual(Object.keys(meta.entries), entries.map((e) => e.url));
  assert.deepStrictEqual(metaFile.check(entries, meta), []);
});

test('every entry has at least one job, and every job is on the job list', () => {
  const used = new Set();
  for (const e of entries) {
    const jobs = meta.entries[e.url].jobs;
    assert.ok(Array.isArray(jobs) && jobs.length >= 1 && jobs.length <= 3, `${e.name} has one to three jobs`);
    assert.strictEqual(new Set(jobs).size, jobs.length, `${e.name} names no job twice`);
    for (const j of jobs) {
      assert.ok(meta.jobs.includes(j), `${e.name}: "${j}" is on the job list`);
      used.add(j);
    }
  }
  assert.deepStrictEqual(meta.jobs.filter((j) => !used.has(j)), [], 'no job without a project');
  assert.deepStrictEqual(meta.jobs, meta.jobs.slice().sort(alpha), 'the job list is in alphabetical order');
  for (const j of meta.jobs) {
    assert.ok(/^[A-Z][A-Za-z0-9 ,'-]{2,59}$/.test(j), `plain words: ${j}`);
    // A job says what gets done, not how good a project is, and the list
    // holds no scraping or browser automation tools.
    assert.ok(!/\b(best|top|leading|fastest|powerful|number one|scrap\w*|crawl\w*|browser automation)\b/i.test(j), j);
  }
});

test('every entry has all three tags, each from its own short list', () => {
  for (const e of entries) {
    const t = meta.entries[e.url].tags;
    assert.deepStrictEqual(Object.keys(t), ['languages', 'install', 'apiKey'], e.name);
    assert.ok(Array.isArray(t.languages) && t.languages.length >= 1 && t.languages.length <= 3, `${e.name}: one to three languages`);
    for (const l of t.languages) assert.ok(/^[A-Za-z][A-Za-z0-9+#. ]{0,19}$/.test(l), `${e.name}: ${l}`);
    if (t.languages.includes('unknown')) assert.deepStrictEqual(t.languages, ['unknown'], `${e.name}: unknown stands alone`);
    assert.ok(['self-run server', 'CLI', 'library', 'browser', 'desktop app', 'agent add-on', 'unknown'].includes(t.install), `${e.name}: ${t.install}`);
    assert.ok(['yes', 'no', 'unknown'].includes(t.apiKey), `${e.name}: ${t.apiKey}`);
  }
  assert.deepStrictEqual(metaFile.INSTALL, ['self-run server', 'CLI', 'library', 'browser', 'desktop app', 'agent add-on', 'unknown']);
  assert.deepStrictEqual(metaFile.API_KEY, ['yes', 'no', 'unknown']);
});

test('every entry has a last checked date that is a real date written as YYYY-MM-DD', () => {
  for (const e of entries) {
    const d = meta.entries[e.url].lastChecked;
    assert.strictEqual(typeof d, 'string', `${e.name} has a date`);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(d), `${e.name}: ${d}`);
    assert.ok(metaFile.isDate(d), `${e.name}: ${d} is a real date`);
    assert.ok(d >= '2026-12-27', `${e.name}: no date before the first check of the list`);
  }
  for (const good of ['2026-12-27', '2024-02-29', '2000-02-29', '1999-01-01', '2026-12-31']) assert.ok(metaFile.isDate(good), good);
  for (const bad of ['2026-13-01', '2026-00-10', '2026-02-30', '2025-02-29', '1900-02-29', '2026-04-31', '2026-12-32', '2026-12-00',
    '2026-1-5', '26-12-27', '2026/12/27', '27-12-2026', '2026-12-27 ', ' 2026-12-27', '2026-12-27T00:00:00Z', 'December 27, 2026',
    'today', '', '0', null, undefined, 20261227, 1798329600000, true, [], {}, ['2026-12-27'], new Date(0)]) {
    assert.ok(!metaFile.isDate(bad), `not a date: ${String(bad)}`);
  }
});

test('the check names a missing or malformed date, a missing job and every other mistake', () => {
  assert.deepStrictEqual(metaFile.check(SAMPLE_ENTRIES, sampleMeta()), []);
  const A = 'https://github.com/o/alpha';
  const cases = [
    ['no date', (m) => { delete m.entries[A].lastChecked; }, /Alpha: no lastChecked date/],
    ['empty date', (m) => { m.entries[A].lastChecked = ''; }, /Alpha: no lastChecked date/],
    ['null date', (m) => { m.entries[A].lastChecked = null; }, /Alpha: no lastChecked date/],
    ['a day that does not exist', (m) => { m.entries[A].lastChecked = '2026-02-30'; }, /Alpha: lastChecked is not a real date written as YYYY-MM-DD: "2026-02-30"/],
    ['a date in words', (m) => { m.entries[A].lastChecked = 'December 27, 2026'; }, /Alpha: lastChecked is not a real date/],
    ['a date as a number', (m) => { m.entries[A].lastChecked = 20261227; }, /Alpha: lastChecked is not a real date/],
    ['short month', (m) => { m.entries[A].lastChecked = '2026-1-05'; }, /Alpha: lastChecked is not a real date/],
    ['no jobs field', (m) => { delete m.entries[A].jobs; }, /Alpha: needs one to three jobs/],
    ['no jobs', (m) => { m.entries[A].jobs = []; }, /Alpha: needs one to three jobs/],
    ['jobs as text', (m) => { m.entries[A].jobs = 'Keep contacts and deals'; }, /Alpha: needs one to three jobs/],
    ['four jobs', (m) => { m.entries[A].jobs = ['Keep contacts and deals', 'Send a newsletter', 'A', 'B']; }, /Alpha: needs one to three jobs/],
    ['a job that is not on the list', (m) => { m.entries[A].jobs = ['Keep contacts and deal']; }, /Alpha: job is not in the job list: "Keep contacts and deal"/],
    ['the same job twice', (m) => { m.entries[A].jobs = ['Keep contacts and deals', 'Keep contacts and deals']; }, /Alpha: a job is named twice/],
    ['a job nobody does', (m) => { m.jobs.push('Sign a document'); }, /no entry does this job, take it off the job list: Sign a document/],
    ['a job list out of order', (m) => { m.jobs.reverse(); }, /the job list is not in alphabetical order/],
    ['a job listed twice', (m) => { m.jobs.push('send a newsletter'); }, /a job is in the job list twice/],
    ['no record', (m) => { delete m.entries[A]; }, /Alpha: no record in meta\.json for https:\/\/github\.com\/o\/alpha/],
    ['a record that is a list', (m) => { m.entries[A] = []; }, /Alpha: no record in meta\.json/],
    ['a record for a project that is not listed', (m) => { m.entries['https://github.com/o/gone'] = m.entries[A]; }, /a record for a link that is not an entry: https:\/\/github\.com\/o\/gone/],
    ['a link in another letter case', (m) => { m.entries['https://github.com/O/Alpha'] = m.entries[A]; delete m.entries[A]; }, /Alpha: no record in meta\.json/],
    ['an extra field', (m) => { m.entries[A].stars = 5; }, /Alpha: the record holds "jobs", "tags" and "lastChecked"/],
    ['no tags', (m) => { delete m.entries[A].tags; }, /Alpha: tags hold "languages", "install" and "apiKey"/],
    ['a tag missing', (m) => { delete m.entries[A].tags.apiKey; }, /Alpha: tags hold "languages", "install" and "apiKey"/],
    ['an extra tag', (m) => { m.entries[A].tags.rank = 1; }, /Alpha: tags hold "languages", "install" and "apiKey"/],
    ['an install type that is not on the list', (m) => { m.entries[A].tags.install = 'cloud'; }, /Alpha: install is one of self-run server, CLI, library/],
    ['an api key answer that is not on the list', (m) => { m.entries[A].tags.apiKey = 'maybe'; }, /Alpha: apiKey is one of yes, no, unknown/],
    ['an api key answer as true', (m) => { m.entries[A].tags.apiKey = true; }, /Alpha: apiKey is one of yes, no, unknown/],
    ['no languages', (m) => { m.entries[A].tags.languages = []; }, /Alpha: languages is a list of one to three names/],
    ['languages as text', (m) => { m.entries[A].tags.languages = 'Python'; }, /Alpha: languages is a list of one to three names/],
    ['unknown next to a language', (m) => { m.entries[A].tags.languages = ['Python', 'unknown']; }, /Alpha: languages is a list of one to three names/],
    ['a language twice', (m) => { m.entries[A].tags.languages = ['Python', 'Python']; }, /Alpha: languages is a list of one to three names/],
    ['a language with markup', (m) => { m.entries[A].tags.languages = ['<b>Go</b>']; }, /Alpha: languages is a list of one to three names/],
  ];
  for (const [what, breakIt, want] of cases) {
    const m = sampleMeta();
    breakIt(m);
    const problems = metaFile.check(SAMPLE_ENTRIES, m);
    assert.ok(problems.some((p) => want.test(p)), `${what}: ${JSON.stringify(problems)}`);
    // Nothing is made from a meta.json with a mistake in it.
    assert.throws(() => metaFile.render(SAMPLE, m), /fix meta\.json first/, what);
    assert.throws(() => buildJson.build(SAMPLE, m), /fix meta\.json first/, what);
    assert.strictEqual(metaFile.upToDate(SAMPLE, m), false, what);
  }
  // A meta.json of the wrong shape is refused whole.
  for (const bad of [null, undefined, [], 'text', 5, {}, { jobs: [] }, { entries: {} }, { jobs: {}, entries: {} }, { jobs: [], entries: [] },
    { entries: {}, jobs: [] }, { jobs: [], entries: {}, extra: 1 }]) {
    assert.deepStrictEqual(metaFile.check(SAMPLE_ENTRIES, bad), ['meta.json must hold "jobs", a list, and then "entries", a record per project link'], JSON.stringify(bad));
  }
});

test('a job is plain words, so no Markdown, HTML or table character can reach the README', () => {
  for (const bad of ['Keep contacts | deals', 'Keep [contacts](https://example.com)', '<script>alert(1)</script>', 'Keep `contacts`', 'Keep contacts\nand deals',
    'keep contacts', ' Keep contacts', 'Keep contacts ', 'Keep  contacts', 'Keep contacts.', 'Ok', 'K'.repeat(61), '=SUM(A1)', 'Keep *all* contacts',
    'Keep contacts \\| deals', 'Keep contacts\u2014and deals', 'Keep contacts\u00a0and deals', 5, null, ['Keep contacts']]) {
    const m = sampleMeta();
    m.jobs = [bad];
    m.entries['https://github.com/o/alpha'].jobs = [bad];
    m.entries['https://github.com/o/beta'].jobs = [bad];
    assert.ok(metaFile.check(SAMPLE_ENTRIES, m).some((p) => p.startsWith('job is not plain words')), JSON.stringify(bad));
  }
  // A project name comes from the README. One with a table character is kept as text in its cell.
  const odd = SAMPLE.replace('[Alpha]', '[Al|pha \\ one]');
  const out = metaFile.render(odd, sampleMeta());
  assert.ok(out.includes('| [Al\\|pha \\\\ one](#crm) | Python | library | no |'));
  // Names that are built-in keys are only names, in the list and in meta.json.
  const m = sampleMeta();
  delete m.entries['https://github.com/o/alpha'];
  for (const key of ['__proto__', 'constructor', 'toString', 'hasOwnProperty']) {
    const withKey = JSON.parse(JSON.stringify(m).replace('"entries":{', `"entries":{"${key}":{"jobs":["Send a newsletter"]},`));
    const problems = metaFile.check(SAMPLE_ENTRIES, withKey);
    assert.ok(problems.includes(`meta.json has a record for a link that is not an entry: ${key}`), key);
    assert.ok(problems.some((p) => p.startsWith('Alpha: no record in meta.json')), key);
  }
  const noRecords = { jobs: [], entries: JSON.parse('{"__proto__":{"jobs":["x"]}}') };
  assert.ok(metaFile.check(SAMPLE_ENTRIES, noRecords).some((p) => p.startsWith('Alpha: no record')));
  assert.strictEqual(Object.prototype.jobs, undefined);
});

test('the index by job in the README is made from meta.json and is not stale', () => {
  assert.ok(metaFile.upToDate(readme, meta), 'the README is out of date: run "node scripts/meta.js --write"');
  assert.deepStrictEqual(body('Index by job'), [''].concat(metaFile.indexLines(entries, meta), ['']));
  // Read the table back with this file's own code and compare it with meta.json.
  const table = rows('Index by job');
  assert.deepStrictEqual(table.map((r) => r[0]), meta.jobs.slice().sort(alpha), 'one row per job, in alphabetical order');
  const byName = new Map(entries.map((e) => [e.name, e]));
  const jobsOf = new Map(entries.map((e) => [e.name, []]));
  for (const [job, cell] of table) {
    const projects = cell.split(', ').map(link);
    assert.deepStrictEqual(projects.map((p) => p.name), projects.map((p) => p.name).sort(alpha), `${job}: projects in alphabetical order`);
    for (const p of projects) {
      const e = byName.get(p.name);
      assert.ok(e, `"${p.name}" is in the index but not on the list`);
      assert.strictEqual(p.anchor, slug(e.section), `${p.name} links to its own section`);
      assert.strictEqual(p.sourceAvailable, SOURCE_AVAILABLE.includes(e.license), `${p.name}: "(source available)" label must match its license`);
      jobsOf.get(p.name).push(job);
    }
  }
  // Every project is in the index, under each of its jobs and no other.
  for (const e of entries) {
    assert.ok(jobsOf.get(e.name).length >= 1, `${e.name} is in the index`);
    assert.deepStrictEqual(jobsOf.get(e.name), meta.entries[e.url].jobs.slice().sort(alpha), e.name);
  }
  // The count in the opening line is the real one, and the order is said not to be a ranking.
  assert.ok(body('Index by job')[1].startsWith(`Every project on the list under the job it does: ${meta.jobs.length} jobs for ${entries.length} projects.`));
  assert.ok(body('Index by job')[1].includes('the order is not a ranking'));
  // No link in this section may skip the checks above.
  const links = body('Index by job').join('\n').match(/\]\(/g) || [];
  assert.strictEqual(links.length, table.reduce((n, r) => n + r[1].split(', ').length, 0));
});

test('the tags table in the README is made from meta.json and is not stale', () => {
  assert.deepStrictEqual(body('Tags'), [''].concat(metaFile.tagLines(entries, meta), ['']));
  const table = rows('Tags');
  assert.strictEqual(table.length, entries.length, 'one row per project');
  const sorted = entries.slice().sort((a, b) => alpha(a.name, b.name));
  table.forEach((r, i) => {
    const e = sorted[i];
    const t = meta.entries[e.url].tags;
    const p = link(r[0]);
    assert.strictEqual(p.name, e.name, 'in alphabetical order');
    assert.strictEqual(p.anchor, slug(e.section));
    assert.strictEqual(p.sourceAvailable, SOURCE_AVAILABLE.includes(e.license));
    assert.deepStrictEqual(r.slice(1), [t.languages.join(', '), t.install, t.apiKey], e.name);
  });
  const text = body('Tags').join('\n');
  assert.ok(text.includes('A tag reads "unknown" where those did not settle it.'), 'the plain note is there');
  assert.ok(text.includes('not a review'));
  assert.strictEqual((text.match(/\]\(/g) || []).length, table.length, 'every link in this section is a checked row');
});

test('the generated sections go out of date when meta.json or the list changes, and line endings do not matter', () => {
  assert.ok(metaFile.upToDate(readme.replace(/\r?\n/g, '\r\n'), meta));
  assert.strictEqual(metaFile.render(readme, meta), readme, 'writing again changes nothing');
  assert.strictEqual(metaFile.render(readme.replace(/\r?\n/g, '\r\n'), meta), readme.replace(/\r?\n/g, '\r\n'), 'line endings are kept');
  const first = entries[0];
  // A job moved, a tag changed, a row edited by hand, a row removed.
  const moved = copy(meta);
  const spare = meta.jobs.find((j) => !meta.entries[first.url].jobs.includes(j));
  moved.entries[first.url].jobs = [spare];
  assert.deepStrictEqual(metaFile.check(entries, moved).filter((p) => !p.startsWith('no entry does this job')), []);
  const tagged = copy(meta);
  tagged.entries[first.url].tags.install = tagged.entries[first.url].tags.install === 'CLI' ? 'library' : 'CLI';
  assert.deepStrictEqual(metaFile.check(entries, tagged), []);
  assert.strictEqual(metaFile.upToDate(readme, tagged), false);
  assert.notStrictEqual(metaFile.render(readme, tagged), readme);
  const row = lines.find((l) => l.startsWith('| ') && l.includes(`[${first.name}](#`) && lines.indexOf(l) > lines.indexOf('## Tags'));
  assert.ok(row, 'the first entry has a tags row');
  assert.strictEqual(metaFile.upToDate(readme.replace(row, row.replace(/ \| [^|]+ \|$/, ' | maybe |')), meta), false);
  assert.strictEqual(metaFile.upToDate(readme.replace(row + '\n', ''), meta), false);
  // A new entry with no record, and a removed entry with a record left behind.
  const entry = lines.find((l) => ENTRY.test(l));
  assert.strictEqual(metaFile.upToDate(readme.replace(entry, entry + '\n- [Zzz New](https://github.com/o/zzz-new) - A new tool. `MIT`'), meta), false);
  assert.strictEqual(metaFile.upToDate(readme.replace(entry + '\n', ''), meta), false);
  // A README with a section missing cannot be written.
  assert.throws(() => metaFile.render(readme.replace('## Tags', '## Labels'), meta), /the README has no "## Tags" section/);
  // list.json follows meta.json too: one changed date makes it out of date.
  const text = fs.readFileSync(path.join(ROOT, 'list.json'), 'utf8');
  assert.ok(buildJson.upToDate(readme, text, meta));
  const dated = copy(meta);
  dated.entries[first.url].lastChecked = '2027-01-15';
  assert.strictEqual(buildJson.upToDate(readme, text, dated), false);
  assert.strictEqual(buildJson.upToDate(readme, text, tagged), false);
  assert.strictEqual(buildJson.upToDate(readme, text, undefined), false);
});

test('list.json gives the jobs, tags and last checked date of every entry, and the same index as the README', () => {
  assert.strictEqual(list.projects.length, entries.length);
  list.projects.forEach((p, i) => {
    const e = entries[i];
    const m = meta.entries[e.url];
    assert.strictEqual(p.url, e.url);
    assert.deepStrictEqual(p.jobs, m.jobs, e.name);
    assert.ok(p.jobs.length >= 1, `${e.name} has a job`);
    assert.deepStrictEqual(p.tags, m.tags, e.name);
    assert.deepStrictEqual(Object.keys(p.tags), ['languages', 'install', 'apiKey']);
    assert.strictEqual(p.lastChecked, m.lastChecked, e.name);
    assert.ok(metaFile.isDate(p.lastChecked), `${e.name}: ${p.lastChecked}`);
  });
  // The index in list.json is the table in the README, read back row by row.
  const fromReadme = rows('Index by job').map(([job, cell]) => ({ name: job, projects: cell.split(', ').map((c) => link(c).name) }));
  assert.deepStrictEqual(list.jobs, fromReadme);
  // And it agrees with the jobs on each record.
  for (const p of list.projects) {
    assert.deepStrictEqual(list.jobs.filter((j) => j.projects.includes(p.name)).map((j) => j.name), p.jobs.slice().sort(alpha), p.name);
  }
});

test('the license check note in the README agrees with the date on every entry', () => {
  const note = lines.find((l) => l.startsWith('License checks: '));
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const fromNote = new Map();
  for (const m of note.matchAll(/\b(\d+) entr(?:y|ies)\b[^.]*? on ([A-Z][a-z]+) (\d{1,2}), (\d{4})/g)) {
    const date = `${m[4]}-${String(MONTHS.indexOf(m[2]) + 1).padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    fromNote.set(date, (fromNote.get(date) || 0) + Number(m[1]));
  }
  const fromMeta = new Map();
  for (const e of entries) {
    const d = meta.entries[e.url].lastChecked;
    fromMeta.set(d, (fromMeta.get(d) || 0) + 1);
  }
  assert.deepStrictEqual(Array.from(fromNote).sort(), Array.from(fromMeta).sort(),
    'the note and meta.json must give the same number of entries for each date');
});

test('entries not checked in N days are listed, oldest first, counted from the date given', () => {
  const m = sampleMeta(); // Alpha 2026-12-27, Beta 2026-12-30
  const names = (today, days) => metaFile.stale(SAMPLE_ENTRIES, m, today, days).map((s) => `${s.name} ${s.days}`);
  assert.deepStrictEqual(names('2026-12-31', 0), ['Alpha 4', 'Beta 1']);
  assert.deepStrictEqual(names('2026-12-31', 1), ['Alpha 4']);
  assert.deepStrictEqual(names('2026-12-31', 3), ['Alpha 4']);
  // Checked exactly N days ago counts as checked in the last N days.
  assert.deepStrictEqual(names('2026-12-31', 4), []);
  assert.deepStrictEqual(names('2026-12-30', 0), ['Alpha 3']);
  // Across a year end and a leap day.
  assert.deepStrictEqual(names('2027-01-26', 29), ['Alpha 30']);
  assert.deepStrictEqual(names('2028-03-01', 400), ['Alpha 430', 'Beta 427']);
  // A date after today is not stale, and never counts as a negative age over the limit.
  assert.deepStrictEqual(names('2026-12-01', 0), []);
  // An entry with no usable date is always listed, first.
  m.entries['https://github.com/o/beta'].lastChecked = 'soon';
  assert.deepStrictEqual(metaFile.stale(SAMPLE_ENTRIES, m, '2026-12-31', 365)[0], { name: 'Beta', url: 'https://github.com/o/beta', lastChecked: null, days: null });
  delete m.entries['https://github.com/o/beta'];
  assert.strictEqual(metaFile.stale(SAMPLE_ENTRIES, m, '2026-12-31', 365)[0].name, 'Beta');
  for (const bad of ['2026-02-30', 'today', '', null, undefined, 20261231]) assert.throws(() => metaFile.stale(SAMPLE_ENTRIES, m, bad, 1), /not a date written as YYYY-MM-DD/);
  for (const bad of [-1, 1.5, '3', NaN, Infinity, null, undefined]) assert.throws(() => metaFile.stale(SAMPLE_ENTRIES, m, '2026-12-31', bad), /whole number/);
  // On the real list, with the day fixed so this test gives the same answer on any day.
  const dates = entries.map((e) => meta.entries[e.url].lastChecked);
  const oldest = dates.slice().sort()[0];
  assert.strictEqual(metaFile.stale(entries, meta, oldest, 0).length, 0);
  const all = metaFile.stale(entries, meta, '2099-01-01', 0);
  assert.strictEqual(all.length, entries.length);
  assert.ok(all.every((s, i) => i === 0 || all[i - 1].days >= s.days), 'oldest first');
});

// Runs the command line with made-up files and records what it prints and writes.
function run(argv, over) {
  const io = Object.assign({ readme: metaFile.render(SAMPLE, sampleMeta()), meta: sampleMeta(), today: '2026-12-31', out: [], err: [], written: [] }, over);
  io.log = (s) => io.out.push(s);
  io.error = (s) => io.err.push(s);
  io.write = (s) => io.written.push(s);
  io.code = metaFile.main(argv, io);
  return io;
}

test('the command line checks by default, writes only with --write and lists stale entries with --stale', () => {
  let r = run([]);
  assert.deepStrictEqual([r.code, r.out, r.err, r.written], [0, ['meta.json covers all 2 entries and the README sections are up to date.'], [], []]);
  // Out of date: said so, exit code 1, nothing written.
  r = run([], { readme: SAMPLE });
  assert.deepStrictEqual([r.code, r.out, r.written], [1, [], []]);
  assert.deepStrictEqual(r.err, ['The README sections made from meta.json are out of date. Run: node scripts/meta.js --write']);
  r = run(['--write'], { readme: SAMPLE });
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.written, [metaFile.render(SAMPLE, sampleMeta())]);
  assert.ok(r.written[0].includes('| Keep contacts and deals | [Alpha](#crm), [Beta](#crm) (source available) |'));
  assert.ok(r.written[0].includes('| [Beta](#crm) (source available) | unknown | unknown | unknown |'));
  // The list itself is not touched by a write.
  assert.deepStrictEqual(stats.compute(r.written[0]).entries, SAMPLE_ENTRIES);
  // A mistake in meta.json: every problem printed, exit code 1, nothing written, with any flag.
  const broken = sampleMeta();
  delete broken.entries['https://github.com/o/alpha'].lastChecked;
  broken.entries['https://github.com/o/beta'].jobs = [];
  for (const argv of [[], ['--write'], ['--stale', '30']]) {
    r = run(argv, { meta: broken });
    assert.deepStrictEqual([r.code, r.out, r.written], [1, [], []], argv.join(' '));
    for (const want of ['Alpha: no lastChecked date', 'Beta: needs one to three jobs']) assert.ok(r.err.includes(want), `${argv.join(' ')}: ${want}`);
  }
  // --stale counts from today, or from the date given, and writes nothing.
  r = run(['--stale', '3']);
  assert.deepStrictEqual([r.code, r.err, r.written], [0, [], []]);
  assert.deepStrictEqual(r.out, ['2026-12-27      4 days  Alpha  https://github.com/o/alpha', '1 of 2 entries were not checked in the 3 days before 2026-12-31.']);
  r = run(['--stale', '30']);
  assert.deepStrictEqual([r.code, r.out], [0, ['0 of 2 entries were not checked in the 30 days before 2026-12-31.']]);
  r = run(['--today', '2027-03-01', '--stale', '30']);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.out, ['2026-12-27     64 days  Alpha  https://github.com/o/alpha', '2026-12-30     61 days  Beta  https://github.com/o/beta',
    '2 of 2 entries were not checked in the 30 days before 2027-03-01.']);
  // A command that cannot be read: usage, exit code 2, nothing done.
  for (const argv of [['--stale'], ['--stale', '-1'], ['--stale', '1.5'], ['--stale', 'ten'], ['--stale', ''], ['--stale', '1e3'], ['--stale', '999999'],
    ['--stale', '--write'], ['--stale', '30', '--write'], ['--today', '2027-01-01'], ['--stale', '30', '--today'], ['--stale', '30', '--today', '2027-02-30'],
    ['--stale', '30', '--today', 'tomorrow'], ['--help'], ['--wirte'], ['30'], ['--stale', '30', 'extra'], ['--write', '--fetch']]) {
    r = run(argv, { readme: SAMPLE });
    assert.deepStrictEqual([r.code, r.out, r.written], [2, [], []], argv.join(' '));
    assert.deepStrictEqual(r.err, ['Usage: node scripts/meta.js [--write] | --stale <days> [--today YYYY-MM-DD]'], argv.join(' '));
  }
});

test('the meta script reads two files, writes the README only and uses no network', () => {
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'meta.js'), 'utf8');
  const required = (src.match(/require\(([^)]*)\)/g) || []).sort();
  assert.deepStrictEqual(required, ["require('./stats.js')", "require('node:fs')", "require('node:path')"]);
  assert.ok(!/\bimport\b/.test(src), 'no import');
  const fsCalls = (src.match(/\bfs\.\w+/g) || []).sort();
  assert.deepStrictEqual(fsCalls, ['fs.readFileSync', 'fs.readFileSync', 'fs.writeFileSync']);
  assert.ok(src.includes("const README = path.join(__dirname, '..', 'README.md');") && src.includes("const META = path.join(__dirname, '..', 'meta.json');"));
  assert.strictEqual((src.match(/path\.join\(/g) || []).length, 2, 'no other path is built');
  assert.ok(src.includes("fs.readFileSync(README, 'utf8')") && src.includes("fs.readFileSync(META, 'utf8')"), 'reads README.md and meta.json');
  assert.ok(src.includes('write: (text) => fs.writeFileSync(README, text)'), 'the one write is the README');
  // The write is reached only through io.write, and io.write is called in one place, under --write.
  assert.strictEqual((src.match(/io\.write\(/g) || []).length, 1);
  assert.ok(/if \(write\) \{\s+io\.write\(render\(io\.readme, io\.meta\)\);/.test(src));
  assert.ok(!/fetch|XMLHttpRequest|WebSocket|eval\(|new Function|process\.env|process\.stdin/.test(src));
  assert.ok(!/child_process|node:(http|https|net|dns|tls|dgram|vm|worker_threads)/.test(src));
  // The clock is read in one place, for the local day that the plain check and --stale with no --today count from. Nothing made from meta.json holds today's date.
  assert.strictEqual((src.match(/new Date\(\)/g) || []).length, 1);
  assert.ok(!/Date\.now|hostname|node:os|cwd\(/.test(src));
  assert.ok(!/20\d\d-\d\d-\d\d/.test(metaFile.indexLines(entries, meta).concat(metaFile.tagLines(entries, meta)).join('\n')), 'no date in the generated sections');
});

test('the documents say how to keep meta.json, and the security page names the new files', () => {
  const contributing = fs.readFileSync(path.join(ROOT, 'CONTRIBUTING.md'), 'utf8');
  const security = fs.readFileSync(path.join(ROOT, 'SECURITY.md'), 'utf8');
  for (const word of ['`meta.json`', 'node scripts/meta.js --write', 'node scripts/meta.js --stale 30', '`lastChecked`', 'unknown']) {
    assert.ok(contributing.includes(word), `the contributing guide mentions ${word}`);
  }
  for (const v of metaFile.INSTALL.concat(metaFile.API_KEY)) assert.ok(contributing.includes(`\`${v}\``), `the contributing guide lists ${v}`);
  for (const f of ['`meta.json`', '`scripts/meta.js`', '`test/meta.test.js`']) assert.ok(security.includes(f), `the security page names ${f}`);
  assert.ok(lines.some((l) => l.includes('node scripts/meta.js --stale 30')), 'the README says how to list stale entries');
});

test('today is the local year, month and day, not the day in UTC', () => {
  // A stand-in for a clock in a time zone where the local day and the UTC day differ.
  const clock = (y, m, d) => ({
    getFullYear: () => y, getMonth: () => m - 1, getDate: () => d,
    toISOString: () => { throw new Error('the UTC day was read'); },
    getUTCFullYear: () => { throw new Error('the UTC day was read'); },
    getUTCMonth: () => { throw new Error('the UTC day was read'); },
    getUTCDate: () => { throw new Error('the UTC day was read'); },
  });
  assert.strictEqual(metaFile.localDay(clock(2026, 12, 31)), '2026-12-31');
  assert.strictEqual(metaFile.localDay(clock(2027, 1, 1)), '2027-01-01');
  assert.strictEqual(metaFile.localDay(clock(2027, 3, 9)), '2027-03-09');
  assert.strictEqual(metaFile.localDay(clock(987, 10, 5)), '0987-10-05');
  assert.ok(metaFile.isDate(metaFile.localDay(clock(2028, 2, 29))));
  // With a real date object it is the day its own local fields give.
  const d = new Date(2027, 0, 1, 0, 30);
  assert.strictEqual(metaFile.localDay(d), '2027-01-01');
  const late = new Date(2026, 11, 31, 23, 30);
  assert.strictEqual(metaFile.localDay(late), '2026-12-31');
  // The command line takes its day from that function and from nowhere else.
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'meta.js'), 'utf8');
  assert.ok(src.includes('today: localDay(new Date()),'));
  assert.ok(!/new Date\(\)\.toISOString/.test(src));
  assert.ok(!/getUTC/.test(src));
});

test('an entry whose lastChecked is after today is a problem for the plain check and for --stale', () => {
  const m = sampleMeta(); // Alpha 2026-12-27, Beta 2026-12-30
  assert.deepStrictEqual(metaFile.ahead(SAMPLE_ENTRIES, m, '2026-12-30'), []);
  assert.deepStrictEqual(metaFile.ahead(SAMPLE_ENTRIES, m, '2026-12-29'), [{ name: 'Beta', url: 'https://github.com/o/beta', lastChecked: '2026-12-30' }]);
  assert.deepStrictEqual(metaFile.ahead(SAMPLE_ENTRIES, m, '2026-12-01').map((s) => s.name), ['Alpha', 'Beta']);
  for (const bad of ['2026-02-30', 'today', '', null, undefined, 20261231]) assert.throws(() => metaFile.ahead(SAMPLE_ENTRIES, m, bad), /not a date written as YYYY-MM-DD/);

  // The plain check: the day comes from io.today. On the day itself and after it, fine.
  for (const today of ['2026-12-30', '2026-12-31', '2027-06-01']) {
    const r = run([], { today });
    assert.deepStrictEqual([r.code, r.err, r.written], [0, [], []], today);
  }
  let r = run([], { today: '2026-12-29' });
  assert.deepStrictEqual([r.code, r.out, r.written], [1, [], []]);
  assert.deepStrictEqual(r.err, ['Beta: lastChecked is 2026-12-30, which is after today, 2026-12-29. A license cannot have been checked on a day that has not come. Correct the date in meta.json, or the clock or time zone of this machine.']);
  r = run([], { today: '2026-12-26' });
  assert.strictEqual(r.code, 1);
  assert.strictEqual(r.err.length, 2);
  assert.ok(r.err[0].startsWith('Alpha: lastChecked is 2026-12-27, which is after today, 2026-12-26.'));

  // --stale with no --today counts from io.today and refuses the same way.
  r = run(['--stale', '30'], { today: '2026-12-29' });
  assert.deepStrictEqual([r.code, r.out, r.written], [1, [], []]);
  assert.deepStrictEqual(r.err, ['Beta: lastChecked is 2026-12-30, which is after today, 2026-12-29. A license cannot have been checked on a day that has not come. Correct the date in meta.json, or the clock or time zone of this machine.']);
  // --stale with --today: after the date given, whatever today is.
  for (const today of ['2026-12-01', '2026-12-31', '2030-01-01']) {
    r = run(['--stale', '0', '--today', '2026-12-28'], { today });
    assert.deepStrictEqual([r.code, r.out, r.written], [1, [], []], today);
    assert.deepStrictEqual(r.err, ['Beta: lastChecked is 2026-12-30, which is after 2026-12-28, the date given with --today. Give a date on or after it, or correct the date in meta.json.'], today);
  }
  // A --today on or after every date is fine, also when today itself is before them.
  r = run(['--stale', '0', '--today', '2026-12-30'], { today: '2026-01-01' });
  assert.deepStrictEqual([r.code, r.err], [0, []]);
  assert.deepStrictEqual(r.out, ['2026-12-27      3 days  Alpha  https://github.com/o/alpha', '1 of 2 entries were not checked in the 0 days before 2026-12-30.']);
  // An entry dated after today is still not listed as stale by the function that lists them.
  assert.deepStrictEqual(metaFile.stale(SAMPLE_ENTRIES, m, '2026-12-01', 0), []);

  // The real files, with the day fixed so this gives the same answer on any day.
  const newest = entries.map((e) => meta.entries[e.url].lastChecked).sort().pop();
  const real = (argv, today) => {
    const io = { readme, meta, today, out: [], err: [], written: [] };
    io.log = (s) => io.out.push(s);
    io.error = (s) => io.err.push(s);
    io.write = (s) => io.written.push(s);
    io.code = metaFile.main(argv, io);
    return io;
  };
  assert.deepStrictEqual(metaFile.ahead(entries, meta, newest), []);
  r = real([], newest);
  assert.deepStrictEqual([r.code, r.err], [0, []]);
  r = real(['--stale', '99999'], newest);
  assert.deepStrictEqual([r.code, r.err, r.out], [0, [], [`0 of ${entries.length} entries were not checked in the 99999 days before ${newest}.`]]);
  const dayBefore = new Date(Date.parse(newest + 'T00:00:00Z') - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  r = real([], dayBefore);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(r.err.length, entries.filter((e) => meta.entries[e.url].lastChecked === newest).length);
  assert.deepStrictEqual(r.written, []);
});

test('the documents say how many days --stale takes and what a date after today does', () => {
  const contributing = fs.readFileSync(path.join(ROOT, 'CONTRIBUTING.md'), 'utf8');
  const security = fs.readFileSync(path.join(ROOT, 'SECURITY.md'), 'utf8');
  // --stale takes 1 to 5 digits, and the documents say so.
  let r = run(['--stale', '99999']);
  assert.strictEqual(r.code, 0);
  r = run(['--stale', '100000']);
  assert.strictEqual(r.code, 2);
  for (const text of [readme, contributing]) {
    assert.ok(text.includes('Any whole number of days from 0 to 99999 works.'));
    assert.ok(!/Any whole number of days works/.test(text));
  }
  assert.ok(readme.includes('An entry dated after today is reported as a mistake'));
  assert.ok(contributing.includes('A `lastChecked` date after today'));
  assert.ok(security.includes('local date'));
});

test('--write refuses an entry whose lastChecked is after today, names it and writes nothing', () => {
  // Alpha 2026-12-27, Beta 2026-12-30. The README is out of date, so a write would change it.
  let r = run(['--write'], { readme: SAMPLE, today: '2026-12-29' });
  assert.deepStrictEqual([r.code, r.out, r.written], [1, [], []]);
  assert.deepStrictEqual(r.err, ['Beta: lastChecked is 2026-12-30, which is after today, 2026-12-29. A license cannot have been checked on a day that has not come. Correct the date in meta.json, or the clock or time zone of this machine.']);
  r = run(['--write'], { readme: SAMPLE, today: '2026-12-01' });
  assert.deepStrictEqual([r.code, r.out, r.written], [1, [], []]);
  assert.deepStrictEqual(r.err.map((s) => s.split(':')[0]), ['Alpha', 'Beta']);
  // The same answer as the plain check and --stale give for the same files on the same day.
  for (const argv of [[], ['--stale', '30']]) assert.strictEqual(run(argv, { readme: SAMPLE, today: '2026-12-29' }).code, 1, argv.join(' '));
  // On the day itself and after it, the write goes ahead.
  for (const today of ['2026-12-30', '2026-12-31', '2027-06-01']) {
    r = run(['--write'], { readme: SAMPLE, today });
    assert.deepStrictEqual([r.code, r.err, r.written.length], [0, [], 1], today);
  }
  // The documents say so.
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'meta.js'), 'utf8');
  const contributing = fs.readFileSync(path.join(ROOT, 'CONTRIBUTING.md'), 'utf8');
  assert.ok(src.includes('a lastChecked date after today is a problem and nothing is written'));
  assert.ok(contributing.includes('`--write` refuses the same way and writes nothing'));
  assert.ok(readme.includes('`node scripts/meta.js --write`, which then writes nothing'));
});
