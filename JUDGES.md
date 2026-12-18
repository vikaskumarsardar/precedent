# For judges

Three paths, by how much time you have. Each one ends with something on screen.

---

## 1 minute — see the claim that matters

Install the app from the link in the Devpost submission, open Jira, and go to:

**[MOBL-8](https://one-atlas-lgrz.atlassian.net/browse/MOBL-8)** → the **Precedent** panel.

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
| [MOBL-8](https://one-atlas-lgrz.atlassian.net/browse/MOBL-8) | 1 measured — MOBL-36, **fix did not hold** | A resemblance-only candidate **promoted** to measured, because its changelog proved a reopen |
| [MC-8](https://one-atlas-lgrz.atlassian.net/browse/MC-8) | 2 measured, 5 inferred | Both tiers at once, in separate sections |
| [SECOPS-157](https://one-atlas-lgrz.atlassian.net/browse/SECOPS-157) | 1 measured — SECOPS-151, **fix held** | A causal link whose outcome was good. Not every answer is a warning |
| [ENGS-1](https://one-atlas-lgrz.atlassian.net/browse/ENGS-1) | **"no measured precedent — only resemblance"** | The one that matters most. It had candidates and refused to dress them up |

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
