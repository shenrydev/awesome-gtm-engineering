# Contributing

Thanks for helping keep this list useful. Suggestions and fixes are both welcome.

## What belongs here

A project fits when all of these are true:

1. **The source code is public** on GitHub, with a LICENSE file.
2. **It does a go-to-market job.** Sales, marketing, revenue operations, partner operations, or the data work behind them.
3. **It is alive.** Not archived, and it has had a release or a commit in the last year.
4. **You can run it yourself.** A hosted product with a small public client library does not count.

A project that is source available but not open source can go in the "Source available, not open source" section, with its license named.

What does not belong: scraping tools and browser automation built to pull data from sites that do not allow it, tools for sending bulk unsolicited email, and anything with no license.

## How to add a project

Open an issue with the "Suggest a tool" form, or send a pull request with one new line.

The line looks like this:

```
- [Name](https://github.com/owner/repo) - What it does, in one plain sentence. `LICENSE`
```

Rules the check enforces:

- The link goes to the project's GitHub repository, over https, and does not end in `.git` or a slash.
- Every line with a link in a list section is an entry in this format. A star bullet, an indented bullet or a loose link fails the check.
- The description is one sentence, starts with a capital, ends with a full stop, and is 140 characters or fewer.
- The license label is one of `MIT`, `Apache-2.0`, `BSD`, `GPL-3.0`, `AGPL-3.0`. In the source available section it is `Elastic-2.0`, `Sustainable Use License` or `FSL-1.1`.
- Entries are in alphabetical order inside their section.
- A project appears once. Letter case in the link does not make it a different project.
- The "At a glance" counts match the list.
- `list.json` matches the list and `meta.json`.
- Every entry has a record in `meta.json` with one to three jobs, three tags and a real `lastChecked` date written as `2026-12-27`.
- The "Index by job" and "Tags" sections of the README match `meta.json`.
- Every project in a starter stack is on the list, with the same license.
- Every entry that links to the maintainer's own account is named under "Who keeps this list", and nothing else is named there.
- No long dashes, images, tracking parameters or referral links.

Write the description yourself. Say what the tool does, not how good it is. No "best", "powerful" or "blazing fast".

## Run the check

You need Node 20 or newer. There is nothing to install.

```bash
node --test
```

## Update the counts

The README has an "At a glance" table with the number of projects per section and per license. When you add, move or remove an entry, print the new tables and paste them over the old ones, under the "At a glance" heading:

```bash
node scripts/stats.js --markdown
```

Run it without `--markdown` to see the counts as plain text. The script reads `README.md` and nothing else, writes no file and uses no network. The check fails if the table and the list disagree.

## Update list.json

`list.json` holds the same list as data, for anyone who wants to read it with a program. After you change an entry, write it again:

```bash
node scripts/build-json.js
```

Do not edit `list.json` by hand. The script reads `README.md` and `meta.json`, writes `list.json` and nothing else, and uses no network. It stops if a line in a list section is not a well-formed entry. To see whether the file is current without writing it, run `node scripts/build-json.js --check`. The check fails if `list.json` disagrees with the README or with `meta.json`.

## Add the jobs, tags and check date

`meta.json` holds the facts that are entered by hand. It has a list of jobs, then one record per project, under the project's link exactly as it is written in the README:

```json
"https://github.com/owner/repo": {
  "jobs": ["Find duplicate records"],
  "tags": {
    "languages": ["Python"],
    "install": "library",
    "apiKey": "no"
  },
  "lastChecked": "2026-12-27"
}
```

- **`jobs`**: one to three jobs from the list at the top of the file. Use a job that is already there when one fits. If none does, add a new one to the list, in alphabetical order: a few plain words that start with a capital and say what gets done, such as "Send a newsletter". A job is not praise and not a category of software.
- **`languages`**: the one to three languages that hold most of the source files in the repository. Name a second or third only when it has at least a quarter as many files as the first.
- **`install`**: how you run it. One of `self-run server`, `CLI`, `library`, `browser`, `desktop app`, `agent add-on` or `unknown`.
- **`apiKey`**: `yes` when the project's own setup guide asks for an account or a key at an outside service before its main job works, `no` when it does not, or `unknown`. A database, a mail server or a key the project makes for itself does not count.
- **`lastChecked`**: the day you read the LICENSE file in the repository, as year, month and day. Change it only when you read the file again. It can be today or earlier, never a later day.

Take every tag from the project's own repository and documents. If they do not settle it, write `unknown` (for languages, `["unknown"]`). Do not guess: an honest `unknown` is better than a wrong tag.

Then write the two README sections that are made from this file, and `list.json`:

```bash
node scripts/meta.js --write
node scripts/build-json.js
```

Do not edit the "Index by job" or "Tags" sections by hand. Run `node scripts/meta.js` with no flag to see what is wrong without writing anything. The script reads `README.md` and `meta.json`, writes `README.md` only with `--write`, and uses no network.

To list the entries whose license has not been checked in the last 30 days, oldest first:

```bash
node scripts/meta.js --stale 30
```

Any whole number of days from 0 to 99999 works. Add `--today 2027-03-01` to count from a date you give. Without it the count is from today, the date on your machine in your own time zone. This only prints a list. It changes nothing, and a stale entry does not make the check fail.

A `lastChecked` date after today is a mistake, since nobody can have read a file on a day that has not come. `node scripts/meta.js` reports each such entry and ends with exit code 1, and so does `--stale`, which compares with the `--today` date when you give one. `--write` refuses the same way and writes nothing. If you are sure the date is right, look at the clock and the time zone of your machine: a date entered late in the day in one time zone is still tomorrow in a zone to the west of it.

## Update the license check note

The line that starts with "License checks:" in the README says how many entries were checked on which date. When you add an entry, read the LICENSE file in its repository and add it to the note under the date you read it. Put the same date in the entry's `lastChecked` in `meta.json`: the check fails if the note and the dates give different counts for any day. When you remove one, lower the count. Do not move the older entries to a new date unless you read their LICENSE files again. The check fails if the counts in the note do not add up to the number of entries.

## Starter stacks

The "Starter stacks" section shows example stacks made only of projects already on the list. If you change one, each row links the project name to its section and repeats the license from its entry. A source available project needs "(source available)" after its name. Stacks are examples, not recommendations, so keep the wording neutral.

## If you are connected to the project

That is fine. Say so in the issue or pull request.

## Fixing an entry

Licenses change and projects get archived. If you see one that is out of date, open an issue with the "Fix an entry" form and link to where we can check.

## Security

Please do not report a security problem in a public issue. See [SECURITY.md](SECURITY.md).
