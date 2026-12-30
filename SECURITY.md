# Security

This repository is a list. It holds text, one data file, one test file, two small scripts and one workflow. It ships no program that touches your data.

## What is in this repository

- `README.md`: the list.
- `test/list.test.js`: a check on the list's format. It reads files in this folder and nothing else. It never opens a network connection.
- `scripts/stats.js`: counts the projects per section and per license. It reads `README.md` and nothing else, writes no file and never opens a network connection. A test fails if that changes.
- `scripts/build-json.js`: writes `list.json` from `README.md`. It reads those two files, writes `list.json` and nothing else, and never opens a network connection. A test fails if that changes.
- `list.json`: the same list as data. It holds names, links, descriptions, licenses, sections and counts, all taken from `README.md`. A test fails if the two disagree.
- `.github/workflows/test.yml`: runs that check on every change. The one action it uses is pinned to a commit, and the job has read-only permissions.
- `package.json`: no dependencies and no install scripts.

## What the list does and does not promise

- Every entry links to a project's own GitHub repository, over https. The one link that is not to GitHub is the link to the maintainer's site, seankhenry.com, under "Who keeps this list". A test fails if a link points anywhere else, or if a line in a list section holds a link that is not a well-formed entry.
- There are no referral links, tracking parameters, images or scripts. A test fails if one is added.
- **A listing is not a security review.** Nobody here has audited the listed projects. Read a project's code, license and security policy before you run it, and before you give it access to customer data.
- The starter stacks in the README are examples of how listed projects fit together. They are not recommendations, and nobody here has tested those projects together.
- A project can change owner, license or behavior after it is listed. If you see that, please open an issue with the "Fix an entry" form.

## Reporting a problem

If a listed project turns out to be malicious, or a link has been taken over, report it privately:

https://github.com/shenrydev/awesome-gtm-engineering/security/advisories/new

Please do not open a public issue for that. You should get a reply within a few days.
