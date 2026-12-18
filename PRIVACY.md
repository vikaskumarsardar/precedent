# Privacy policy — Precedent

_Last updated: 18 December 2026_

Precedent is an Atlassian Forge app. This policy describes what it does with
data. It is short because the app does very little.

## Precedent stores no data

The app has **no data store**. It does not use Forge KVS, Forge SQL, the object
store, or any cache. It holds nothing between requests, and it writes nothing
anywhere.

Each time you open the panel or call one of its tools, the app reads from Jira,
computes an answer, returns it, and forgets it. Nothing persists after the
response.

## What it reads

Under the single scope **`read:jira-work`** (read-only), and only for the issue
you are looking at or the issue key you pass to a tool:

- the issue's fields: key, summary, project, status, components, labels
- the issue's links to other issues, and those issues' summaries
- the **changelog** of those issues — the record of status and resolution
  changes, which is how the app determines whether a fix held
- the list of statuses configured on your site, to recognise which ones mean
  "done"

The app does **not** read comments, attachments, worklogs, user profiles,
email addresses, or anything outside Jira.

## Where the data goes

**Nowhere.** The app makes no external network calls. It has no egress
permissions in its manifest, no remote backend, and no third-party services.
All processing happens inside Atlassian's infrastructure on Forge.

The Forge CLI confirms this on every deploy: the app is eligible for the
**Runs on Atlassian** programme, which requires that data stays within
Atlassian.

## No AI model receives your data

The app calls **no Forge LLM API** and no external model. Its answers are
computed from recorded state transitions, not generated.

When Rovo calls the app's MCP tools, Rovo receives the app's computed result —
issue keys, counts, dates and outcome labels — and handles it under Atlassian's
own terms, not ours.

## Who can see what

The app runs with app permissions and returns data from the Jira site it is
installed on. It adds no new access: it can only surface issues that exist on
that site. The app author has no access to any site the app is installed on and
receives no telemetry, logs, or usage data from it.

## Logging

The app writes no application logs containing issue data. Atlassian's own
platform logging for Forge apps is governed by
[Atlassian's privacy policy](https://www.atlassian.com/legal/privacy-policy).

## Your choices

Uninstalling the app removes its access immediately. Because nothing is stored,
there is nothing to delete and no data retention period to wait out.

## Contact

Questions or concerns: open an issue at
<https://github.com/vikaskumarsardar/precedent/issues>.

## Changes

Any change to this policy will be committed to this file in the public
repository, so its history is visible.
