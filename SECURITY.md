# Security

This repository is a list. It holds text, one test file and one workflow. It ships no program that touches your data.

## What is in this repository

- `README.md`: the list.
- `test/list.test.js`: a check on the list's format. It reads files in this folder and nothing else. It never opens a network connection.
- `.github/workflows/test.yml`: runs that check on every change. The one action it uses is pinned to a commit, and the job has read-only permissions.
- `package.json`: no dependencies and no install scripts.

## What the list does and does not promise

- Every link goes to a project's own GitHub repository. A test fails if a link points anywhere else.
- There are no referral links, tracking parameters, images or scripts. A test fails if one is added.
- **A listing is not a security review.** Nobody here has audited the listed projects. Read a project's code, license and security policy before you run it, and before you give it access to customer data.
- A project can change owner, license or behavior after it is listed. If you see that, please open an issue with the "Fix an entry" form.

## Reporting a problem

If a listed project turns out to be malicious, or a link has been taken over, report it privately:

https://github.com/shenrydev/awesome-gtm-engineering/security/advisories/new

Please do not open a public issue for that. You should get a reply within a few days.
