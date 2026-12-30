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
- `list.json` matches the list.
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

Do not edit `list.json` by hand. The script reads `README.md`, writes `list.json` and nothing else, and uses no network. It stops if a line in a list section is not a well-formed entry. To see whether the file is current without writing it, run `node scripts/build-json.js --check`. The check fails if `list.json` and the README disagree.

## Update the license check note

The line that starts with "License checks:" in the README says how many entries were checked on which date. When you add an entry, read the LICENSE file in its repository and add it to the note under the date you read it. When you remove one, lower the count. Do not move the older entries to a new date unless you read their LICENSE files again. The check fails if the counts in the note do not add up to the number of entries.

## Starter stacks

The "Starter stacks" section shows example stacks made only of projects already on the list. If you change one, each row links the project name to its section and repeats the license from its entry. A source available project needs "(source available)" after its name. Stacks are examples, not recommendations, so keep the wording neutral.

## If you are connected to the project

That is fine. Say so in the issue or pull request.

## Fixing an entry

Licenses change and projects get archived. If you see one that is out of date, open an issue with the "Fix an entry" form and link to where we can check.

## Security

Please do not report a security problem in a public issue. See [SECURITY.md](SECURITY.md).
