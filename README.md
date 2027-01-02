# Awesome GTM Engineering

A curated list of open source tools for go-to-market engineering: the systems work behind sales, marketing and revenue operations.

Every project here has public source code you can read and run yourself. Each entry shows its license, read from the project's own LICENSE file.

## How to read this list

- **One line per project.** What it does, in plain words, and the license of its main code.
- **Licenses matter.** MIT, Apache-2.0 and BSD let you do almost anything. GPL-3.0 and AGPL-3.0 are open source with conditions: AGPL-3.0 asks you to share your changes if you offer the software to others over a network.
- **Some projects keep paid features in a separate folder under another license.** The label here is the license of the main code. Read the project's LICENSE file before you build on it.
- **Source available is not open source.** Those projects sit in [their own section](#source-available-not-open-source), with the reason.
- **No rankings and no star counts.** Entries are in alphabetical order inside each section.
- **Looking for a tool for one job?** The [index by job](#index-by-job) lists every project under what it does, and the [tags](#tags) table gives each project's language, how it runs and whether it needs a key from an outside service.
- **Not an endorsement.** Being listed means the project fits the list. It is not a review, and no project paid or asked to be here.
- **The maintainer's own tools are on the list.** They are named under [Who keeps this list](#who-keeps-this-list) and follow the same rules as every other entry.

License checks: 65 entries were last checked on December 27, 2026. The 5 entries added on December 29, 2026, the 4 entries added on December 30, 2026, the 1 entry added on December 31, 2026 and the 2 entries added on January 2, 2027 were checked on the day they were added, each from the LICENSE file in its repository.

## Starter stacks

Three example stacks built only from projects on this list. They show how the sections fit together. They are examples, not recommendations or reviews: nobody here has tested these projects together, and a listing is not an endorsement. Each project name links to its section, where you will find the project's own link. Read the license before you build on any of them.

A source available project may appear in a stack only with "(source available)" after its name. A check enforces that, and that every project named here is on the list with the same license.

### Solo founder

One person covering sales and marketing.

| Job | Project | License |
| --- | --- | --- |
| Keep contacts and deals | [Twenty](#crm) | `AGPL-3.0` |
| Let people book a meeting | [Cal.com](#scheduling-forms-and-chat) | `MIT` |
| Send a newsletter | [listmonk](#email-and-marketing-automation) | `AGPL-3.0` |
| See where visitors come from | [Plausible Analytics](#web-and-product-analytics) | `AGPL-3.0` |
| Shorten and count campaign links | [Kutt](#links-and-campaign-tracking) | `MIT` |
| Get a proposal signed | [Documenso](#documents-and-e-signature) | `AGPL-3.0` |

### Small sales team

A few reps sharing one pipeline.

| Job | Project | License |
| --- | --- | --- |
| Run the pipeline | [EspoCRM](#crm) | `AGPL-3.0` |
| Answer chat and email in one inbox | [Chatwoot](#scheduling-forms-and-chat) | `MIT` |
| Find duplicate records in a CRM export | [CRM Dedupe Auditor](#data-quality-and-deduplication) | `MIT` |
| Measure how fast new leads get an answer | [Speed-to-Lead Calculator](#revops-calculators-and-audits) | `MIT` |
| Connect the apps the team uses | [Activepieces](#workflow-automation) | `MIT` |
| Share a deck and see who viewed it | [Papermark](#documents-and-e-signature) | `AGPL-3.0` |
| Give everyone the same dashboard | [Metabase](#dashboards-and-reporting) | `AGPL-3.0` |

### Data-first RevOps

A team that keeps its revenue data in a warehouse.

| Job | Project | License |
| --- | --- | --- |
| Load data from business apps | [dlt](#data-pipelines-and-modeling) | `Apache-2.0` |
| Model it with SQL in version control | [dbt Core](#data-pipelines-and-modeling) | `Apache-2.0` |
| Test the data before it reaches a report | [Great Expectations](#data-quality-and-deduplication) | `Apache-2.0` |
| Match records across systems | [Splink](#data-quality-and-deduplication) | `MIT` |
| Run the jobs on a schedule | [Kestra](#workflow-automation) | `Apache-2.0` |
| Build dashboards on the models | [Lightdash](#dashboards-and-reporting) | `MIT` |
| Read experiment results from the warehouse | [GrowthBook](#experiments-and-feature-flags) | `MIT` |

## At a glance

77 projects in 17 sections: 72 open source, 5 source available.

| Section | Projects |
| --- | ---: |
| CRM | 6 |
| Data quality and deduplication | 7 |
| Email and marketing automation | 5 |
| Web and product analytics | 5 |
| Dashboards and reporting | 6 |
| Data pipelines and modeling | 4 |
| Workflow automation | 4 |
| Scheduling, forms and chat | 4 |
| Links and campaign tracking | 4 |
| Social media | 1 |
| Documents and e-signature | 3 |
| Billing and usage | 2 |
| Experiments and feature flags | 2 |
| Voice agents | 2 |
| RevOps calculators and audits | 13 |
| Agent skills and MCP servers for GTM | 4 |
| Source available, not open source | 5 |

| License | Projects |
| --- | ---: |
| MIT | 38 |
| AGPL-3.0 | 21 |
| Apache-2.0 | 8 |
| BSD | 3 |
| Elastic-2.0 | 2 |
| GPL-3.0 | 2 |
| Sustainable Use License | 2 |
| FSL-1.1 | 1 |

These counts come from `node scripts/stats.js`, which reads this file and nothing else. A check fails if the tables and the list disagree.

The same list is in `list.json` as data: one record per project with its name, link, description, license and section, plus the totals above. Each record also has the jobs the project does, its [tags](#tags) and the date its license was last checked, written as `2026-12-27`. Those three come from `meta.json`, which is kept by hand. `list.json` is made from this file and `meta.json` with `node scripts/build-json.js`, which uses no network. Run that after you change an entry. A check fails if `list.json`, `meta.json` and this file disagree, or if any entry has no job, no tags or no real date.

To see which entries are due for another look, run `node scripts/meta.js --stale 30`. It lists every entry whose license was not checked in the last 30 days, oldest first. Any whole number of days from 0 to 99999 works. Today is the date on your machine, in your own time zone. An entry dated after today is reported as a mistake, by this command, by the plain check `node scripts/meta.js` and by `node scripts/meta.js --write`, which then writes nothing, and all three then end with exit code 1.

## Contents

- [Starter stacks](#starter-stacks)
- [At a glance](#at-a-glance)
- [CRM](#crm)
- [Data quality and deduplication](#data-quality-and-deduplication)
- [Email and marketing automation](#email-and-marketing-automation)
- [Web and product analytics](#web-and-product-analytics)
- [Dashboards and reporting](#dashboards-and-reporting)
- [Data pipelines and modeling](#data-pipelines-and-modeling)
- [Workflow automation](#workflow-automation)
- [Scheduling, forms and chat](#scheduling-forms-and-chat)
- [Links and campaign tracking](#links-and-campaign-tracking)
- [Social media](#social-media)
- [Documents and e-signature](#documents-and-e-signature)
- [Billing and usage](#billing-and-usage)
- [Experiments and feature flags](#experiments-and-feature-flags)
- [Voice agents](#voice-agents)
- [RevOps calculators and audits](#revops-calculators-and-audits)
- [Agent skills and MCP servers for GTM](#agent-skills-and-mcp-servers-for-gtm)
- [Source available, not open source](#source-available-not-open-source)
- [Index by job](#index-by-job)
- [Tags](#tags)
- [Contributing](#contributing)
- [License](#license)

## CRM

Systems of record for accounts, contacts and deals.

- [Atomic CRM](https://github.com/marmelab/atomic-crm) - A small CRM kit for developers who want to build their own on top of it. `MIT`
- [EspoCRM](https://github.com/espocrm/espocrm) - A self-hosted CRM with leads, opportunities, email and workflow rules. `AGPL-3.0`
- [Frappe CRM](https://github.com/frappe/crm) - A sales CRM with a pipeline view, built on the Frappe framework. `AGPL-3.0`
- [Krayin](https://github.com/krayin/laravel-crm) - A CRM for small teams, built on Laravel. `MIT`
- [SuiteCRM](https://github.com/salesagility/SuiteCRM) - A long-running, full-featured CRM for sales, marketing and service. `AGPL-3.0`
- [Twenty](https://github.com/twentyhq/twenty) - A modern CRM with custom objects and an API. `AGPL-3.0`

## Data quality and deduplication

Find duplicates, clean records and test data before it reaches a report.

- [CRM Dedupe Auditor](https://github.com/shenrydev/crm-dedupe-auditor) - Finds duplicate records in a CRM export in the browser and says why each group matched. `MIT`
- [dedupe](https://github.com/dedupeio/dedupe) - A Python library that learns to match records from examples you label. `MIT`
- [Dedupe CLI](https://github.com/shenrydev/Dedupe-CLI) - Finds duplicate accounts, contacts and leads in a CSV or .xlsx file from the terminal. `MIT`
- [Great Expectations](https://github.com/great-expectations/great_expectations) - Write tests for your data and get a report when a rule breaks. `Apache-2.0`
- [OpenRefine](https://github.com/OpenRefine/OpenRefine) - A desktop tool for cleaning messy tables and grouping near-identical values. `BSD`
- [Splink](https://github.com/moj-analytical-services/splink) - Probabilistic record linkage that scales to millions of rows. `MIT`
- [Zingg](https://github.com/zinggAI/zingg) - Entity resolution for large tables, built to run on Spark. `AGPL-3.0`

## Email and marketing automation

Send campaigns, run journeys and manage lists on your own servers.

- [Dittofeed](https://github.com/dittofeed/dittofeed) - Customer messaging journeys across email and other channels. `MIT`
- [Keila](https://github.com/pentacent/keila) - A newsletter tool with signup forms and campaign statistics. `AGPL-3.0`
- [listmonk](https://github.com/knadh/listmonk) - A fast newsletter and mailing list manager that ships as a single program. `AGPL-3.0`
- [Mautic](https://github.com/mautic/mautic) - Marketing automation with campaigns, forms, landing pages and lead scoring. `GPL-3.0`
- [Plunk](https://github.com/useplunk/plunk) - Transactional and marketing email in one tool. `AGPL-3.0`

## Web and product analytics

See where visitors come from and what they do.

- [Matomo](https://github.com/matomo-org/matomo) - Web analytics you host yourself, with goals and campaign reports. `GPL-3.0`
- [OpenPanel](https://github.com/openpanel-dev/openpanel) - Web and product analytics with events and funnels. `AGPL-3.0`
- [Plausible Analytics](https://github.com/plausible/analytics) - Lightweight web analytics that works without cookies. `AGPL-3.0`
- [PostHog](https://github.com/PostHog/posthog) - Product analytics, session replay and surveys in one platform. `MIT`
- [Umami](https://github.com/umami-software/umami) - Simple, privacy-focused web analytics. `MIT`

## Dashboards and reporting

Turn tables into charts the whole team can read.

- [Apache Superset](https://github.com/apache/superset) - Dashboards and data exploration for large teams. `Apache-2.0`
- [Cube](https://github.com/cube-js/cube) - A layer that defines metrics once and serves them to every dashboard. `Apache-2.0`
- [Evidence](https://github.com/evidence-dev/evidence) - Reports written as SQL and Markdown, published as a website. `MIT`
- [Lightdash](https://github.com/lightdash/lightdash) - Dashboards built on top of a dbt project. `MIT`
- [Metabase](https://github.com/metabase/metabase) - Dashboards and questions that people can build without writing SQL. `AGPL-3.0`
- [Redash](https://github.com/getredash/redash) - Write a query, chart it and share the dashboard. `BSD`

## Data pipelines and modeling

Move data between systems and shape it into tables you can trust.

- [dbt Core](https://github.com/dbt-labs/dbt-core) - Build and test data models with SQL kept in version control. `Apache-2.0`
- [dlt](https://github.com/dlt-hub/dlt) - A Python library for loading data from APIs into a warehouse. `Apache-2.0`
- [Jitsu](https://github.com/jitsucom/jitsu) - Collects events from your site and app and sends them to your warehouse. `MIT`
- [Meltano](https://github.com/meltano/meltano) - Run extract and load pipelines from the command line. `MIT`

## Workflow automation

Connect systems and run jobs on a trigger or a schedule.

- [Activepieces](https://github.com/activepieces/activepieces) - A visual builder for automations across business apps. `MIT`
- [Huginn](https://github.com/huginn/huginn) - Agents that watch for events and act on them, on your own server. `MIT`
- [Kestra](https://github.com/kestra-io/kestra) - Scheduled and event-driven workflows defined in YAML. `Apache-2.0`
- [Windmill](https://github.com/windmill-labs/windmill) - Turn scripts into workflows, schedules and internal tools. `AGPL-3.0`

## Scheduling, forms and chat

The first touch: booking a meeting, filling in a form, starting a conversation.

- [Cal.com](https://github.com/calcom/cal.com) - Meeting scheduling with booking pages and round-robin routing. `MIT`
- [Chatwoot](https://github.com/chatwoot/chatwoot) - A shared inbox for live chat, email and social messages. `MIT`
- [Formbricks](https://github.com/formbricks/formbricks) - Surveys and feedback forms for websites, apps and email. `AGPL-3.0`
- [HeyForm](https://github.com/heyform/heyform) - A builder for conversational forms. `AGPL-3.0`

## Links and campaign tracking

Short links and click counts for campaigns.

- [Dub](https://github.com/dubinc/dub) - Short links with click analytics and conversion tracking. `AGPL-3.0`
- [Kutt](https://github.com/thedevs-network/kutt) - A link shortener with custom domains and statistics. `MIT`
- [Shlink](https://github.com/shlinkio/shlink) - A self-hosted link shortener with an API and a command line. `MIT`
- [YOURLS](https://github.com/YOURLS/YOURLS) - A long-running link shortener you host yourself. `MIT`

## Social media

Plan and publish posts.

- [Postiz](https://github.com/gitroomhq/postiz-app) - Schedule posts across social networks from one place. `AGPL-3.0`

## Documents and e-signature

Send a proposal, see who opened it and get it signed.

- [Documenso](https://github.com/documenso/documenso) - Document signing you can host yourself. `AGPL-3.0`
- [DocuSeal](https://github.com/docusealco/docuseal) - Build fillable forms from PDFs and collect signatures. `AGPL-3.0`
- [Papermark](https://github.com/mfts/papermark) - Share documents by link and see who viewed each page. `AGPL-3.0`

## Billing and usage

Meter usage and bill for it.

- [Kill Bill](https://github.com/killbill/killbill) - Subscription billing and payments for complex plans. `Apache-2.0`
- [Lago](https://github.com/getlago/lago) - Usage-based billing and metering. `AGPL-3.0`

## Experiments and feature flags

Test a change on part of your traffic before everyone gets it.

- [GrowthBook](https://github.com/growthbook/growthbook) - A/B testing and feature flags that read results from your own warehouse. `MIT`
- [Unleash](https://github.com/Unleash/unleash) - Feature flags with gradual rollouts. `AGPL-3.0`

## Voice agents

Frameworks for building an agent that can answer or place a call.

- [LiveKit Agents](https://github.com/livekit/agents) - A framework for building realtime voice agents. `Apache-2.0`
- [Pipecat](https://github.com/pipecat-ai/pipecat) - A Python framework for voice and multimodal conversational agents. `BSD`

## RevOps calculators and audits

Small tools that answer one revenue question from a file, a few numbers or text you paste.

- [Account Research Brief](https://github.com/shenrydev/account-research-brief) - Turns pasted notes about one account into a one-page brief with six fixed sections and every signal quoted from your text. `MIT`
- [CAC Payback and LTV Calculator](https://github.com/shenrydev/cac-payback-ltv-calculator) - Works out customer acquisition cost, payback period and lifetime value, and shows which definition each one uses. `MIT`
- [Call Transcript to CRM Notes](https://github.com/shenrydev/call-transcript-to-crm-notes) - Turns a pasted sales call transcript into CRM-ready notes, with every next step quoted with who said it and when. `MIT`
- [Discount Impact Calculator](https://github.com/shenrydev/discount-impact-calculator) - Shows what a discount does to margin per deal and how many more deals it takes to make the same total margin, with a discount ladder. `MIT`
- [GTM Systems Scorecard](https://github.com/shenrydev/GTM-Systems-Scorecard) - Grades your go-to-market systems from your own answers and ranks the gaps to fix first, in the browser. `MIT`
- [ICP Account Scorer](https://github.com/shenrydev/ICP-account-scorer) - Scores every account in a CSV from 0 to 100 against your ideal customer profile, with a tier and the reasons. `MIT`
- [Outbound Math Calculator](https://github.com/shenrydev/outbound-math-calculator) - Works back from a meetings, pipeline or revenue target to the contacts, accounts and touches it takes, checked against the team's time. `MIT`
- [Pipeline Coverage Calculator](https://github.com/shenrydev/pipeline-coverage-calculator) - Shows whether open pipeline covers the target, how much more is needed and the last day to create it. `MIT`
- [Rev Share and Payout Calculator](https://github.com/shenrydev/rev-share-payout-calculator) - Works out partner payouts, tiers, holds and statements from one CSV, in the browser. `MIT`
- [Reverse Funnel Calculator](https://github.com/shenrydev/reverse-funnel-calculator) - Works back from a revenue target to the deals, meetings and leads needed and the dates they must exist. `MIT`
- [Sales Capacity Planner](https://github.com/shenrydev/sales-capacity-planner) - Shows how many reps you need, hired by when, to hit a bookings target, with capacity month by month. `MIT`
- [Sales Commission Calculator](https://github.com/shenrydev/sales-commission-calculator) - Works out what each rep is paid on a set of closed deals under a tiered plan, with the working shown line by line. `MIT`
- [Speed-to-Lead Calculator](https://github.com/shenrydev/speed-to-lead-calculator) - Measures how fast a team answers new leads and what the delay costs, in the browser. `MIT`

## Agent skills and MCP servers for GTM

Give a coding agent or an assistant real GTM jobs to do on your own files.

- [Agent Guardrail Starter](https://github.com/shenrydev/agent-guardrail-starter) - Puts a plan, limits, approval, a receipt and an undo between an agent and changes to CRM records. `MIT`
- [GTM Agent Skills](https://github.com/shenrydev/gtm-agent-skills) - Skills that teach a coding agent pipeline hygiene, lead routing audits and other RevOps jobs. `MIT`
- [GTM MCP Server](https://github.com/shenrydev/GTMMCPserver) - A read-only local server with tools for auditing CRM exports. `MIT`
- [RevOps Plugin for Claude Code](https://github.com/shenrydev/RevOpspluginforClaudeCode) - Skills, an analyst agent and a local server in one install. `MIT`

## Source available, not open source

You can read and self-host the code of these projects, but their licenses limit what you may do with it, most often selling it as a hosted service. They are widely used in GTM work, so they are listed here with the license named.

- [Airbyte](https://github.com/airbytehq/airbyte) - Connectors that copy data from business apps into a warehouse. `Elastic-2.0`
- [n8n](https://github.com/n8n-io/n8n) - A visual workflow builder with a large library of app connections. `Sustainable Use License`
- [NocoDB](https://github.com/nocodb/nocodb) - A spreadsheet-style interface on top of a database. `Sustainable Use License`
- [RudderStack](https://github.com/rudderlabs/rudder-server) - Collects customer events and routes them to your warehouse and tools. `Elastic-2.0`
- [Typebot](https://github.com/baptisteArno/typebot.io) - A builder for chat-style forms and lead capture bots. `FSL-1.1`

## Index by job

Every project on the list under the job it does: 49 jobs for 77 projects. A project that does more than one job is in more than one row. Jobs and projects are in alphabetical order, so the order is not a ranking. Each name links to the project's section.

| Job | Projects |
| --- | --- |
| Answer chat and email in one inbox | [Chatwoot](#scheduling-forms-and-chat) |
| Audit a CRM export | [GTM Agent Skills](#agent-skills-and-mcp-servers-for-gtm), [GTM MCP Server](#agent-skills-and-mcp-servers-for-gtm), [RevOps Plugin for Claude Code](#agent-skills-and-mcp-servers-for-gtm) |
| Bill for usage | [Lago](#billing-and-usage) |
| Bill subscriptions | [Kill Bill](#billing-and-usage) |
| Build a custom CRM | [Atomic CRM](#crm) |
| Build a voice agent | [LiveKit Agents](#voice-agents), [Pipecat](#voice-agents) |
| Build dashboards | [Apache Superset](#dashboards-and-reporting), [Lightdash](#dashboards-and-reporting), [Metabase](#dashboards-and-reporting), [Redash](#dashboards-and-reporting) |
| Build internal tools | [Windmill](#workflow-automation) |
| Capture leads with a chat bot | [Typebot](#source-available-not-open-source) (source available) |
| Check pipeline against a target | [Pipeline Coverage Calculator](#revops-calculators-and-audits) |
| Clean messy tables | [OpenRefine](#data-quality-and-deduplication) |
| Collect survey and form answers | [Formbricks](#scheduling-forms-and-chat), [HeyForm](#scheduling-forms-and-chat), [PostHog](#web-and-product-analytics), [Typebot](#source-available-not-open-source) (source available) |
| Connect business apps | [Activepieces](#workflow-automation), [n8n](#source-available-not-open-source) (source available) |
| Define metrics in one place | [Cube](#dashboards-and-reporting) |
| Find duplicate records | [CRM Dedupe Auditor](#data-quality-and-deduplication), [dedupe](#data-quality-and-deduplication), [Dedupe CLI](#data-quality-and-deduplication), [Splink](#data-quality-and-deduplication), [Zingg](#data-quality-and-deduplication) |
| Get a document signed | [Documenso](#documents-and-e-signature), [DocuSeal](#documents-and-e-signature) |
| Give an agent RevOps jobs to do | [GTM Agent Skills](#agent-skills-and-mcp-servers-for-gtm), [GTM MCP Server](#agent-skills-and-mcp-servers-for-gtm), [RevOps Plugin for Claude Code](#agent-skills-and-mcp-servers-for-gtm) |
| Grade go-to-market systems | [GTM Systems Scorecard](#revops-calculators-and-audits) |
| Keep contacts and deals | [Atomic CRM](#crm), [EspoCRM](#crm), [Frappe CRM](#crm), [Krayin](#crm), [SuiteCRM](#crm), [Twenty](#crm) |
| Let people book a meeting | [Cal.com](#scheduling-forms-and-chat) |
| Load data from business apps into a warehouse | [Airbyte](#source-available-not-open-source) (source available), [dlt](#data-pipelines-and-modeling), [Meltano](#data-pipelines-and-modeling) |
| Match records across systems | [dedupe](#data-quality-and-deduplication), [Splink](#data-quality-and-deduplication), [Zingg](#data-quality-and-deduplication) |
| Measure how fast leads get an answer | [Speed-to-Lead Calculator](#revops-calculators-and-audits) |
| Model data with SQL | [dbt Core](#data-pipelines-and-modeling) |
| Plan sales hiring against a target | [Sales Capacity Planner](#revops-calculators-and-audits) |
| Plan the leads and deals a target needs | [Outbound Math Calculator](#revops-calculators-and-audits), [Reverse Funnel Calculator](#revops-calculators-and-audits) |
| Publish reports as a website | [Evidence](#dashboards-and-reporting) |
| Put limits on an agent that changes records | [Agent Guardrail Starter](#agent-skills-and-mcp-servers-for-gtm) |
| Run automated message journeys | [Dittofeed](#email-and-marketing-automation), [Mautic](#email-and-marketing-automation) |
| Run jobs on a schedule or a trigger | [Huginn](#workflow-automation), [Kestra](#workflow-automation), [Windmill](#workflow-automation) |
| Schedule social media posts | [Postiz](#social-media) |
| Score leads and accounts | [ICP Account Scorer](#revops-calculators-and-audits), [Mautic](#email-and-marketing-automation) |
| See where website visitors come from | [Matomo](#web-and-product-analytics), [OpenPanel](#web-and-product-analytics), [Plausible Analytics](#web-and-product-analytics), [Umami](#web-and-product-analytics) |
| Send a newsletter | [Keila](#email-and-marketing-automation), [listmonk](#email-and-marketing-automation), [Plunk](#email-and-marketing-automation) |
| Send product events to a warehouse | [Jitsu](#data-pipelines-and-modeling), [RudderStack](#source-available-not-open-source) (source available) |
| Send transactional email | [Plunk](#email-and-marketing-automation) |
| Share a document and see who viewed it | [Papermark](#documents-and-e-signature) |
| Shorten and count campaign links | [Dub](#links-and-campaign-tracking), [Kutt](#links-and-campaign-tracking), [Shlink](#links-and-campaign-tracking), [YOURLS](#links-and-campaign-tracking) |
| Test a change on part of the traffic | [GrowthBook](#experiments-and-feature-flags) |
| Test data before it reaches a report | [Great Expectations](#data-quality-and-deduplication) |
| Track what users do in a product | [OpenPanel](#web-and-product-analytics), [PostHog](#web-and-product-analytics) |
| Turn a call transcript into CRM notes | [Call Transcript to CRM Notes](#revops-calculators-and-audits) |
| Turn features on for some users | [GrowthBook](#experiments-and-feature-flags), [Unleash](#experiments-and-feature-flags) |
| Use a database like a spreadsheet | [NocoDB](#source-available-not-open-source) (source available) |
| Work out acquisition cost and payback | [CAC Payback and LTV Calculator](#revops-calculators-and-audits) |
| Work out partner payouts | [Rev Share and Payout Calculator](#revops-calculators-and-audits) |
| Work out sales commission | [Sales Commission Calculator](#revops-calculators-and-audits) |
| Work out what a discount costs | [Discount Impact Calculator](#revops-calculators-and-audits) |
| Write an account brief from notes | [Account Research Brief](#revops-calculators-and-audits) |

This table is made from `meta.json` with `node scripts/meta.js --write`. A check fails if an entry has no job or if this table is out of date.

## Tags

Three facts about each project, in alphabetical order.

- **Language**: the languages that hold most of the source files in the repository, from a count of file types. A second or third language is named when it has at least a quarter as many files as the first.
- **Runs as**: how you run it. One of self-run server, CLI, library, browser, desktop app or agent add-on (skills, a plugin or an MCP server you add to an agent).
- **Outside API key**: "yes" when the project's own setup guide asks for an account or a key at an outside service before its main job works, "no" when it does not. A database, a mail server or a key the project makes for itself does not count.

The tags are entered by hand from each project's own repository and documents. A tag reads "unknown" where those did not settle it. A tag is a fact to check, not a review, and it can go out of date: if one is wrong, open an issue with the "Fix an entry" form.

| Project | Language | Runs as | Outside API key |
| --- | --- | --- | --- |
| [Account Research Brief](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Activepieces](#workflow-automation) | TypeScript | self-run server | no |
| [Agent Guardrail Starter](#agent-skills-and-mcp-servers-for-gtm) | JavaScript | CLI | no |
| [Airbyte](#source-available-not-open-source) (source available) | Python, Kotlin | self-run server | no |
| [Apache Superset](#dashboards-and-reporting) | TypeScript, Python | self-run server | no |
| [Atomic CRM](#crm) | TypeScript | self-run server | no |
| [CAC Payback and LTV Calculator](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Cal.com](#scheduling-forms-and-chat) | TypeScript | self-run server | no |
| [Call Transcript to CRM Notes](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Chatwoot](#scheduling-forms-and-chat) | Ruby, Vue, JavaScript | self-run server | no |
| [CRM Dedupe Auditor](#data-quality-and-deduplication) | JavaScript | browser | no |
| [Cube](#dashboards-and-reporting) | Rust, TypeScript | self-run server | no |
| [dbt Core](#data-pipelines-and-modeling) | Rust, TypeScript | CLI | no |
| [dedupe](#data-quality-and-deduplication) | Python | library | no |
| [Dedupe CLI](#data-quality-and-deduplication) | JavaScript | CLI | no |
| [Discount Impact Calculator](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Dittofeed](#email-and-marketing-automation) | TypeScript | self-run server | unknown |
| [dlt](#data-pipelines-and-modeling) | Python | library | no |
| [Documenso](#documents-and-e-signature) | TypeScript | self-run server | no |
| [DocuSeal](#documents-and-e-signature) | Ruby | self-run server | no |
| [Dub](#links-and-campaign-tracking) | TypeScript | self-run server | yes |
| [EspoCRM](#crm) | PHP, JavaScript | self-run server | no |
| [Evidence](#dashboards-and-reporting) | TypeScript, Svelte | CLI | no |
| [Formbricks](#scheduling-forms-and-chat) | TypeScript | self-run server | no |
| [Frappe CRM](#crm) | JavaScript, Python, Vue | self-run server | no |
| [Great Expectations](#data-quality-and-deduplication) | Python | library | no |
| [GrowthBook](#experiments-and-feature-flags) | TypeScript | self-run server | no |
| [GTM Agent Skills](#agent-skills-and-mcp-servers-for-gtm) | JavaScript | agent add-on | no |
| [GTM MCP Server](#agent-skills-and-mcp-servers-for-gtm) | JavaScript | agent add-on | no |
| [GTM Systems Scorecard](#revops-calculators-and-audits) | JavaScript | browser | no |
| [HeyForm](#scheduling-forms-and-chat) | TypeScript | self-run server | no |
| [Huginn](#workflow-automation) | Ruby | self-run server | no |
| [ICP Account Scorer](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Jitsu](#data-pipelines-and-modeling) | TypeScript, Go | self-run server | no |
| [Keila](#email-and-marketing-automation) | Elixir | self-run server | no |
| [Kestra](#workflow-automation) | Java, TypeScript | self-run server | no |
| [Kill Bill](#billing-and-usage) | Java | self-run server | no |
| [Krayin](#crm) | PHP | self-run server | no |
| [Kutt](#links-and-campaign-tracking) | JavaScript | self-run server | no |
| [Lago](#billing-and-usage) | unknown | self-run server | no |
| [Lightdash](#dashboards-and-reporting) | TypeScript | self-run server | no |
| [listmonk](#email-and-marketing-automation) | Go, TypeScript, JavaScript | self-run server | no |
| [LiveKit Agents](#voice-agents) | Python | library | unknown |
| [Matomo](#web-and-product-analytics) | PHP | self-run server | no |
| [Mautic](#email-and-marketing-automation) | PHP | self-run server | no |
| [Meltano](#data-pipelines-and-modeling) | Python, JavaScript | CLI | no |
| [Metabase](#dashboards-and-reporting) | TypeScript, Clojure | self-run server | no |
| [n8n](#source-available-not-open-source) (source available) | TypeScript | self-run server | no |
| [NocoDB](#source-available-not-open-source) (source available) | TypeScript, Vue | self-run server | no |
| [OpenPanel](#web-and-product-analytics) | TypeScript | self-run server | unknown |
| [OpenRefine](#data-quality-and-deduplication) | Java | desktop app | no |
| [Outbound Math Calculator](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Papermark](#documents-and-e-signature) | TypeScript | self-run server | yes |
| [Pipecat](#voice-agents) | Python | library | unknown |
| [Pipeline Coverage Calculator](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Plausible Analytics](#web-and-product-analytics) | Elixir | self-run server | no |
| [Plunk](#email-and-marketing-automation) | TypeScript | self-run server | yes |
| [PostHog](#web-and-product-analytics) | Python, TypeScript | self-run server | no |
| [Postiz](#social-media) | TypeScript | self-run server | yes |
| [Redash](#dashboards-and-reporting) | JavaScript, TypeScript, Python | self-run server | no |
| [Rev Share and Payout Calculator](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Reverse Funnel Calculator](#revops-calculators-and-audits) | JavaScript | browser | no |
| [RevOps Plugin for Claude Code](#agent-skills-and-mcp-servers-for-gtm) | JavaScript | agent add-on | no |
| [RudderStack](#source-available-not-open-source) (source available) | Go | self-run server | no |
| [Sales Capacity Planner](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Sales Commission Calculator](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Shlink](#links-and-campaign-tracking) | PHP | self-run server | no |
| [Speed-to-Lead Calculator](#revops-calculators-and-audits) | JavaScript | browser | no |
| [Splink](#data-quality-and-deduplication) | Python | library | no |
| [SuiteCRM](#crm) | PHP | self-run server | no |
| [Twenty](#crm) | TypeScript | self-run server | no |
| [Typebot](#source-available-not-open-source) (source available) | TypeScript | self-run server | no |
| [Umami](#web-and-product-analytics) | TypeScript | self-run server | no |
| [Unleash](#experiments-and-feature-flags) | TypeScript | self-run server | no |
| [Windmill](#workflow-automation) | Svelte, TypeScript, Rust | self-run server | no |
| [YOURLS](#links-and-campaign-tracking) | PHP | self-run server | no |
| [Zingg](#data-quality-and-deduplication) | Java | CLI | no |

This table is made from `meta.json` with `node scripts/meta.js --write`. A check fails if it is out of date.

## Contributing

Know a project that belongs here, or see an entry that is out of date? See [CONTRIBUTING.md](CONTRIBUTING.md). A check runs on every change to keep the format, the order and the links consistent.

## Who keeps this list

Sean Henry maintains it. These entries above are the maintainer's own tools, all `MIT`, and each links to a repository under github.com/shenrydev:

- Account Research Brief
- Agent Guardrail Starter
- CAC Payback and LTV Calculator
- Call Transcript to CRM Notes
- CRM Dedupe Auditor
- Dedupe CLI
- Discount Impact Calculator
- GTM Agent Skills
- GTM MCP Server
- GTM Systems Scorecard
- ICP Account Scorer
- Outbound Math Calculator
- Pipeline Coverage Calculator
- Rev Share and Payout Calculator
- Reverse Funnel Calculator
- RevOps Plugin for Claude Code
- Sales Capacity Planner
- Sales Commission Calculator
- Speed-to-Lead Calculator

They are held to the same rules as every other entry. A check fails if any of them is on the list and not named here. More about each at [seankhenry.com](https://seankhenry.com/#tools).

## License

MIT. See [LICENSE](LICENSE). The projects listed keep their own licenses.
