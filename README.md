# Precedent

**Not "what looks like this" — "what actually fixed this, and did it stay fixed?"**

A Forge app for Jira that, for any issue, finds prior issues that are precedent
for it and reports **what happened to each one**: how many times it was
resolved, how many times it was reopened, and whether the fix held.

Every answer carries its evidence tier, and the two are never blended.

---

> **Judges — [watch the 100-second demo](https://youtu.be/lECPFybsKjc).** Every shot of the product
> in it is a real, unedited screen recording, labelled as such on screen.
>
> **[JUDGES.md](JUDGES.md)** has 1-, 5- and 15-minute paths. In one
> minute: **[install it](https://developer.atlassian.com/console/install/f8e3bff4-b8a3-4928-a461-eeee9a2e9309?signature=AYABeFi905tPk9JlmtJlBvYlz7UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBmQZeqYOkuO%2FtKc8DFc8%2BVAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDIKZOxZh8OVHsF0x7QIBEIA7lDGnWkwN6fjkpcQWKR3fkLaScEkacUXFUCGYVD3vKdSv3yyAzMUZmDdyVHSH%2FTTGbfKWYxY5QGLvZScAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHN4mTsr2XE65xSf5l0CNCVAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMh2ShN1rT2piTInA2AgEQgDuDE4C4j%2FA8XtLrNiIeAtXQLgr33r36LylYozsq1lY%2BwzsPZKJGNgf5fxJeERirDquAozivaCqXwDhEJQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAStEQ%2F815onCW%2BKmiMBChCAAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwUFg9b5fgrqtvuLUACARCAO1fDoI8LIwSMr4SnkTDOQjM%2FQj0a4i%2BTUXSAMvqqAlXAig7PWJw%2B5cRjyknc8lBbJ0KCCQ3%2BgjXNl88VAgAAAAAMAAAQAAAAAAAAAAAAAAAAAGnhVFhqcIEuEDeoRmzMyG3%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIlmZmacZwl1hde53aDzMMhUQwHE6uK8ZGa0578R%2FXwBixd7tCzPJKa5WTV%2FR5M00usnfOx12LxOSfpSxxEs8%2Bv6S4%3D&product=jira)**, open **MOBL-8**, and
> read the Precedent panel — it names a prior issue whose fix did not hold, and
> the dates it read that from. In five: four issues that disagree with each
> other, including one that refuses to guess. In fifteen: the fact ledger,
> including the query that returned 5,085 and was wrong.

## Why this is not a Rovo feature

Rovo already ships semantic "find similar work items", and it is good at it.
Semantic search embeds *meaning*, so it will match "connection pool exhausted"
to "DB handles ran out" with no shared words. This app does not compete with
that, and deliberately exposes **no** "find similar issues" tool.

The reason is a hard limit, not a quality gap. Semantic retrieval is a function
of **what documents say**. The fact that matters here —

> this ticket was resolved, and then it was reopened

— **is in no document.** It is not in the summary, the description, or the
comments. It exists only as a sequence of state transitions in the changelog,
and it has to be *computed*.

So:

| | question | method |
|---|---|---|
| **Rovo** | which issues are *about* the same thing? | retrieval over content |
| **Precedent** | what *happened* to those issues afterwards? | computation over history |

Precedent is the tool Rovo is missing. It is exposed through `rovo:mcp` so Rovo
can call it, and Rovo keeps doing the retrieval it already does well.

## The two evidence tiers

**measured** — someone recorded it.
- A human linked the issues with a causal link type
  (`Problem/Incident`, `Causes`, `Post-Incident Reviews`, `Escalate`, `Duplicate`), or
- the issue demonstrably went Done and then back to not-Done, proven in the changelog.

**inferred** — it merely resembles the issue.
- A weak link (`Relates`, `is deployed by`), or shared project / component / label.

A weak-link or resemblance candidate is **promoted to measured** the moment the
changelog proves its fix failed. That promotion is the whole thesis in one step:
retrieval found the issue, computation established something retrieval never
could.

And when nothing qualifies, the app says **"No precedent found"** rather than
padding the list with things that merely look similar.

## How it uses Forge

| Module | Purpose |
|---|---|
| `jira:issuePanel` | The panel on a Jira issue. Measured and inferred render as separate sections so they cannot be read as one list. |
| `rovo:mcp` | MCP server **"Precedent"**, exposing the two tools below to Rovo and to MCP-compatible clients. |
| `action` × 2 | `find_precedent` and `did_fix_hold`, the tool implementations. |

**Scope: `read:jira-work`** — one classic scope, read-only.

We tried least-privilege granular scopes first
(`read:issue:jira`, `read:issue.changelog:jira`, `read:project:jira`, `read:status:jira`)
and `forge lint` rejects them for the JQL-search and changelog endpoints. The
classic scope is what the platform requires for these calls, not a convenience
choice.

**No Forge LLM APIs are called.** Nothing in this app is billed for inference,
and no API key is needed. The answers come from a graph of state transitions,
not from a model.

**Runs on Atlassian.** No external egress, no remote backend — all data stays
inside Atlassian. The Forge CLI confirms this on every deploy:

```
ℹ The version of your app [2.9.0] that was just deployed to [development]
  is eligible for the Runs on Atlassian program.
```

## Tools exposed to Rovo

### `find_precedent(issueKey)`
Prior issues that are precedent for this one, split into `measured` and
`inferred`, each with `whyThisCounts`, `timesResolved`, `timesReopened` and
`fixHeld`. The response includes explicit guidance telling the agent not to
present inferred results as fact.

### `did_fix_hold(issueKey)`
The narrow question for one issue, with a timeline of resolve/reopen events and
`confidence: "measured - read from the issue changelog, not inferred"`.

## Setup (for a judge)

**Fastest path — [install it on your own Atlassian site](https://developer.atlassian.com/console/install/f8e3bff4-b8a3-4928-a461-eeee9a2e9309?signature=AYABeFi905tPk9JlmtJlBvYlz7UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBmQZeqYOkuO%2FtKc8DFc8%2BVAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDIKZOxZh8OVHsF0x7QIBEIA7lDGnWkwN6fjkpcQWKR3fkLaScEkacUXFUCGYVD3vKdSv3yyAzMUZmDdyVHSH%2FTTGbfKWYxY5QGLvZScAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHN4mTsr2XE65xSf5l0CNCVAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMh2ShN1rT2piTInA2AgEQgDuDE4C4j%2FA8XtLrNiIeAtXQLgr33r36LylYozsq1lY%2BwzsPZKJGNgf5fxJeERirDquAozivaCqXwDhEJQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAStEQ%2F815onCW%2BKmiMBChCAAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwUFg9b5fgrqtvuLUACARCAO1fDoI8LIwSMr4SnkTDOQjM%2FQj0a4i%2BTUXSAMvqqAlXAig7PWJw%2B5cRjyknc8lBbJ0KCCQ3%2BgjXNl88VAgAAAAAMAAAQAAAAAAAAAAAAAAAAAGnhVFhqcIEuEDeoRmzMyG3%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIlmZmacZwl1hde53aDzMMhUQwHE6uK8ZGa0578R%2FXwBixd7tCzPJKa5WTV%2FR5M00usnfOx12LxOSfpSxxEs8%2Bv6S4%3D&product=jira)**
(no build step; you need to be a site admin). Pick **Jira** when prompted.

**To run it from source instead**, note that the app ID in `manifest.yml`
belongs to our Developer Space, so you cannot deploy it directly. Register the
clone under your own account first:

```bash
npm install -g @forge/cli     # requires Node ^22.23.4 || ^24.22.1 || >=26.12.1
forge login
git clone https://github.com/vikaskumarsardar/precedent.git
cd precedent/precedent-app
npm install
forge register                # re-registers this code under YOUR account,
                              # rewriting app.id in manifest.yml
forge deploy
forge install --site <your-site>.atlassian.net --product jira
```

Then open any Jira issue and look at the **Precedent** panel.

On a site with Atlassian's seeded demo data, these issues show the interesting
cases:

| Issue | What you should see |
|---|---|
| **MC-8** | 2 measured. `MOBL-12` via `is blocked by` **+ reopened** → *fix did not hold* |
| **MOBL-8** | `MOBL-36`, found by resemblance then **promoted** because its fix failed |
| **SECOPS-157** | `SECOPS-151` via `is caused by` → *fix held* |
| **ENGS-1** | *"No measured precedent — only resemblance"* — the honest negative |

## Verified claims

Every number below was measured against a live Atlassian demo site
(48,234 issues, 25 projects) on 2026-12-17, not estimated.

| Claim | Evidence |
|---|---|
| Reopens are real but rare | `status CHANGED FROM "Done"` → **11** issues |
| Explicit links are plentiful | **892** issues carry links; **164** use `Problem/Incident` |
| A reopen is genuinely detectable | `MOBL-36`: resolved → reopened → resolved, from the changelog |
| JQL results are real, not accidental | control query `summary ~ zzqqxxnotathing` → **0** |

## Scope and limits

Stated plainly, because the whole point of this app is not overclaiming.

- **Reopen intervals are not reported.** Atlassian's demo data is bulk-seeded,
  so an issue's resolve and reopen events are minutes apart. Saying "reopened
  11 days later" would be a claim this data cannot support, so the app reports
  *whether* a fix held, not *how long* it lasted. On real tenant data the
  interval would be meaningful and is a natural next addition.
- **The inferred tier is deliberately crude** — project, component, label. It
  is labelled a guess for exactly that reason. The intended production shape is
  to let Rovo's semantic retrieval supply candidates and keep the computation
  here.
- **Candidate budgets are capped** at 5 linked + 5 resemblance per issue, since
  each candidate costs one changelog call.
- **`read:jira-work` is broader than we would like.** See above: the platform
  rejects the granular alternative for these endpoints.

## Built with

Atlassian Forge · Jira Cloud REST API v3 · UI Kit (`@forge/react`) · `rovo:mcp` ·
Node.js

## License

[Apache License 2.0](LICENSE). Built for Codegeist 2026.
