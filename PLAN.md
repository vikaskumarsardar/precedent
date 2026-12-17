# PLAN — Precedent (Codegeist 2026)

**Build order:** the Rovo surface (`rovo:mcp`, then optionally a Rovo agent and
Teamwork Graph) ships first. It is where this idea is strongest and least
replaceable by a feature that already exists. Polish is the thing to protect,
not the thing to chase. See R1 in FACTS.md for the schedule constraint behind
that ordering.

**Deadline:** 2026-12-22 12:00 PT = **2026-12-23 01:30 IST**. Submit by Dec 22 morning IST.

---

## The product

**Precedent** — not *"what looks like this"* but **"what actually fixed this, and did it stay fixed?"**

**Retrieval over content vs computation over history — we build only the second.**

Rovo ships semantic "find similar work items" and is good at it. Semantic search embeds *meaning*,
not surface text, so it is not keyword matching — but it is still a function of **what documents
say**. "This ticket was closed, then reopened 11 days later" is in no document. It exists only as
a sequence of status transitions in the changelog, and must be computed.

So: Rovo answers *"which issues are about the same thing?"*. We answer *"what happened to those
issues afterwards?"*.

Consequence for scope: **do not build a similarity ranker.** Take candidates from Rovo where
possible, crude JQL otherwise. Either way that tier is labelled `inferred`, because semantic
similarity is an *estimate* of relatedness — a human's `is caused by` link, or a demonstrable
reopen, is not. Rovo's retrieval is therefore the best possible version of our inferred tier,
not a competitor to our measured one.

Two evidence tiers, always labelled, never blended:

- **measured** — observed in history. The issue was resolved and later **reopened** (with the
  interval), or a human explicitly linked it as `is caused by`.
- **inferred** — shared component, label, or text overlap. Stated as a guess.

And it returns **"no precedent found"** rather than padding. That honesty is the differentiator,
and it is the same discipline as separating measured fact from heuristic.

Positioning for the write-up: **extends Rovo, never fixes Rovo.** The app is
additive to the platform, not a critique of it.

---

## Rules of engagement (these exist to stop unverified claims)

1. **No code against an unverified API.** If FACTS.md says ❓, the first task is a real call that
   promotes it to ✅ or ❌. Never write a handler around a response shape nobody has seen.
2. **Every gate is a command, not an opinion.** A sprint is done when its gate command runs and
   its output is pasted into this file. "It should work" closes nothing.
3. **Record the real output.** Paste actual values — issue keys, counts, timings — not summaries
   of them. Numbers in the README must be traceable to a gate.
4. **Build loop per sprint:** change -> review the diff -> run the gate -> commit -> next.
   One commit per sprint. No AI attribution trailers in commit messages.
5. **Cut from the bottom.** Behind schedule means drop Phase 4, then Phase 3's agent half.
   Never cut Phase 2's video.
6. **When a fact dies, stop.** Mark it ❌ and re-check every downstream sprint before coding on.

---

## PHASE 0 — Feasibility  (TODAY, Thu Dec 17, ~2 hrs)  **GO / NO-GO**

The only phase that may kill the project. Nothing after this is worth starting if Gate 0 fails.

### S0.0 — Register (2 min, do it first)
Join the hackathon on Devpost (H15). Also claims the participation swag, which is first-come.

**Gate:** the Codegeist page shows "My projects" for your account.

### S0.1 — Toolchain
- Free disk space (R4): reclaim what is cheap. **Abort threshold < 5 GB**, comfortable >= 12 GB.
  Do not spend more than 15 min here.
- `npm install -g @forge/cli`; `forge --version`.
- If it rejects Node 24 (E6), `nvm install 22 && nvm use 22`, reinstall.

**Gate:** `forge --version` prints a version.

### S0.2 — Account and site
- Create an API token at id.atlassian.com, `forge login`.
- `forge site provision` — runs in background, can take ~10 min.
- Open the site; confirm Jira loads, Confluence loads at `/wiki`, Rovo Chat is present.

**Gate:** the site URL opens and an issue can be created by hand.

### S0.3 — Hello world round trip
- `forge create` (Jira issue-panel template) -> `forge deploy` -> `forge install --demo-site`.
- Change one visible string, redeploy, see it change.

**Gate:** your own text is visible inside a Jira issue on the dev site.

### S0.4 — **THE DATA CHECK** (promotes P1, P2)
Against the dev site's seeded data, answer with real numbers:
- How many issues went to a Done-category status and then back to an open one?
- How many issues carry explicit links (`is caused by`, `blocks`, `duplicates`)?
- Does `/rest/api/3/issue/{key}/changelog` return status transitions? (promotes P3)

**Gate 0 — GO/NO-GO:**
- `>= 10` reopened issues **and** changelog readable -> **GO**, plan unchanged.
- `< 10` reopened but links present -> **GO**, measured tier leans on links; seed ~15 reopens
  by hand as part of demo setup and *say so in the README*.
- Neither, or no changelog access -> **NO-GO as pitched.** Stop, reassess, do not burn Dec 18.

> Seeded demo data often does not exercise the highest-confidence tier at all —
> the cheap signal is everywhere and the expensive one is absent. Check which
> tier the demo data can actually support *before* building a pitch on it.

---

## PHASE 1 — Evidence engine  (Fri Dec 18)

Headless. No UI. A script that answers the question correctly for real issues.

### S1.1 — Candidate retrieval (deliberately cheap; promotes P9)
Given an issue key, get a list of candidate prior issues. **Do not build a ranker.** Try Rovo's
retrieval first; fall back to JQL on project + resolved + shared component/label. Timebox: 2 hrs.
If it is taking longer, the fallback is good enough — the value is in S1.2.

**Gate:** for 3 hand-picked issue keys, prints >= 3 candidates each.

### S1.2 — Changelog -> reopen detection (the core)
For each candidate, walk `/rest/api/3/issue/{key}/changelog`, find status transitions into and
out of Done-category statuses, and compute: was it reopened, how many times, how many days after
resolution.

**Gate:** for 3 issues known to be reopened, prints the correct reopen count and interval,
verified by eye against the Jira UI history tab. Promotes **P3 and P4** — record the exact
scopes the manifest needed.

### S1.3 — Evidence tiering and ranking
Combine: explicit link or reopen history -> `measured`; similarity only -> `inferred`.
Rank measured above inferred always. Return `no precedent found` when nothing qualifies.

**Gate 1:** one command takes an issue key and prints a ranked, tiered precedent list for 3 real
issues, plus one issue that correctly returns "none".

### Cut line
If S1.2 is not working by Friday night, drop reopen detection, make explicit issue links the only
measured signal, and move on. Do not spend Saturday here.

---

## PHASE 2 — Make it visible + INSURANCE VIDEO  (Sat Dec 19)

### S2.1 — Jira issue panel
Forge issue panel calling the Phase 1 engine. Minimum viable: ranked list, tier badge per row,
reopen interval shown, empty state that says "no precedent found".

### S2.2 — Evidence drill-down
Click a row -> why it is here: the link type, or the reopen dates. Every claim traceable.

**Gate 2:** the panel renders inside a real Jira issue on the dev site and shows a measured
precedent with its evidence.

### S2.3 — **INSURANCE VIDEO — NON-NEGOTIABLE**
Record 90 seconds of whatever works tonight. Rough is fine. Upload **unlisted** to YouTube —
it is a backup, not the entry. If it ever becomes the submitted video it must be flipped to
**public** first (H4).
From this moment you always have something submittable.

> An earlier project died here. The code was finished and pushed; the video was
> never recorded.

---

## PHASE 3 — Rovo MCP  (Sun Dec 20)   [bonus: $1,500]

### S3.1 — Verify the module (promotes P5)
Read the current Forge manifest docs for `rovo:mcp`. If the module does not exist as documented,
fall back to `rovo:skill` / `rovo:action`, which carry the same bonus.

### S3.2 — Expose 2-3 tools
`find_precedent(issue_key)`, `did_fix_hold(issue_key)`, and optionally `reopen_history(component)`.
Same engine, no new logic.

### S3.3 — The money shot
Ask Rovo Chat the same question twice: without the app, and with it enabled. Capture both.
That side-by-side is the strongest 15 seconds of the final video.

**Gate 3:** Rovo Chat answers a question using your tool, with evidence tiers in the answer.

---

## PHASE 4 — Stack the bonuses  (Mon Dec 21, morning)   [optional]

Pick whichever of these verifies fastest; skip both if behind.

- **S4.1 Teamwork Graph** (promotes P6) — write precedent links into TWG, or read from it.
- **S4.2 Rovo agent** — a `rovo:agent` wrapping the skills from Phase 3.
- **S4.3 Marketplace** (promotes P13) — submit for listing as a **free** app. If any fee appears, abandon this one.

---

## PHASE 5 — Submission  (Mon Dec 21 evening -> Tue Dec 22 morning)

- **S5.0 — installation link (promotes P8). Do this FIRST, not last.** H4 makes it mandatory and
  it is the single likeliest thing to fail late. Test it from a logged-out browser.
- Public GitHub repo, Apache-2.0, README with the "How it uses Forge" section and judge setup steps.
- Installation link for judges (`forge install` sharing link) — **required by H4**, test it works.
- **Real video, under 5 min, public on YouTube.** Structure: problem (20s) -> panel demo (60s) ->
  Rovo side-by-side (30s) -> how the evidence tiers work (40s) -> setup (20s).
- Devpost story from SUBMISSION.md, generated — never hand-copied, so the two cannot drift.
- Declare category + every bonus category claimed, with the materials each one needs.
- **Submit Dec 22 morning IST.** Do not use the final hours.

---

## Progress log

### S0.1 Toolchain — PASSED, Thu Dec 17

```
disk      99% / 7.9 GB free  ->  91% / 43 GB free   (35.5 GB reclaimed)
node      v24.15.0 -> v24.24.0 (nvm default changed)
forge     16.2.0
whoami    Error: [NOT_LOGGED_IN]   <- healthy
```

Caught by the gate: npm installed **@forge/cli 14.2.0**, not 16.2.0, because Node
24.15.0 missed the `^24.22.1` engine floor by 7 patch versions and npm fell back
silently. See E6 (now marked FALSE). Also had to allow postinstall scripts (E7) or
`keytar` would not build and `forge login` would fail.

### S0.0 Register — PASSED, Thu Dec 17. Solo entrant.

### S0.2 Login + site — PASSED, Thu Dec 17 01:04

```
whoami    Logged in as Swapan Kumar Sardar
site      one-atlas-lgrz | https://one-atlas-lgrz.atlassian.net | active | expires 2027-03-16
```

`forge site provision` first returned "temporarily unavailable" — transient. A retry
found a site already existed and active. Forge skills + MCP installed for 6 agents (E11).

### S0.3 + S0.4 — GATE 0 PASSED (conditionally), Thu Dec 17

App `precedent` created in Developer Space `6fac06b1`, deployed to development,
installed on `one-atlas-lgrz.atlassian.net`. Data check run via a temporary
web trigger (app credentials, no raw token anywhere).

```
total issues                 48,234    (25 projects)
status CHANGED                43,370   <- history is rich
status CHANGED FROM "Done"        11   <- REAL reopens, verified on PLAT-29
issues with links                892
Problem/Incident links           164
control (impossible JQL)           0   <- JQL genuinely applied
```

**VERDICT: GO, with the evidence model inverted from the original plan.**

Reopens are real but rare (11). Explicit links are plentiful (892 / 164). So:

- **PRIMARY measured signal = explicit issue links** (`Problem/Incident`,
  `is caused by`, `Post-Incident Reviews`) — 892 issues to work with.
- **SECONDARY measured signal = reopens** — only 11, but the strongest evidence
  there is. Treat as the rare high-value case, and feature it in the demo.
- **Reopen INTERVALS are unusable**: all seeded timestamps are 2021-08-18, so
  "reopened 11 days later" is not a claim this data supports. Either drop the
  interval, or seed reopens by hand and disclose it in the README.

Two traps the gate caught, both of which would have shipped silently:
1. `resolution WAS NOT EMPTY` looked like 5,085 reopens. It is not — those
   issues have no resolution history at all. Real answer: 11.
2. Our own changelog probe filtered to `field === 'status'` and so reported
   "no changes" for issues whose reopen is recorded on `resolution`.

### PHASE 1 — GATE 1 PASSED, Thu Dec 17

`src/precedent/engine.js`. Verified against live data on the demo site:

```
MOBL-8      1 measured   MOBL-36  reopened                         -> fix FAILED
MC-8        2 measured   MOBL-12  linked: is blocked by + reopened -> fix FAILED
                         MS-1     linked: causes                   -> never resolved
SECOPS-157  1 measured   SECOPS-151  linked: is caused by          -> fix held
ENGS-1      none         "no measured precedent - only resemblance"
```

Design as built:
- **measured** = causal link type (Problem/Incident, Causes, Post-Incident
  Reviews, Escalate, Duplicate), OR a proven reopen in the changelog.
- **inferred** = weak link ("Relates", "is deployed by") or project/component
  /label resemblance.
- **Promotion**: an inferred candidate becomes measured the moment the
  changelog proves its fix failed. MOBL-36 is exactly this — retrieval found
  it, computation proved it. That single row is the product thesis.
- Reopens read from BOTH `status` and `resolution` changelog items, collapsed
  within 5s so one event is not double counted.

Two bugs caught and fixed by the gate:
1. Discarding non-causal links entirely lost ENGS-6 -> MOBL-36.
2. Including them then caused a regression: MOBL-8's four low-value
   "is deployed by" links ate a single shared 8-candidate budget and crowded
   out MOBL-36. Fixed with reserved per-source budgets (5 linked + 5 similar).

### PHASE 2 — panel built, Thu Dec 17

`jira:issuePanel` renders measured and inferred as separate sections, each row
carrying its evidence and outcome; empty state says "No precedent found".
Deploys clean. Every UI Kit prop verified against `@atlaskit/forge-react-types`
(Text.size, EmptyState.header, Link.openNewTab, SectionMessage.appearance,
Lozenge.appearance, Heading.as, space tokens) rather than assumed.

**Not yet visually confirmed** — that needs a browser. See the open items below.

### PHASE 3 — GATE 3 PASSED, Thu Dec 17   [bonus: $1,500]

`rovo:mcp` module "Precedent" exposing two tools, verified through the same
payload shape Rovo uses:

```
did_fix_hold(MOBL-36)    fixHeld=false  timeline: resolved -> reopened -> resolved
did_fix_hold(SECOPS-151) fixHeld=true   "The fix held."
find_precedent(MC-8)     2 measured (MOBL-12 blocked-by+reopened, MS-1 causes), 5 inferred
unknown tool             clean error listing available tools
```

Manifest constraints the linter taught us, none of them documented where we looked:
- action `description` max **255** chars
- `app.rovo` requires `tag` + `keywords` + `description`; **no `name`**
- `app.rovo.description` max **100** chars
- `app.rovo.tag` max **8** chars, and cannot be an Atlassian product name
  ("jira" rejected; using "history")

We deliberately do NOT expose a "find similar issues" tool. Rovo's semantic
search already does retrieval well. We expose only what retrieval cannot reach.

### OPEN ITEMS NEEDING A BROWSER / THE USER
- Visually confirm the issue panel renders on a real issue (try **MC-8** or
  **MOBL-8** — both have measured precedent with a failed fix).
- Confirm the tools appear in Rovo Studio / Rovo Chat.
- **Record the insurance video.** Non-negotiable, see R3.

### Next: S5.0 install link (P8, mandatory per H4), then README + submission


---

## PHASE 5 PROGRESS — 2026-12-17

### S5.0 Judge installation link — **UNBLOCKED, researched, now needs the user**
P8 is **resolved**: a non-Marketplace Forge app can be shared. See FACTS.md
D1–D6. The route is fixed and console-only:

1. `forge deploy -e production`  ← **needs the user's authorization**
2. Developer console → the app → **Distribution** → Distribution controls →
   **Edit** → **Sharing** → fill app details → **Save changes**
3. Choose which Atlassian products users may install onto (Jira)
4. Copy the installation link → that is the H4 deliverable

There is **no CLI command** for steps 2–4 (D3). A judge installing it must be a
site admin (D4).

### S5.1 Marketplace bonus — **DROPPED, with a reason**
D5: "Apps that ... have been submitted for listing on Marketplace can't be
shared via installation link." The Marketplace bonus (H12) is **mutually
exclusive** with the mandatory H4 installation link. H4 wins. P7 retired.

### S5.2 Surface cleanup — **DONE**
- `webtrigger` + `src/datacheck.js` deleted (D8) — no unauthenticated endpoint
  ships to judges.
- Scaffolded `jira:globalPage` ("Hello world!") deleted (D9) — it would have
  appeared in every judge's Jira Apps menu.
- Panel titled **Precedent**; function key `panel-resolver`.
- Deployed 2.10.0, installation Up-to-date, `forge lint` clean.
- **Runs on Atlassian eligible** (D7) — now claimed in the README with the
  CLI's own wording as evidence.

### STILL BLOCKED ON THE USER
| # | Item | Why it needs them |
|---|---|---|
| 1 | `forge deploy -e production` | Release action — explicit authorization required, and it is the gate for everything below |
| 2 | Console → Distribution → Sharing → copy link | Browser only, no CLI (D3). **H4 fails without this — no link = invalid entry** |
| 3 | Confirm the panel renders (MC-8 / MOBL-8) | No browser available here; verified statically only |
| 4 | Confirm the two tools appear in Rovo | Same |
| 5 | **Record the ≤5 min YouTube video** | R3. This is what killed an earlier submission |
| 6 | Devpost form + category | Their account |

---

## FULL AUDIT AGAINST THE PLAN — 2026-12-17

Checked every sprint, not just the ones in the progress log.

| Sprint | State | Note |
|---|---|---|
| S0.0–S0.4 | ✅ DONE | Gate 0 passed |
| S1.1–S1.3 | ✅ DONE | Gate 1 passed |
| S2.1 Issue panel | ✅ BUILT | **Never seen rendered** — no browser here |
| S2.2 Evidence drill-down | ✅ DONE | Link type was already shown; transition dates added, deployed 2.11.0 |
| **Gate 2** (panel renders in a real issue) | ❌ **NOT PASSED** | Needs a browser. Build + static type check only |
| **S2.3 INSURANCE VIDEO** | ❌ **NOT DONE** | **The known failure mode. Highest-risk open item** |
| S3.1–S3.2 | ✅ DONE | Gate 3 passed via the harness |
| S3.3 Rovo side-by-side | ❌ NOT DONE | Needs Rovo Chat in a browser |
| **Gate 3** (Rovo Chat uses the tool) | ⚠️ PARTIAL | Tools verified through the exact payload shape Rovo sends, but not through Rovo Chat itself |
| S4.1 Teamwork Graph | ⬜ OPTIONAL, not started | P6 still unverified |
| S4.2 Rovo agent | ⬜ OPTIONAL, not started | |
| S4.3 Marketplace | ❌ DROPPED | D5 — mutually exclusive with the mandatory H4 link |
| S5.0 Installation link | ⛔ BLOCKED | Needs production deploy, then console. Researched: D1–D6 |
| Apache-2.0 LICENSE | ✅ DONE | Added 2026-12-17 |
| Public GitHub repo | ❌ NOT DONE | **No git remote configured.** Needs the user's authorization to create/push |
| README + judge setup | ✅ DONE | Corrected: judges must `forge register` to run from source, since app.id is ours |
| Devpost story | ✅ DRAFTED | `SUBMISSION.md` |
| **Real public video ≤5 min** | ❌ NOT DONE | H4 mandatory |
| Devpost form + category | ❌ NOT DONE | Their account |

### Honest summary
The **code is complete and the engine is verified against real data.** What is
missing is almost entirely *evidence that it works in front of a human* —
rendering, Rovo Chat, video — plus the two distribution steps. Those are exactly
the parts that cannot be done from a terminal.

Two of the open items are **entry-invalidating** if they stay open: the
installation link (H4) and the public video (H4).
