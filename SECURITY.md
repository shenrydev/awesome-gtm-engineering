# Security

This repository is a list. It holds text, two data files, two test files, three small scripts and one workflow. It ships no program that touches your data.

## What is in this repository

- `README.md`: the list.
- `test/list.test.js`: a check on the list's format. It reads files in this folder and nothing else. It never opens a network connection.
- `test/meta.test.js`: a check on `meta.json` and on everything made from it. It reads files in this folder and nothing else. It never opens a network connection.
- `scripts/stats.js`: counts the projects per section and per license. It reads `README.md` and nothing else, writes no file and never opens a network connection. A test fails if that changes.
- `scripts/build-json.js`: writes `list.json` from `README.md` and `meta.json`. It reads those files, writes `list.json` and nothing else, and never opens a network connection. A test fails if that changes.
- `scripts/meta.js`: checks `meta.json` against the list, writes the "Index by job" and "Tags" sections of `README.md` when run with `--write`, and lists entries not checked in a number of days when run with `--stale`. It reads `README.md` and `meta.json`, writes `README.md` and nothing else, and never opens a network connection. It reads the clock in one place, for the local date of the machine: `--stale` counts days from it, and the plain check and `--stale` report an entry dated after it. A test fails if that changes.
- `meta.json`: the facts entered by hand for each project: the jobs it does, its language, how it runs, whether it needs a key from an outside service, and the date its license was last checked. Nobody fetched these with a program: no script here opens a network connection. A test fails if an entry has no record, no job or no real date.
- `list.json`: the same list as data. It holds names, links, descriptions, licenses, sections and counts, all taken from `README.md`, and the jobs, tags and dates from `meta.json`. A test fails if they disagree.
- `.github/workflows/test.yml`: runs that check on every change. The one action it uses is pinned to a commit, and the job has read-only permissions.
- `package.json`: no dependencies and no install scripts.

## What the list does and does not promise

- Every entry links to a project's own GitHub repository, over https. The one link that is not to GitHub is the link to the maintainer's site, seankhenry.com, under "Who keeps this list". A test fails if a link points anywhere else, or if a line in a list section holds a link that is not a well-formed entry.
- There are no referral links, tracking parameters, images or scripts. A test fails if one is added.
- **A listing is not a security review.** Nobody here has audited the listed projects. Read a project's code, license and security policy before you run it, and before you give it access to customer data.
- **A tag is not a promise.** The language, install type and key tags were entered by hand from each project's own repository and documents. A project can change after that. "unknown" means the project's own documents did not settle it.
- The index by job is in alphabetical order. It is not a ranking, and no project paid or asked to be in it.
- The starter stacks in the README are examples of how listed projects fit together. They are not recommendations, and nobody here has tested those projects together.
- A project can change owner, license or behavior after it is listed. If you see that, please open an issue with the "Fix an entry" form.

## Reporting a problem

If a listed project turns out to be malicious, or a link has been taken over, report it privately:

https://github.com/shenrydev/awesome-gtm-engineering/security/advisories/new

Please do not open a public issue for that. You should get a reply within a few days.
