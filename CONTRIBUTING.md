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

- The link goes to the project's GitHub repository, over https.
- The description is one sentence, starts with a capital, ends with a full stop, and is 140 characters or fewer.
- The license label is one of `MIT`, `Apache-2.0`, `BSD`, `GPL-3.0`, `AGPL-3.0`. In the source available section it is `Elastic-2.0`, `Sustainable Use License` or `FSL-1.1`.
- Entries are in alphabetical order inside their section.
- A project appears once.
- No long dashes, images, tracking parameters or referral links.

Write the description yourself. Say what the tool does, not how good it is. No "best", "powerful" or "blazing fast".

## Run the check

You need Node 20 or newer. There is nothing to install.

```bash
node --test
```

## If you are connected to the project

That is fine. Say so in the issue or pull request.

## Fixing an entry

Licenses change and projects get archived. If you see one that is out of date, open an issue with the "Fix an entry" form and link to where we can check.

## Security

Please do not report a security problem in a public issue. See [SECURITY.md](SECURITY.md).
