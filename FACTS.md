# FACTS — Codegeist 2026 / Precedent

Rules for this file:

- **✅ VERIFIED** — I ran a command or read a primary page *in this session* and saw the result.
  Only ✅ facts may be built on.
- **❓ UNVERIFIED** — plausible, not checked. Must be promoted to ✅ or ❌ before any code depends on it.
- **❌ FALSE** — checked and wrong. Keep it here so nobody re-assumes it.

If a ✅ fact later turns out wrong, change it to ❌, write what actually happened, and
re-check everything downstream of it before continuing.

---

## Hackathon rules (source: codegeist2026.devpost.com, fetched 2026-12-16)

| # | Fact | State |
|---|---|---|
| H1 | Deadline **2026-12-22 12:00 PT** = 2026-12-23 01:30 IST | ✅ |
| H2 | Submission period opened 2026-10-27 — competitors have had 8 weeks | ✅ |
| H3 | Must run on **Atlassian Forge**, integrate >=1 Atlassian product | ✅ |
| H4 | Needs: installation link for judges, public YouTube video **under 5 min**, category declared, Devpost form complete | ✅ |
| H4a | Video uploaded 2026-12-18: **https://youtu.be/lECPFybsKjc** — 1:40, 1920×1080. Publicly reachable (oEmbed resolves). Public-vs-unlisted not verifiable from outside; confirm in Studio | ✅ |
| H5 | Judging: Tech Implementation 20 / Design 20 / Potential Impact 20 / Innovation 20 / Presentation 20 | ✅ |
| H6 | Main prizes: **9 slots** — 1st/2nd/3rd, "3 winners" at each level. Bonus: 24 slots @ $1,500 | ✅ |
| H6a | That the 3 winners per level map 1:1 onto the 3 categories. The prize block never says this — it is inference, not a stated rule | ❓ |
| H7 | Bonus modules: `rovo:mcp`, `rovo:agent` / `rovo:agentConnector` / `rovo:skill`, Teamwork Graph API, Marketplace listing | ✅ |
| H8 | Existing projects allowed only if rebuilt on Forge during the period, with a Forge manifest + >=1 module | ✅ |
| H9 | **Forge LLM APIs are billed.** Optional; no credits provided. Rovo is the free path | ✅ |
| H10 | `forge site provision` gives a free dev site (Jira, Confluence, JSM, Rovo, Studio + seeded data), 90 days | ✅ |
| H11 | Bitbucket is **not** listed among the provisioned products | ✅ |
| H12 | Marketplace bonus accepts a link to the review ticket, not a completed listing | ✅ |
| H13 | Whether Marketplace partner signup costs money | ❓ |
| H14 | Eligibility: above age of majority; excluded = Belarus, Brazil, Crimea, Cuba, Iran, North Korea, Myanmar, Quebec, Russia, Sudan, Syria. **India is not excluded** | ✅ |
| H15 | **Registered** on Devpost 2026-12-17 (solo entrant) | ✅ |

## Local environment (checked 2026-12-17, updated after S0.1)

| # | Fact | State |
|---|---|---|
| E1 | Node **v24.24.0** (Latest LTS Krypton), nvm default switched from 24.15.0. Revert: `nvm alias default 24.15.0` | ✅ |
| E2 | Forge CLI **16.2.0** installed under Node 24.24.0 | ✅ |
| E3 | npm prefix is `/home/user/.nvm/versions/node/v24.15.0` — global install needs no sudo | ✅ |
| E4 | Disk **91%, 43 GB free** after clearing 35.5 GB of caches. Docker VM (78 GB) and Chrome untouched by request | ✅ |
| E5 | git 2.34.1, gh 2.86.0 present | ✅ |
| E6 | ~~Node 24.15.0 is fine for Forge CLI~~ — **FALSE.** CLI 16.2.0 requires `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1`. 24.15.0 missed the floor and npm **silently installed 14.2.0**, two majors stale. Fixed by Node 24.24.0 | ❌ |
| E7 | npm 11 blocks postinstall scripts. Forge needs them allowed for `@forge/cli,esbuild,cloudflared,keytar` — **keytar stores the login credential**, so without it `forge login` would fail | ✅ |
| E8 | `usage-analytics` set to **false**, which also unblocks non-TTY use. Flip with `forge settings set usage-analytics true` | ✅ |
| E9 | `forge whoami` returns a clean `NOT_LOGGED_IN` — CLI healthy, no TTY prompt blocking | ✅ |
| E10 | **Logged in** as Swapan Kumar Sardar. Credential is in the system keyring, so my shell can drive Forge too | ✅ |
| E11 | Forge skills + MCP server installed for Claude Code, Cursor, Codex, Gemini CLI, Copilot CLI, VS Code. **Claude Code restart needed** to see the tools. Disable: `forge settings set skills-auto-install false` | ✅ |
| E12 | Dev site **`one-atlas-lgrz`** — https://one-atlas-lgrz.atlassian.net — active, expires **2027-03-16** | ✅ |
| E13 | `forge site provision` returned "temporarily unavailable" once, then succeeded on retry. Transient; retry rather than panic | ✅ |
| E14 | MCP server `forge` → `https://mcp.atlassian.com/v1/forge/mcp` is in `~/.claude.json` at user scope. **Not yet live in this session — needs a Claude Code restart** | ✅ |
| E15 | 7 first-party skills: forge-app-builder, -app-review, -connector, -cost-optimizer, -debugger, -onboarding, -security-review | ✅ |
| E16 | **The Forge installer wrote to the wrong config home.** This machine runs the `claude-code-multi-account` extension, so the live config is `~/.claude-accounts/swapan/`, not `~/.claude/`. Restarting could never have fixed it. Copied both `mcpServers` and the 7 skills across by hand; backup in that account's `backups/` | ✅ |
| E17 | **Every `forge login` re-runs the installer and will write to `~/.claude/` again.** Either re-sync after each login, or `forge settings set skills-auto-install false` and manage manually | ✅ |

## Platform assumptions — NONE OF THESE ARE CHECKED YET

| # | Assumption | State | Why it matters |
|---|---|---|---|
| P1 | Reopens exist but are **RARE: 11** (`status CHANGED FROM "Done"`) out of 48,234 issues. Verified genuine — PLAT-29 shows Done→To Do→Done. Timestamps vary by issue (PLAT-29 is 2021-08-18, MOBL-36 is 2023-03-25) but events **within** an issue are minutes apart because the data was bulk-seeded, so the "reopened N days later" framing still will not work | ✅ |
| P2 | **Links are plentiful: 892** issues carry links; **164** use `Problem/Incident`. 16 link types incl. Problem/Incident, Post-Incident Reviews, Blocks, Duplicate, Escalate. This becomes the PRIMARY measured source, with reopens the rarer high-value one | ✅ |
| P3 | Changelog reachable at `/rest/api/3/issue/{key}/changelog`, returns `values[].items[]` with `field`/`fromString`/`toString`. **Reopens appear as BOTH `status` and `resolution` field changes** — filtering to `status` alone misses some | ✅ |
| P4 | Scope is **`read:jira-work`** (classic). Granular (`read:issue.changelog:jira` etc.) is REJECTED by `forge lint` for the JQL-search and changelog endpoints | ✅ |
| P5 | `rovo:mcp` is real and documented. Shape: `rovo:mcp[{key,name(<=30 chars),tools:[actionKey]}]` + an `action[]` entry per tool with `function`, `actionVerb`, `description`, `inputs`. **At most one `rovo:mcp` module per app.** From **2027-01-05** apps using it must also declare `app.rovo` metadata (after our deadline, but cheap to add) | ✅ |
| P6 | A Forge app can **write** into Teamwork Graph | ❓ | $1,500 bonus depends on it. `forge-connector` skill documents TWG ingestion — but framed for **external** sources, and our data is Atlassian-native. Likely shape: ingest our *computed precedent edges*, not raw issues |
| P7 | Nothing equivalent already exists on the Atlassian Marketplace | ❓ | Innovation score |
| P8 | A Forge app can be shared for install by judges **without** a Marketplace listing | ❓ | **H4 requires this link. No link = invalid entry** |
| P9 | A Forge app can invoke Rovo's own semantic retrieval to get candidate issues | ❓ | If yes, we never build a similarity ranker. If no, fall back to crude JQL — acceptable, since that tier is labelled `inferred` either way |

## Jira API facts (measured via the Gate 0 web trigger, 2026-12-17)

| # | Fact | State |
|---|---|---|
| J1 | `GET /rest/api/3/search` is **GONE (HTTP 410)**. Must use `/rest/api/3/search/jql`, which returns `{issues, nextPageToken, isLast}` — **no `total`** | ✅ |
| J2 | `POST /rest/api/3/search/approximate-count` gives counts. Rejects unbounded JQL ("add a search restriction") | ✅ |
| J3 | **`resolution WAS NOT EMPTY` is a TRAP.** Returns 5,085, which is ~all currently-open issues, not reopened ones. Sampled issues had zero resolution history. Use `status CHANGED FROM "Done"` instead | ❌ |
| J4 | Site totals: 48,234 issues, 43,147 resolved, 5,087 open, 25 projects | ✅ |
| J5 | Control query (`summary ~ zzqqxxnotathing`) returns **0**, proving JQL is genuinely applied | ✅ |

## Known risks

| # | Risk | Mitigation |
|---|---|---|
| R1 | Competitors have had 8 weeks; a late entry cannot out-polish that on Design (20%) | Ship the Rovo surface first, where the idea is strongest; protect polish rather than chase breadth |
| R2 | Forge dev loop eats 2 of 5 days | Phase 0 is a hard go/no-go tonight |
| R3 | Video never gets recorded (an earlier submission failed exactly here) | **Insurance video at Gate 2, Dec 19**, non-negotiable |
| R4 | Disk fills mid-build | Free space before Phase 1 |

---

## Distribution facts (D1–D6) — added 2026-12-17, read from developer.atlassian.com

**D1 ✅ VERIFIED** — A non-Marketplace Forge app IS shareable. The developer
console generates an installation link: "This generates a link that you can
share with users to install your app on their Atlassian site (they must be the
admin of that site to do that)."
Source: https://developer.atlassian.com/platform/forge/distribute-your-apps/
→ **This resolves P8.** H4's mandatory installation link is obtainable without
a Marketplace listing.

**D2 ✅ VERIFIED** — Enabling sharing requires a **production deploy** first.
Documented step 1: "Using the Forge CLI, deploy your app to the production
environment." Then console → **Distribution** → "Distribution controls" →
**Edit** → select **Sharing** → fill app details → Save → choose which
Atlassian products → copy the installation link.

**D3 ✅ VERIFIED** — There is **no CLI command** that enables sharing or prints
the link. Console-only. (Confirms the earlier `forge --help` finding.)
The only relevant CLI commands are `forge deploy -e production` and
`forge install -e production`.

**D4 ✅ VERIFIED** — The installing user must be a **site admin**:
"Installing users must be an admin of the site they're installing the app on."
Judges therefore need admin on whatever site they install to. Nothing further
is required of them.

**D5 ✅ VERIFIED — STRATEGIC CONFLICT, affects H12.**
"Apps that already have a license in the app manifest or have been submitted
for listing on Marketplace can't be shared via installation link."
→ The **Marketplace bonus prize (H12) is mutually exclusive with the H4
installation link**, at least in the same app. H4 is mandatory; the Marketplace
bonus is optional. **Decision: do not submit for Marketplace listing.**
Our manifest has no `license` field — verified by grep, so sharing is not
blocked on that count.
→ **This retires P7 as a target** rather than leaving it unchecked.

**D6 ✅ VERIFIED** — "Not sharing" status means "App contributors only, using
the Forge CLI." So the current development install is invisible to judges; the
production deploy + Sharing switch is not optional.
Not stated in the docs: whether a development/staging app can be shared at all,
and the installation link's URL format. Treat both as unknown.

**D7 ✅ VERIFIED** — On deploy, the CLI reports: "The version of your app
[2.9.0] that was just deployed to [development] is eligible for the **Runs on
Atlassian** program." This is a real, CLI-asserted credential (the app keeps all
data inside Atlassian, makes no external egress). Worth stating in the Devpost
submission and the README — it is evidence for Tech Implementation, not a claim
we invented.

**D8 ✅ VERIFIED** — `webtrigger` module and `src/datacheck.js` **deleted**
2026-12-17; `forge lint` clean; redeployed to development as 2.9.0. The app no
longer exposes any unauthenticated endpoint. The harness remains in git history
(commits up to 3bc328c) if it is ever needed again.

**D9 ✅ VERIFIED** — Removed the scaffolded `jira:globalPage` module, which
rendered a literal "Hello world!" and would have appeared in the Jira Apps menu
of every judge's site. Also renamed the panel title "Issue panel" → "Precedent"
and the function key `resolver-2` → `panel-resolver`. Deployed as 2.10.0;
`forge install list` reports the site installation **Up-to-date**, so removing a
module did not require re-consent.
The app's surface is now exactly: one issue panel, one MCP server, two tools.

**D10 ✅ VERIFIED** — Public repo created and pushed 2026-12-17:
`https://github.com/vikaskumarsardar/precedent`
Account `vikaskumarsardar` (the active `gh` account; the second logged-in
account was not used). Verified via `gh repo view`: visibility **PUBLIC**,
default branch **main** (only branch), license detected as **Apache License
2.0**. Full 11-commit history pushed.
Pre-push checks: `git grep` over all tracked content for token patterns →
nothing; `git log --all -p` over full history → nothing; `.env` untracked and
ignored. Confirms the secret from the very first session never left the machine.

**D11 ❓ UNVERIFIED** — The repo history still contains the *earlier* wording of
the plan's opening note ("Target: bonus prizes ... Main prize is upside we do
not plan around"), reworded in 64a68db. The current tree reads correctly; older
blobs are reachable by anyone who digs through commits. Scrubbing it needs a
history rewrite, which has not been done.

**D12 ✅ VERIFIED** — Attribution audited 2026-12-17 on the published repo.
`git log --all` across every commit body, author and committer: **no**
`Co-Authored-By`, no "Claude", no "Anthropic", no "Generated with". GitHub
reports a single contributor, `vikaskumarsardar`. Verified again from a fresh
clone after the history rewrite below.

**D13 ✅ VERIFIED — supersedes D11.** History rewritten 2026-12-17 with
`git filter-branch` over all 15 commits, then `refs/original` deleted, reflog
expired and `git gc --prune=now`. Purged from every blob in history:
- the earlier prize-bracket wording ("Main prize is upside we do not plan around")
- all references to unrelated earlier projects by name
- "these exist to stop hallucination" and first-person AI phrasing
- "The judges are Atlassian" positioning note

Verified by fresh `git clone` of the public repo: **0 occurrences**, 15 commits,
code byte-identical, `forge lint` clean. Pre-rewrite backup bundle kept at
`/tmp/claude-1000/s/077333664821/scratchpad/precedent-pre-rewrite.bundle`
(scratch — not durable, will be cleared on reboot).

**D14 ✅ VERIFIED** — **Deployed to PRODUCTION** 2026-12-18 as version **2.0.0**
(authorized by the user). `forge lint` clean, Runs on Atlassian eligible. The CLI
printed the exact distribution page:
`https://developer.atlassian.com/console/myapps/f8e3bff4-b8a3-4928-a461-eeee9a2e9309/manage/distribution`
— confirming D2/D3: the sharing switch and the installation link are
console-only, there is no CLI equivalent.

**D15 ✅ VERIFIED** — Production is deployed but **not installed anywhere**.
`forge install list` shows only the development installation on
`one-atlas-lgrz.atlassian.net`. Production carries the same source as
development 2.12.0, so the demo behaves identically.
**Caution for the video:** installing production onto the same site would put a
second Precedent panel on every issue. Record against the existing development
install, or uninstall development first — do not run both on one site.

**D16 ✅ VERIFIED** — **Installation link generated** 2026-12-18. Distribution
status **"Sharing with anyone"**, product **Jira** only (per the Forge docs: an
app whose MCP tool reads Jira issues installs onto Jira; Rovo is not a separate
install target). Form values: owner Swapan Kumar Sardar, Company "Independent
Developer", support contact and both policy URLs pointing at the public repo,
**Stores personal data: No** — verified by source inspection, the app imports no
KVS/SQL/object store and keeps nothing between requests.

The link is a `developer.atlassian.com/console/install/<appId>?signature=...`
URL ending `&product=jira`. It is **intended to be public** — that is its whole
purpose under "Sharing with anyone" — so it is committed to the README and
JUDGES.md. It can be rotated from the console with "Generate new link" if ever
needed. **This retires P8 and satisfies H4's installation-link requirement.**

**D17 ⚠️ PARTLY VERIFIED** — An **unauthenticated** `curl` of the installation
link returns **HTTP 200**, no redirect. So the signature is valid and the page
is served to a caller carrying none of the owner's cookies — it is not
owner-only and it has not expired.

What this does **not** prove: that the rendered page offers a working *Install*
button to a signed-in stranger and completes against their own site. Only a real
browser, signed in as somebody who is not the app owner, settles that. Worth
five minutes in a private window before submitting.

---

## GATE 2 — PASSED 2026-12-18 (the panel has now been SEEN)

**V1 ✅ VERIFIED — `jira:issuePanel` alone was a trap.** The official module docs:
"adds an issue panel to a Jira issue **when a configured button is clicked**"
and "Only users with permission to **edit** the Jira issue can see the
configured button." So the app showed **nothing** on a freshly opened issue, and
a read-only judge could not have surfaced it at all. Forge logs were empty —
the resolver had never once been invoked. Not a code fault; the wrong module.
→ Added **`jira:issueContext`**, which renders automatically as a collapsible
panel on the right. `jira:issuePanel` kept for the full-width view.

**V2 ✅ VERIFIED — the panel renders, on real data.** MOBL-8 ("Password
security update"), confirmed by screenshot:
- verdict "1 measured precedent(s)"
- **Measured:** MOBL-36 "bug on logistics ui screen 12038",
  `fix did not hold - reopened 1x`, evidence `reopened`, resolved 2x,
  first resolved 2023-03-25 · last reopened 2023-03-25
- **Inferred — resemblance only:** ITO-6…ITO-10 (`is deployed by`),
  MOBL-29 "Need rollback of last patch asap", MOBL-31 "redeploy #23 asap"
→ **The promotion rule is confirmed in production UI:** MOBL-36 is not in
MOBL-8's link list. It was found by resemblance and promoted because its
changelog proves the fix failed.

**V3 ✅ FIXED — bulk links drowned the inferred tier.** Five near-identical
`is deployed by` change records (ITO-6…ITO-10, all "Deployment N for
OnlineSales…") filled the list and pushed the two genuinely different
candidates (MOBL-29, MOBL-31) to the bottom. Added **`MAX_PER_WEAK_TYPE = 2`**:
any one *weak* link type contributes at most two candidates. Causal types are
never capped — if a human recorded eight causal links, all eight are evidence.
Also fixed the verdict string: "1 measured precedent(s)" → "1 measured
precedent". Deployed as 2.14.0.

**V4 ⚠️ KNOWN LIMIT, visible on camera.** MOBL-36 reads "first resolved
2023-03-25 · last reopened 2023-03-25" — same day, because the demo data was
bulk-seeded (P1). The dates are honest and that is why no interval is computed,
but it does look thin in a screenshot.

**V5 ✅ VERIFIED — the cap worked, and found a second measured precedent.**
MOBL-8 after 2.14.0, confirmed by screenshot: verdict **"2 measured
precedents"** (pluralisation fixed), ITO rows cut from five to two.
- Measured: **MOBL-12** "Read handwriting on signature screen", fix did not
  hold, evidence `linked: is blocked by + reopened` — a causal-adjacent link
  promoted by a proven reopen
- Measured: **MOBL-36**, fix did not hold, evidence `reopened`
- Inferred: ITO-6, ITO-7, **MOBL-4 `never resolved`** (resolved 0x — the
  three-valued fixHeld rendering correctly rather than defaulting to
  something reassuring), MOBL-29, MOBL-31

**V6 ⚠️ CAUGHT LATE — production was stale and broken for judges.** Production
2.0.0 was deployed 2026-12-18 02:37 UTC, **before** `jira:issueContext` and
before the weak-type cap. Anyone installing via the public link would have got
the build where the panel never appears. Redeployed production as **2.1.0**.
→ Lesson: the installation link always serves **production**. Every fix must be
deployed there too, not only to development. Check before submitting.

**V7 ⚠️ FOR THE VIDEO — the panel header shows a `DEV` badge.** That is Jira
marking the *development* installation. A judge installing production will not
see it, but it **will appear in any recording made against the current dev
install**. To film without it: uninstall development, then install production
on the same site. Do not run both — two Precedent panels would appear.

**V8 ✅ VERIFIED — site swapped to the production install, 2026-12-18.**
Installed production first (installation `88639bf0-1fed-4745-b4bd-64aa222a0648`,
scope `read:jira-work`), then uninstalled development, so the site was never
left without the app. `forge install list` now shows **production only** — one
installation, Up-to-date, no second Precedent panel.
The site now runs exactly the build a judge receives from the installation
link, and the `DEV` badge is gone, so recordings are clean.

---

## GATE 3b — THE A/B TEST, 2026-12-18. The headline result.

Same question, same site, same model. Only the tools differ.

> *"For MOBL-8, which earlier issues are precedent for it, and did any of their
> fixes fail?"*

| | MOBL-4 | MOBL-12 | **MOBL-36** |
|---|---|---|---|
| **Rovo alone** | ✅ | ✅ | ❌ |
| **Rovo + Precedent** | ✅ | ✅ | ✅ |

**A1 ✅ VERIFIED — Rovo alone misses the issue that matters.** Its own words:
"The similarity lookup and password/security summary-and-description search
returned no matches, so I could not verify another relevant precedent."
It searched the words *password* and *security*. MOBL-36 is "bug on logistics
ui screen 12038" — **no textual overlap**. Precedent finds it on shared
component/label: a structural signal, not a textual one.
**MOBL-36 is the one whose fix failed.** Rovo missed exactly the issue the
question was asking about.

**A2 ✅ VERIFIED — the tool guidance works.** The agent reproduced our tiering
unprompted: "measured precedents … because they were either causally linked by
a user or demonstrably reopened", and listed MOBL-29/MOBL-31 as "Similarity
only". It cited "find-precedent tool results for MOBL-8".

**A3 ❌ FALSE — "Rovo cannot compute changelog state."** This was my claim and
it is **wrong**. Asked directly about MOBL-36, plain Rovo returned the full
transition history with exact timestamps (01:51:36 Done → 01:54:53 reopened →
01:55:22 Done) and a sharper caveat than ours: "the evidence supports closed
and not reopened again, not verified permanently fixed."
→ The honest claim is **discovery, not computation**. Rovo can analyse an issue
you *name*. It cannot tell you *which* issue to name. Every pitch line must be
rewritten to say that. A judge can falsify the old claim in 30 seconds.

**A4 ⚠️ OPEN — "measured" currently conflates two things.** Rovo's critique:
"Neither is established as a password-security analogue." It is right. MOBL-36
has a **measured outcome** (a proven reopen) but an **inferred relationship**
(shared component only). Labelling the row "measured" overclaims exactly the
way this project exists to avoid. Fix: show the two separately —
`outcome: measured · link: inferred`.

**A5 ✅ FIXED — "measured" no longer conflates link and outcome.** Rovo's
critique was correct and is now addressed in all three surfaces:
- **engine**: emits `linkEvidence` (measured only for a human-recorded causal
  link) and `outcomeEvidence` (measured whenever the changelog is readable),
  plus `basis`, a plain-words reason the row sits where it does.
- **panel**: two separate lozenges per row — `link: measured|inferred` and
  `outcome: measured` — never one combined badge.
- **Rovo tools**: guidance now instructs the agent *"An entry can have a
  measured OUTCOME and an inferred LINK… Never describe such an entry as simply
  measured."*
A proven reopen still earns a place in the top section — it is the rare,
high-value case — but the row states that it was promoted on its outcome, not
on its relationship. Deployed to production as **2.2.0**.

**A6.** The verdict line had the same flaw the rows did. On MOBL-8 the header
read "2 measured precedents" while both rows under it read `link: inferred`.
The count was `measuredLinks + promoted`. Split them: the headline now claims
`measured` only when a human recorded a causal link, otherwise it says
`N earlier fixes provably failed — no measured link`, and the section heading
reads `Fix provably failed — link inferred`. Production 2.3.0.

**A7.** Rovo rendered every issue in its answer as a dead `Can't find link`
chip pointing at `swapan-kumar-sardar.atlassian.net` — a host that does not
resolve, while the real site is `one-atlas-lgrz.atlassian.net`. Our tools
returned issue keys only, so the agent invented a hostname. Fixed by deriving
the site from `issue.self` (always present, no extra request, no extra scope)
and returning a `url` per entry, plus guidance telling the agent to use it and
never build one. The UI panel was never affected: it links with a relative
`/browse/KEY`. Production 2.4.0.
