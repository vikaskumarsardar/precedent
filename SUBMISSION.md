# Precedent — Devpost submission copy

Paste-ready. Every number here is verified against a real Jira site with 48,234
issues; the commands that produced them are in `FACTS.md`.

**Category:** (pick on the form — the app is a Rovo/AI entry built on Forge)

**Tagline (one line, ≤ 120 chars):**
> Not "what looks like this" — "what actually fixed this, and did it stay fixed?"

---

## Inspiration

Semantic search over a tracker answers *"what resembles this?"*. Nobody on call
at 2am is asking that. They are asking *"has this happened before, what fixed
it, and did the fix hold?"*

Those are different questions, and the difference is not about search quality.
Retrieval — however good its embeddings — is a function of what documents
**say**. "This ticket was reopened three weeks after it shipped" is not written
in any document. It exists only as state transitions in the changelog, and it
has to be **computed**.

So: retrieval over content, versus computation over history. Rovo already does
the first one well. Precedent does the second, and hands the result back to Rovo
as tools.

## What it does

Open a Jira issue. The **Precedent** panel shows prior issues that are precedent
for it, and what happened to each one *after* it closed — how many times it was
reopened, and whether the fix held.

The part that matters is that it refuses to blur two kinds of evidence:

| Tier | What it means |
|---|---|
| **Measured** | There is a causal link (`Problem/Incident`, `Causes`, `Post-Incident Reviews`, …), **or** the issue provably reopened. Read from recorded state transitions. |
| **Inferred** | Shared component or label. Resemblance. Nothing more. |

They render as two separate sections, never one ranked list, so resemblance can
never be read as evidence. One rule connects them: **an inferred candidate is
promoted to measured the moment its changelog shows a real reopen** — because at
that point there is something measured to say about it.

Two tools are exposed to Rovo through `rovo:mcp`:

- `find_precedent(issueKey)` — the tiered list, plus explicit guidance telling
  the agent that inferred entries must be described as resemblance only.
- `did_fix_hold(issueKey)` — did this issue's fix hold, computed from the
  changelog.

**We tested the claim against Rovo rather than asserting it.** Rovo on its own
can already analyse an issue you *name*: asked directly whether a specific fix
held, it answers correctly, with timestamps. The gap is not computation, it is
**discovery**. Asked which earlier issues are precedent for MOBL-8, Rovo alone
searches the words "password" and "security", finds two, and misses MOBL-36 —
the one whose fix actually failed — because that issue's summary contains
neither word. Given Precedent's tools, the same model on the same question
finds it. Both runs are in the demo video, unedited.

## How we built it

A Forge app: one `jira:issuePanel` (UI Kit), one `rovo:mcp` server, two
`action`s. One read-only scope, `read:jira-work`.

The engine reads each candidate's changelog from
`/rest/api/3/issue/{key}/changelog` and walks **both** the `resolution` and
`status` fields, because a reopen is recorded on either one depending on the
project's workflow. Done→Done transitions are ignored, and events within 5
seconds of each other are collapsed, so a single real reopen is never
double-counted. `fixHeld` is deliberately three-valued — `true`, `false`, or
`null` for "never resolved, so the question doesn't apply."

**No Forge LLM APIs are called.** Nothing is billed for inference and no API key
is needed. The answers come from a graph of state transitions, not from a model.
The app is **Runs on Atlassian** eligible — no external egress, all data stays
inside Atlassian.

## Challenges we ran into

**A false positive that nearly became the whole project.** The obvious JQL for
"issues that were reopened" is `resolution WAS NOT EMPTY`. On our test site it
returned **5,085** issues and we almost shipped on that number. It is a trap: it
matches every currently-open issue that was ever resolved — which is just "all
open issues." The honest query is `status CHANGED FROM "Done"`, and it returns
**11**. Out of 48,234.

That inverted the design. Reopens are real but *rare*, so they could not be the
primary signal. Explicit issue links are plentiful — **892** issues carry links,
**164** of them carrying an explicit `Problem/Incident` link — so links became the measured backbone and reopens
became the rare high-value case. We also had to **drop** a feature we wanted:
"reopened N days later." Verified timestamps showed events within an issue
landing minutes apart on the test data, so interval claims were unsupportable,
and an unsupportable number is worse than no number.

**A regression we caused and caught.** Adding weak link types let one issue's
four `is deployed by` links eat a single shared candidate budget and crowd out
MOBL-36 — the one precedent whose fix actually *failed*, i.e. the only one worth
surfacing. Fixed with reserved per-source budgets.

**Two honesty bugs in our own output, found late.** The panel's verdict line
read "2 measured precedents" while both rows beneath it read `link: inferred` —
the count was adding promoted rows to measured ones, so the headline made a
claim the rows contradicted. The headline is the part a reader believes without
checking, so it now says `N earlier fixes provably failed — no measured link`
when that is what happened. Separately, Rovo rendered every issue in its answer
as a dead "Can't find link" chip: our tools returned issue keys with no URLs, so
the agent invented a hostname that does not resolve. An agent inventing a fact
is the exact failure this app exists to stop, one layer up. Fixed by deriving
the site from the `self` field Jira returns on every issue — no extra request,
no extra scope.

**The Marketplace bonus is a trap too.** Atlassian's docs state that apps
submitted for Marketplace listing "can't be shared via installation link." The
bonus prize and the mandatory installation link are mutually exclusive. We chose
the link.

## Accomplishments that we're proud of

A fact ledger (`FACTS.md`) with three states — verified, unverified, and
**false**. False entries are kept rather than deleted, so a dead assumption
can't quietly come back. Every number in this submission traces to a command in
it, including the 5,085 we got wrong.

And an app that says **"no measured precedent — only resemblance"** out loud
when that is the truth, instead of ranking five plausible-looking tickets.

## What we learned

That the interesting gap in an AI product is usually not model quality. It is
the class of question the architecture can't reach. Retrieval can't reach "did
it stay fixed" no matter how good the embeddings get, because the answer was
never written down.

Also: a confident wrong number is the most expensive thing you can ship. The
5,085 looked like good news for about ten minutes.

## What's next for Precedent

Reopen *intervals*, on a site with real elapsed time between transitions — the
computation is already there, the test data couldn't support the claim. A
sharper inferred tier than shared-component. And writing outcomes back into the
Teamwork Graph so the measured tier is reachable from Rovo Search directly, not
only through the tools.

## Built with

`forge` · `jira-cloud-rest-api-v3` · `rovo` · `mcp` · `forge-ui-kit` ·
`javascript` · `nodejs`
