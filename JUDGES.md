# For judges

Three paths, by how much time you have. Each one ends with something on screen.

---

## 100 seconds — watch it

**[The demo video](https://youtu.be/lECPFybsKjc)** — 1:40. Every shot of the product is a real,
unedited screen recording, labelled as such on screen; the only generated
frames are the title cards and the diagram. It ends on the A/B: the same
question put to Rovo alone, then to Rovo holding Precedent's tools.

---

## 1 minute — see the claim that matters

**[Install Precedent on your Atlassian site](https://developer.atlassian.com/console/install/f8e3bff4-b8a3-4928-a461-eeee9a2e9309?signature=AYABeFi905tPk9JlmtJlBvYlz7UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBmQZeqYOkuO%2FtKc8DFc8%2BVAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDIKZOxZh8OVHsF0x7QIBEIA7lDGnWkwN6fjkpcQWKR3fkLaScEkacUXFUCGYVD3vKdSv3yyAzMUZmDdyVHSH%2FTTGbfKWYxY5QGLvZScAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHN4mTsr2XE65xSf5l0CNCVAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMh2ShN1rT2piTInA2AgEQgDuDE4C4j%2FA8XtLrNiIeAtXQLgr33r36LylYozsq1lY%2BwzsPZKJGNgf5fxJeERirDquAozivaCqXwDhEJQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAStEQ%2F815onCW%2BKmiMBChCAAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwUFg9b5fgrqtvuLUACARCAO1fDoI8LIwSMr4SnkTDOQjM%2FQj0a4i%2BTUXSAMvqqAlXAig7PWJw%2B5cRjyknc8lBbJ0KCCQ3%2BgjXNl88VAgAAAAAMAAAQAAAAAAAAAAAAAAAAAGnhVFhqcIEuEDeoRmzMyG3%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIlmZmacZwl1hde53aDzMMhUQwHE6uK8ZGa0578R%2FXwBixd7tCzPJKa5WTV%2FR5M00usnfOx12LxOSfpSxxEs8%2Bv6S4%3D&product=jira)** — choose **Jira**; you
need to be a site admin. Then open issue **MOBL-8** and look at the
**Precedent** panel.

(These keys come from the demo data Atlassian seeds on a site created with
`forge site provision`. On a site carrying your own data, use any issue that has
issue links — the panel works the same way; only the keys differ.)

It shows one measured precedent: **MOBL-36**, whose fix **did not hold**. The
panel says so, and shows the dates it read that from.

That is the whole product in one screen: a prior issue, the fact that its fix
failed, and the transitions proving it.

---

## 5 minutes — see it refuse to guess

Open these four issues in order. They are chosen because they disagree with
each other.

| Issue | What the panel says | Why it is here |
|---|---|---|
| **MOBL-8** | 1 measured — MOBL-36, **fix did not hold** | A resemblance-only candidate **promoted** to measured, because its changelog proved a reopen |
| **MC-8** | 2 measured, 5 inferred | Both tiers at once, in separate sections |
| **SECOPS-157** | 1 measured — SECOPS-151, **fix held** | A causal link whose outcome was good. Not every answer is a warning |
| **ENGS-1** | **"no measured precedent — only resemblance"** | The one that matters most. It had candidates and refused to dress them up |

**ENGS-1 is the point of the project.** Anything can return five
plausible-looking tickets. Saying "nothing here is proven related" is the harder
behaviour and the one we built for.

Then ask Rovo, in the same site:

> *Did the fix for MOBL-36 hold?*

It answers from the tool, not from the issue text:
`fixHeld: false`, resolved 2023-03-25 16:21 → reopened 16:24 → resolved 16:25.

---

## 15 minutes — check that we are not making it up

**Read [FACTS.md](FACTS.md).** It is the fact ledger this was built against. It
has three states, and it keeps the **false** ones rather than deleting them:

- `H1`–`H15` hackathon rules, `E1`–`E17` environment, `P1`–`P9` platform,
  `J1`–`J5` Jira API, `D1`–`D13` distribution
- Entries marked ❌ are things we believed and disproved. **`J3` is the one to
  read**: `resolution WAS NOT EMPTY` returned **5,085** issues and we nearly
  shipped on it. It matches every currently-open issue that was ever resolved —
  which is just "all open issues". The honest query, `status CHANGED FROM
  "Done"`, returns **11**. Out of 48,234.

That number inverted the design. Reopens are real but rare, so they could not be
the primary signal; explicit links are plentiful (**892** issues carry links,
**164** with a `Problem/Incident` link), so links became the measured backbone
and reopens the rare high-value case.

We also **dropped** a feature we wanted. "Reopened N days later" is unsupportable
on this data — transitions within an issue land minutes apart — so the panel
shows dates and computes no interval. An unsupportable number is worse than no
number.

**Then read [`src/precedent/engine.js`](precedent-app/src/precedent/engine.js).**
The three things worth your attention:

1. `readOutcome()` walks **both** `resolution` and `status`, because a reopen is
   recorded on either depending on the workflow. It ignores Done→Done and
   collapses events within 5 seconds, so one real reopen is never counted twice.
2. `fixHeld` is **three-valued**. `null` means never resolved, so the question
   does not apply — and the panel says "never resolved" rather than defaulting to
   something reassuring.
3. The **promotion rule**: an inferred candidate becomes measured the moment its
   changelog shows a real reopen. That is the only path between tiers, and it
   runs on recorded state, never on text.

---

## What this is not

It is **not** a better search. Rovo's semantic search already does retrieval
well, and we deliberately do not expose a "find similar issues" tool.

Retrieval — however good the embeddings — is a function of what documents *say*.
"This ticket was reopened three weeks after it shipped" is written in no
document. It exists only as state transitions in the changelog, and it has to be
**computed**. That is the only thing this app does.

## Scope and limits, stated plainly

- Reopens on the demo site are **rare (11)**. The engine is correct; the seeded
  data is thin. On a site with real operational history there would be more.
- The inferred tier is crude — shared component or label. It is labelled as
  resemblance and separated for exactly that reason.
- Candidate budgets are capped (5 linked, 5 similar) to bound API calls.
- The scope is `read:jira-work`, broader than we wanted. We tried the granular
  set first; `forge lint` rejects it for the JQL-search and changelog endpoints.
  Recorded as `P4` in the ledger.
- **No Forge LLM APIs are called.** Nothing is billed for inference, no API key
  is needed, and the app is **Runs on Atlassian** eligible — no external egress.
