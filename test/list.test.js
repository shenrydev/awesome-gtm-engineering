'use strict';
// Checks the list in README.md: format, order, duplicates, licenses, links,
// the starter stacks, the counts and list.json.
// No network is used. Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const lines = readme.split(/\r?\n/);

const OPEN = ['MIT', 'Apache-2.0', 'BSD', 'GPL-3.0', 'AGPL-3.0'];
const SOURCE_AVAILABLE = ['Elastic-2.0', 'Sustainable Use License', 'FSL-1.1'];
const SA_SECTION = 'Source available, not open source';
const NOT_LISTS = ['How to read this list', 'Starter stacks', 'At a glance', 'Contents', 'Index by job', 'Tags', 'Contributing', 'Who keeps this list', 'License'];
const ENTRY = /^- \[([^\]]+)\]\((https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?<![.][Gg][Ii][Tt]))\) - (.+\.) `([^`]+)`$/;

// "linked" holds every line with a Markdown link in it, bullet or not, so a
// line that is almost an entry cannot slip past the checks.
function sections(src) {
  const out = [];
  let cur = null;
  for (const line of src) {
    const h = /^## (.+)$/.exec(line);
    if (h) { cur = { name: h[1], entries: [], bullets: [], linked: [] }; out.push(cur); continue; }
    if (!cur) continue;
    if (line.startsWith('- ')) cur.bullets.push(line);
    if (line.includes('](')) cur.linked.push(line);
  }
  return out;
}
// Lines in list sections that hold a link but are not a well-formed entry.
function strayLinks(src) {
  const out = [];
  for (const s of sections(src)) {
    if (NOT_LISTS.includes(s.name)) continue;
    for (const l of s.linked) if (!ENTRY.test(l)) out.push(l);
  }
  return out;
}
function slug(name) {
  return name.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-');
}
const all = sections(lines);
const stats = require('../scripts/stats.js');
const buildJson = require('../scripts/build-json.js');
const metaFile = require('../scripts/meta.js');
const meta = metaFile.load();
// Made-up facts for a made-up list, so the builder can be tried on any README.
function metaFor(text) {
  const entries = {};
  for (const e of stats.compute(text).entries) {
    entries[e.url] = { jobs: ['Do a job'], tags: { languages: ['Python'], install: 'library', apiKey: 'no' }, lastChecked: '2026-01-31' };
  }
  return { jobs: Object.keys(entries).length > 0 ? ['Do a job'] : [], entries };
}
const lists = all.filter((s) => !NOT_LISTS.includes(s.name));
// The entries are read here, when the file loads, so every test below can run
// alone. A bullet that does not fit the format is left out here and fails the
// format test.
for (const s of lists) {
  for (const b of s.bullets) {
    const m = ENTRY.exec(b);
    if (m) s.entries.push({ name: m[1], url: m[2], text: m[3], license: m[4] });
  }
}

test('the entries are read when the file loads, so each test stands alone', () => {
  // This test comes first on purpose: nothing has run before it.
  for (const s of lists) assert.strictEqual(s.entries.length, s.bullets.length, s.name);
  assert.ok(lists.reduce((n, s) => n + s.entries.length, 0) >= 60);
});

test('every list section has at least one entry', () => {
  assert.ok(lists.length >= 10);
  for (const s of lists) assert.ok(s.bullets.length >= 1, s.name);
});

test('every entry follows the format', () => {
  for (const s of lists) {
    for (const b of s.bullets) {
      const m = ENTRY.exec(b);
      assert.ok(m, `bad entry in "${s.name}": ${b}`);
      assert.ok(m[3].length <= 140, `description too long: ${m[1]}`);
      assert.ok(/^[A-Z]/.test(m[3]), `description starts with a capital: ${m[1]}`);
      assert.ok(!/\.\.$/.test(m[3]), `one full stop: ${m[1]}`);
    }
  }
});

// A made-up list for the checks below: one good entry, then the lines given.
function sample(extra) {
  return ['# T', '', '## Contents', '', '- [CRM](#crm)', '', '## CRM', '', 'About [nothing].',
    '- [Good](https://github.com/o/good) - A fine tool. `MIT`'].concat(extra, ['', '## License', '', 'MIT. See [LICENSE](LICENSE).']);
}
const NEAR_MISSES = [
  '* [Star](https://github.com/o/star) - A star bullet. `MIT`',
  '  - [Indented](https://github.com/o/indented) - An indented bullet. `MIT`',
  '-[NoSpace](https://github.com/o/nospace) - No space after the dash. `MIT`',
  '+ [Plus](https://github.com/o/plus) - A plus bullet. `MIT`',
  '1. [Numbered](https://github.com/o/numbered) - A numbered line. `MIT`',
  'See [Loose](https://github.com/o/loose) for more.',
  '- [Elsewhere](https://example.com/o/elsewhere) - Not a repository link. `MIT`',
  '- [NoLicense](https://github.com/o/nolicense) - No license label.',
];

test('no line in a list section holds a link outside the entry format', () => {
  assert.deepStrictEqual(strayLinks(lines), []);
  assert.deepStrictEqual(stats.compute(readme).malformed, []);
  // Every near miss is caught, by this file and by the stats script.
  assert.deepStrictEqual(strayLinks(sample([])), []);
  assert.deepStrictEqual(stats.compute(sample([]).join('\n')).malformed, []);
  for (const bad of NEAR_MISSES) {
    assert.deepStrictEqual(strayLinks(sample([bad])), [bad], bad);
    const s = stats.compute(sample([bad]).join('\r\n'));
    assert.deepStrictEqual(s.malformed, [{ section: 'CRM', line: bad }], bad);
    assert.strictEqual(s.total, 1, 'a malformed line is not counted');
  }
  assert.strictEqual(strayLinks(sample(NEAR_MISSES)).length, NEAR_MISSES.length);
  // Links in the sections that are not lists are left alone.
  assert.deepStrictEqual(stats.NOT_LISTS, NOT_LISTS);
});

test('entries are in alphabetical order inside each section', () => {
  for (const s of lists) {
    const names = s.entries.map((e) => e.name.toLowerCase());
    const sorted = names.slice().sort((a, b) => a.localeCompare(b, 'en'));
    assert.deepStrictEqual(names, sorted, s.name);
  }
});

// One key per repository: case, a trailing slash and a trailing .git do not
// make a different project.
function repoKey(url) {
  return url.toLowerCase().replace(/\/+$/, '').replace(/\.git$/, '').replace(/\/+$/, '');
}

test('a link that ends in .git is not an entry, and cannot hide a duplicate', () => {
  for (const tail of ['.git', '.GIT', '.Git']) {
    const bad = `- [Twin](https://github.com/o/good${tail}) - The same repository again. \`MIT\``;
    assert.deepStrictEqual(strayLinks(sample([bad])), [bad], tail);
    const s = stats.compute(sample([bad]).join('\n'));
    assert.deepStrictEqual(s.malformed, [{ section: 'CRM', line: bad }], tail);
    assert.strictEqual(s.total, 1);
  }
  // A name that only contains "git" is fine.
  const fine = '- [Legit](https://github.com/o/legit) - Ends in git with no dot. `MIT`';
  assert.deepStrictEqual(strayLinks(sample([fine, '- [Other](https://github.com/o/a.github.io) - Has .git inside. `MIT`'])), []);
  const key = repoKey('https://github.com/o/good');
  for (const u of ['https://github.com/O/Good', 'https://github.com/o/good/', 'https://github.com/o/good.git',
    'https://github.com/o/good.GIT/', 'https://github.com/o/good/.git']) {
    assert.strictEqual(repoKey(u), key, u);
  }
  assert.notStrictEqual(repoKey('https://github.com/o/goodgit'), key);
  for (const s of lists) for (const e of s.entries) assert.ok(!/\.git$/i.test(e.url), e.url);
});

test('no project is listed twice', () => {
  const seen = new Set();
  const names = new Set();
  for (const s of lists) {
    for (const e of s.entries) {
      const key = repoKey(e.url);
      assert.ok(!seen.has(key), `duplicate link: ${e.url}`);
      seen.add(key);
      assert.ok(!names.has(e.name.toLowerCase()), `duplicate name: ${e.name}`);
      names.add(e.name.toLowerCase());
    }
  }
  assert.ok(seen.size >= 60);
});

test('open source sections hold only open source licenses', () => {
  for (const s of lists) {
    const allowed = s.name === SA_SECTION ? SOURCE_AVAILABLE : OPEN;
    for (const e of s.entries) {
      assert.ok(allowed.includes(e.license), `${e.name} has "${e.license}" in "${s.name}"`);
    }
  }
});

test('the contents list matches the sections, in order', () => {
  const contents = all.find((s) => s.name === 'Contents');
  const linked = contents.bullets.map((b) => /^- \[([^\]]+)\]\(#([^)]+)\)$/.exec(b));
  for (const m of linked) assert.ok(m, 'contents line format');
  const want = all.filter((s) => !['How to read this list', 'Contents', 'Who keeps this list'].includes(s.name));
  assert.deepStrictEqual(linked.map((m) => m[1]), want.map((s) => s.name));
  for (const m of linked) assert.strictEqual(m[2], slug(m[1]));
});

test('starter stacks name only listed projects, with the right section and license', () => {
  const byName = new Map();
  for (const s of lists) for (const e of s.entries) byName.set(e.name, { section: s.name, license: e.license });
  assert.ok(byName.size >= 60, 'the entries are read');
  const start = lines.indexOf('## Starter stacks');
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  assert.ok(start > lines.indexOf('## How to read this list') && end > start, 'section is in place');
  const body = lines.slice(start + 1, end);
  assert.ok(body.some((l) => l.includes('examples, not recommendations or reviews')), 'the plain note is there');
  const stacks = body.filter((l) => l.startsWith('### '));
  assert.strictEqual(stacks.length, 3);
  const ROW = /^\| ([^|]+) \| \[([^\]]+)\]\(#([^)]+)\)( \(source available\))? \| `([^`]+)` \|$/;
  let rows = 0;
  for (const l of body) {
    if (!l.startsWith('|') || l === '| Job | Project | License |' || l === '| --- | --- | --- |') continue;
    const m = ROW.exec(l);
    assert.ok(m, `bad stack row: ${l}`);
    const entry = byName.get(m[2]);
    assert.ok(entry, `"${m[2]}" is in a stack but not on the list`);
    assert.strictEqual(m[3], slug(entry.section), `${m[2]} links to its own section`);
    assert.strictEqual(m[5], entry.license, `${m[2]} shows the license from its entry`);
    const sourceAvailable = entry.section === SA_SECTION || SOURCE_AVAILABLE.includes(entry.license);
    assert.strictEqual(Boolean(m[4]), sourceAvailable, `${m[2]}: "(source available)" label must match its section`);
    rows += 1;
  }
  assert.ok(rows >= 9, 'each stack has rows');
  // No link in this section may skip the row check above.
  const links = body.join('\n').match(/\]\(/g) || [];
  assert.strictEqual(links.length, rows, 'every link in this section is a checked row');
});

test("the maintainer's own tools are all named under who keeps this list", () => {
  const own = [];
  for (const s of lists) {
    for (const e of s.entries) {
      if (!/^https:\/\/github\.com\/shenrydev\//i.test(e.url)) continue;
      own.push(e.name);
      assert.strictEqual(e.license, 'MIT', `${e.name} is MIT`);
      // A count of skills, tools or questions goes stale when the tool grows.
      assert.ok(!/\b(\d+|[a-z]+(teen|ty)|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (skills|tools|questions)\b/i.test(e.text),
        `${e.name}: no count of skills, tools or questions in the description`);
    }
  }
  assert.ok(own.length >= 16, 'the entries are read');
  const who = all.find((s) => s.name === 'Who keeps this list');
  const named = who.bullets.map((b) => b.replace(/\r$/, '').slice(2));
  // Same names, no extras, no repeats, in alphabetical order.
  const sorted = own.slice().sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), 'en'));
  assert.deepStrictEqual(named, sorted);
  // The reading guide points at that section, and no count of tools is written out.
  const guide = all.find((s) => s.name === 'How to read this list');
  assert.ok(guide.bullets.some((b) => b.includes("maintainer's own tools") && b.includes('(#who-keeps-this-list)')));
  const start = lines.indexOf('## Who keeps this list');
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  const body = lines.slice(start + 1, end).join(' ');
  assert.ok(!/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen) (free |GTM |of )/i.test(body), 'no tool count');
});

test('the license check note gives a date for every entry, and its counts add up to the list', () => {
  const notes = lines.map((l) => l.replace(/\r$/, '')).filter((l) => l.startsWith('License checks: '));
  assert.strictEqual(notes.length, 1, 'one note');
  // Each part reads "<n> entries ... on <Month> <day>, <year>", so no entry is
  // covered by a date it was not checked on.
  const parts = notes[0].match(/\b\d+ entr(y|ies)\b[^.]*? on (January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}/g) || [];
  assert.ok(parts.length >= 1, 'the note names a count and a date');
  const counted = parts.reduce((n, part) => n + Number(/^\d+/.exec(part)[0]), 0);
  const total = lists.reduce((n, l) => n + l.bullets.length, 0);
  assert.strictEqual(counted, total, 'the note must cover every entry: update it when you add or remove one');
  const start = lines.indexOf('## How to read this list');
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  assert.ok(lines.indexOf(notes[0]) > start && lines.indexOf(notes[0]) < end, 'the note is in the reading guide');
  assert.ok(!/Licenses were last checked on/.test(readme), 'no single date for the whole list unless the note says so with a count');
});

test('the at a glance tables match what the stats script computes', () => {
  const s = stats.compute(readme);
  // The script must agree with this file's own reading of the list.
  assert.strictEqual(s.total, lists.reduce((n, l) => n + l.bullets.length, 0));
  assert.deepStrictEqual(s.sections.map((x) => [x.name, x.count]), lists.map((l) => [l.name, l.bullets.length]));
  assert.strictEqual(s.licenses.reduce((n, l) => n + l.count, 0), s.total);
  assert.strictEqual(s.openSource + s.sourceAvailable, s.total);
  assert.strictEqual(s.sourceAvailable, lists.find((l) => l.name === SA_SECTION).bullets.length);
  // Line endings do not matter: compare line by line.
  const text = lines.map((l) => l.replace(/\r$/, ''));
  const start = text.indexOf('## At a glance');
  assert.ok(start > text.indexOf('## Starter stacks') && start < text.indexOf('## Contents'), 'section is in place');
  const want = stats.markdown(s).split('\n');
  assert.deepStrictEqual(text.slice(start + 2, start + 2 + want.length), want,
    'README is out of date: paste the output of "node scripts/stats.js --markdown" under "## At a glance"');
  // Nothing else in the section may look like a table row.
  const end = text.indexOf('## Contents');
  const tableRows = text.slice(start, end).filter((l) => l.startsWith('|')).length;
  assert.strictEqual(tableRows, want.filter((l) => l.startsWith('|')).length);
});

test('the stats script reads one file, writes nothing and uses no network', () => {
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'stats.js'), 'utf8');
  const required = (src.match(/require\(([^)]*)\)/g) || []).sort();
  assert.deepStrictEqual(required, ["require('node:fs')", "require('node:path')"]);
  assert.ok(!/\bimport\b/.test(src), 'no import');
  const fsCalls = src.match(/\bfs\.\w+/g) || [];
  assert.deepStrictEqual(fsCalls, ['fs.readFileSync'], 'one read, no writes');
  assert.ok(/readFileSync\(path\.join\(__dirname, '\.\.', 'README\.md'\), 'utf8'\)/.test(src), 'reads README.md only');
  assert.ok(!/fetch|XMLHttpRequest|WebSocket|eval\(|new Function|process\.env|process\.stdin/.test(src));
  assert.ok(!/child_process|node:(http|https|net|dns|tls|dgram|vm|worker_threads)/.test(src));
});

test('list.json holds the same list as the README', () => {
  const text = fs.readFileSync(path.join(ROOT, 'list.json'), 'utf8');
  assert.ok(buildJson.upToDate(readme, text, meta), 'list.json is out of date: run "node scripts/build-json.js"');
  const data = JSON.parse(text);
  // The keys an older reader knows come first and in the same order. New ones are added at the end.
  assert.deepStrictEqual(Object.keys(data), ['source', 'totals', 'sections', 'licenses', 'projects', 'jobs']);
  // It agrees with this file's own reading of the README, entry by entry and in order.
  const mine = [];
  for (const s of lists) {
    for (const e of s.entries) mine.push({ name: e.name, url: e.url, description: e.text, license: e.license, section: s.name });
  }
  const older = data.projects.map((e) => ({ name: e.name, url: e.url, description: e.description, license: e.license, section: e.section }));
  assert.deepStrictEqual(older, mine);
  assert.deepStrictEqual(data.totals, {
    projects: mine.length,
    sections: lists.length,
    openSource: mine.filter((e) => OPEN.includes(e.license)).length,
    sourceAvailable: mine.filter((e) => SOURCE_AVAILABLE.includes(e.license)).length,
  });
  assert.strictEqual(data.totals.openSource + data.totals.sourceAvailable, data.totals.projects);
  assert.deepStrictEqual(data.sections, lists.map((l) => ({ name: l.name, count: l.entries.length })));
  assert.strictEqual(data.licenses.reduce((n, l) => n + l.count, 0), data.totals.projects);
  // The summary line in the README gives the same totals.
  const t = data.totals;
  assert.ok(lines.includes(`${t.projects} projects in ${t.sections} sections: ${t.openSource} open source, ${t.sourceAvailable} source available.`));
  // Plain data only: strings, lists of strings and counts. The only date is the
  // one entered by hand, and nothing about the machine goes in.
  for (const e of data.projects) {
    assert.deepStrictEqual(Object.keys(e), ['name', 'url', 'description', 'license', 'section', 'jobs', 'tags', 'lastChecked']);
    for (const k of ['name', 'url', 'description', 'license', 'section', 'lastChecked']) assert.strictEqual(typeof e[k], 'string');
  }
  assert.ok(text.endsWith('}\n') && !text.endsWith('\n\n'), 'one newline at the end');
  assert.ok(lines.some((l) => l.includes('`list.json`') && l.includes('node scripts/build-json.js')), 'the README says how to make it again');
});

test('list.json goes out of date when the README changes, and line endings do not matter', () => {
  const text = fs.readFileSync(path.join(ROOT, 'list.json'), 'utf8');
  assert.ok(buildJson.upToDate(readme.replace(/\r?\n/g, '\r\n'), text.replace(/\r?\n/g, '\r\n'), meta));
  assert.strictEqual(buildJson.build(readme.replace(/\r?\n/g, '\r\n'), meta), buildJson.build(readme, meta));
  // One changed word, one added entry, one removed entry, one changed license.
  const entry = lines.find((l) => ENTRY.test(l));
  assert.ok(!buildJson.upToDate(readme.replace(entry, entry.replace(' - A', ' - The')), text, meta));
  assert.ok(!buildJson.upToDate(readme.replace(entry, entry + '\n- [Zzz New](https://github.com/o/zzz-new) - A new tool. `MIT`'), text, meta));
  assert.ok(!buildJson.upToDate(readme.replace(entry + '\n', ''), text, meta));
  assert.ok(!buildJson.upToDate(readme.replace(entry, entry.replace(/`[^`]+`$/, '`BSD`')), text, meta));
  // A missing, empty or hand-edited file is out of date too.
  for (const stale of [null, undefined, '', '{}', text.trimEnd(), text.replace('"projects": ', '"projects":'), text + ' ']) {
    assert.ok(!buildJson.upToDate(readme, stale, meta));
  }
});

test('the JSON builder keeps odd text as text and refuses a README with a bad entry', () => {
  const odd = 'Says "hi" with a \\ backslash, <script>alert(1)</script>, {{x}}, ${y}, =SUM(A1) and caf\u00e9.';
  const oddList = sample([`- [Odd "one"](https://github.com/o/odd) - ${odd} \`MIT\``]).join('\n');
  const text = buildJson.build(oddList, metaFor(oddList));
  const data = JSON.parse(text);
  assert.deepStrictEqual(data.totals, { projects: 2, sections: 1, openSource: 2, sourceAvailable: 0 });
  assert.deepStrictEqual(data.projects[1], { name: 'Odd "one"', url: 'https://github.com/o/odd', description: odd, license: 'MIT', section: 'CRM',
    jobs: ['Do a job'], tags: { languages: ['Python'], install: 'library', apiKey: 'no' }, lastChecked: '2026-01-31' });
  // A name like a built-in key is only a name.
  const protoList = sample(['- [__proto__](https://github.com/o/constructor) - A name that is a key. `toString`']).join('\n');
  const proto = JSON.parse(buildJson.build(protoList, metaFor(protoList)));
  assert.strictEqual(proto.projects[1].name, '__proto__');
  assert.deepStrictEqual(proto.licenses, [{ name: 'MIT', count: 1 }, { name: 'toString', count: 1 }]);
  assert.strictEqual(Object.prototype.count, undefined);
  // The same input gives the same text every time.
  assert.strictEqual(buildJson.build(readme, meta), buildJson.build(readme, meta));
  // A near miss is never dropped in silence.
  for (const bad of NEAR_MISSES) {
    assert.throws(() => buildJson.build(sample([bad]).join('\n'), metaFor(sample([bad]).join('\n'))), /fix the README first, bad entry in "CRM"/, bad);
  }
  // An empty list is still valid data.
  assert.deepStrictEqual(JSON.parse(buildJson.build('# Nothing\n', metaFor('# Nothing\n'))).totals, { projects: 0, sections: 0, openSource: 0, sourceAvailable: 0 });
});

test('the JSON builder reads two files itself, writes one and uses no network', () => {
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'build-json.js'), 'utf8');
  const required = (src.match(/require\(([^)]*)\)/g) || []).sort();
  assert.deepStrictEqual(required, ["require('./meta.js')", "require('./stats.js')", "require('node:fs')", "require('node:path')"]);
  assert.ok(!/\bimport\b/.test(src), 'no import');
  const fsCalls = (src.match(/\bfs\.\w+/g) || []).sort();
  assert.deepStrictEqual(fsCalls, ['fs.readFileSync', 'fs.readFileSync', 'fs.writeFileSync']);
  assert.ok(src.includes("const OUT = path.join(__dirname, '..', 'list.json');"), 'one fixed output path');
  assert.ok(src.includes('fs.writeFileSync(OUT, text)') && src.includes('fs.readFileSync(OUT, \'utf8\')'));
  assert.ok(/readFileSync\(path\.join\(__dirname, '\.\.', 'README\.md'\), 'utf8'\)/.test(src), 'reads README.md');
  assert.strictEqual((src.match(/path\.join\(/g) || []).length, 2, 'no other path is built');
  assert.ok(!/fetch|XMLHttpRequest|WebSocket|eval\(|new Function|process\.env|process\.stdin/.test(src));
  assert.ok(!/child_process|node:(http|https|net|dns|tls|dgram|vm|worker_threads)/.test(src));
  assert.ok(!/new Date|Date\.|hostname|node:os|cwd\(/.test(src), 'nothing about the time or the machine goes in');
});

test('every link is https and points where the list allows', () => {
  const urls = readme.match(/\]\(([^)]+)\)/g).map((u) => u.slice(2, -1));
  for (const u of urls) {
    if (u.startsWith('#') || u === 'CONTRIBUTING.md' || u === 'LICENSE') continue;
    assert.ok(u.startsWith('https://github.com/') || u.startsWith('https://seankhenry.com/'), u);
  }
  assert.ok(!/http:\/\//.test(readme));
});

test('the security page says where links may go, with the one exception named', () => {
  const security = fs.readFileSync(path.join(ROOT, 'SECURITY.md'), 'utf8');
  // What the README really holds: entry links to GitHub, and links to the maintainer's site.
  const urls = readme.match(/\]\((https:[^)]+)\)/g).map((u) => u.slice(2, -1));
  const offGitHub = urls.filter((u) => !u.startsWith('https://github.com/'));
  assert.deepStrictEqual(offGitHub, ['https://seankhenry.com/#tools'], 'one link leaves GitHub');
  assert.ok(!/A test fails if a link points anywhere else\./.test(security), 'no claim wider than the check');
  assert.ok(/Every entry links to a project's own GitHub repository/.test(security));
  assert.ok(security.includes('The one link that is not to GitHub is the link to the maintainer\'s site, seankhenry.com, under "Who keeps this list"'));
  // Entry links can only be GitHub repositories: the format allows nothing else.
  for (const s of lists) for (const e of s.entries) assert.ok(e.url.startsWith('https://github.com/'), e.url);
});

test('no long dashes, tabs or trailing spaces in any text file', () => {
  const files = ['README.md', 'CONTRIBUTING.md', 'SECURITY.md', 'package.json',
    '.github/ISSUE_TEMPLATE/suggest_a_tool.md', '.github/ISSUE_TEMPLATE/fix_an_entry.md',
    '.github/ISSUE_TEMPLATE/config.yml', '.github/workflows/test.yml', 'test/list.test.js', 'test/meta.test.js', 'scripts/stats.js', 'scripts/build-json.js', 'scripts/meta.js', 'list.json', 'meta.json'];
  for (const f of files) {
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.ok(!/[\u2013\u2014]/.test(text), `long dash in ${f}`);
    assert.ok(!/\t/.test(text), `tab in ${f}`);
    assert.ok(!/ +$/m.test(text), `trailing space in ${f}`);
  }
});

test('the list carries no scripts, images or tracking', () => {
  assert.ok(!/<script|<img|<iframe|!\[/i.test(readme));
  assert.ok(!/utm_|[?&]ref=/i.test(readme));
});

test('the package has no dependencies and no install scripts', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.strictEqual(pkg.dependencies, undefined);
  assert.strictEqual(pkg.devDependencies, undefined);
  assert.deepStrictEqual(Object.keys(pkg.scripts), ['test']);
});
