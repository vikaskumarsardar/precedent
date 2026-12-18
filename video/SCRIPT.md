# Precedent — video script

**Target: 1:50–2:00, 16:9, 1920×1080.** Under the 5-minute cap with room to
spare. Both Relate winners ran about two minutes; length was never the
differentiator.

**Look:** flat motion graphics, not photoreal. Near-black background
(`#0D1117`), deep teal (`#164B52`), one accent — **Atlassian blue `#579DFF`**
for measured, grey `#8C9BAB` for inferred. That colour split is not decoration:
it is the product's whole argument, so the video uses it as its palette.

**Audio:** calm narration, short sentences, pauses on the swells. Soft
electronic bed at about −22 LUFS under the voice.

**Honesty label:** a small `Real recording · unedited` chip, top-right, on every
shot that is genuine capture. Only on those shots. It is worthless if it ever
sits over something generated.

---

## Shot list

| # | Time | Beat | Narration | On screen | Source |
|---|---|---|---|---|---|
| 1 | 0:00–0:08 | **The problem** | "Your incident looks familiar. So you search. And you get five tickets that *look* like it." | Dark screen. Five grey cards fade up in a row, all alike, none distinguished. | GENERATED |
| 2 | 0:08–0:16 | **The turn** | "But none of them tell you the thing you actually need. Did the fix hold?" | Four cards dim out. The fifth flips to show `reopened ×2`, in accent blue. | GENERATED |
| 3 | 0:16–0:24 | **Logo + tagline** | "Precedent." *(beat)* "Not what looks like this — what actually fixed this, and did it stay fixed." | Wordmark on black, tagline types in beneath. | GENERATED |
| 4 | 0:24–0:50 | **Core demo** | "Open any Jira issue. Precedent reads the history of every candidate and reports what happened after it closed. MOBL-36 is linked to this issue — and its fix failed. Twice." | **Screen recording:** MOBL-8, panel loads, scroll to the measured row. Callout chip points at `fix did not hold`. | **OBS — you** |
| 5 | 0:50–1:04 | **The refusal** | "And when there is no real evidence, it says so." *(pause)* "No measured precedent. Only resemblance. It will not dress up a guess." | **Screen recording:** ENGS-1. Hold on the warning banner. Chip: `says nothing rather than something`. | **OBS — you** |
| 6 | 1:04–1:18 | **Two tiers** | "Every answer carries its tier. Measured means a causal link, or a reopen proven in the changelog. Inferred means resemblance, and nothing more. They never share a list." | Diagram: two columns, blue and grey, never merging. One grey node crosses over as its changelog shows a reopen — the promotion rule. | GENERATED |
| 7 | 1:18–1:30 | **Why not search** | "Semantic search answers what resembles this. But 'it was reopened' is written in no document. It exists only as state transitions. It has to be computed." | Split: left, a document with text highlighted. Right, a changelog timeline. A line between them breaks. | GENERATED |
| 8 | 1:30–1:42 | **Rovo** | "So Precedent hands the computation to Rovo as tools. Ask whether a fix held, and the answer comes from recorded state — not from the text." | **Screen recording:** Rovo Chat, *"Did the fix for MOBL-36 hold?"*, answer appears. | **OBS — you** |
| 9 | 1:42–1:50 | **Proof** | "Forty-eight thousand issues. Eleven real reopens. We checked — because the obvious query returns five thousand, and it is wrong." | Terminal, real output: the control query, the 5,085 trap, the honest 11. | GENERATED (real output) |
| 10 | 1:50–1:58 | **Close** | "Runs on Atlassian. No external calls. No model in the loop." *(beat)* "Precedent." | End card: logo, install link, repo URL, `Runs on Atlassian`. | GENERATED |

---

## Narration, clean copy for TTS

> Your incident looks familiar. So you search. And you get five tickets that look like it.
>
> But none of them tell you the thing you actually need. Did the fix hold?
>
> Precedent. Not what looks like this — what actually fixed this, and did it stay fixed.
>
> Open any Jira issue. Precedent reads the history of every candidate and reports what happened after it closed. MOBL-36 is linked to this issue, and its fix failed. Twice.
>
> And when there is no real evidence, it says so. No measured precedent. Only resemblance. It will not dress up a guess.
>
> Every answer carries its tier. Measured means a causal link, or a reopen proven in the changelog. Inferred means resemblance, and nothing more. They never share a list.
>
> Semantic search answers what resembles this. But "it was reopened" is written in no document. It exists only as state transitions. It has to be computed.
>
> So Precedent hands the computation to Rovo as tools. Ask whether a fix held, and the answer comes from recorded state, not from the text.
>
> Forty-eight thousand issues. Eleven real reopens. We checked, because the obvious query returns five thousand, and it is wrong.
>
> Runs on Atlassian. No external calls. No model in the loop. Precedent.

---

## What you record in OBS

Three clips. **PipeWire source** — `x11grab` records black on Wayland.
1920×1080, 30 fps, no cursor trails, browser at 100% zoom, dark theme if you
have it. Hide bookmarks bar and any personal tabs.

| Clip | Length | What to do |
|---|---|---|
| `panel-mobl8.mp4` | ~20 s | Open **MOBL-8**. Let the panel load on camera — the spinner resolving is good footage. Scroll so the measured row with MOBL-36 and `fix did not hold` is centred. Hold 3 s. |
| `panel-engs1.mp4` | ~12 s | Open **ENGS-1**. Hold on `no measured precedent — only resemblance` for a full 4 s. This is the most important shot in the video. |
| `rovo-fixheld.mp4` | ~15 s | Rovo Chat. Type *"Did the fix for MOBL-36 hold?"*. Let the answer stream in. |

Drop them in `video/raw/`. Nothing else needed — I cut, time and caption.

---

## YouTube description

```
Precedent — what actually fixed this, and did it stay fixed?

Semantic search answers "what resembles this?" But "this ticket was reopened
three weeks after it shipped" is written in no document. It exists only as
state transitions in the Jira changelog, and it has to be computed.

Precedent is an Atlassian Forge app that computes it, and hands the result to
Rovo as MCP tools. Every answer is labelled measured or inferred, and the two
never share a list.

▶ Install on your own Atlassian site (free, read-only, Jira):
  https://developer.atlassian.com/console/install/f8e3bff4-b8a3-4928-a461-eeee9a2e9309

▶ Source code, Apache-2.0:
  https://github.com/vikaskumarsardar/precedent

▶ For judges — 1, 5 and 15 minute paths:
  https://github.com/vikaskumarsardar/precedent/blob/main/JUDGES.md

Runs on Atlassian: no external network calls, no data leaves Atlassian, and no
LLM API is called. One read-only scope.

Built for Atlassian Codegeist 2026.
```
