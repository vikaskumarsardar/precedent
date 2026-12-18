# Precedent — video script

**1:21.7 cut, 16:9, 1920×1080, 30 fps.** Well under the 5-minute cap. Both
Relate winners ran about two minutes; length was never the differentiator, and
a tight cut beats a padded one.

**Look:** flat motion graphics, not photoreal. Near-black (`#0D1117`), deep
teal (`#164B52`), **Atlassian blue `#579DFF`** for a measured claim, grey
`#8C9BAB` for an inferred one. That colour split is not decoration — it is the
product's entire argument, so the video refuses to mix the two as well.

**Audio:** piper `en_US-ryan-high`, synthesised locally, no network call and no
cost. Soft electronic bed at about −22 LUFS under the voice.

**The honesty rule.** Every picture of the product in this video is a real
screen recording. The generated scenes state the problem, draw the diagram and
show real terminal output — they never mock up a Precedent result. A fabricated
answer would undercut the only claim the app makes. A small
`Real recording · unedited` chip sits top-right on the capture shots, and
nowhere else.

---

## Shot list

Times come from the measured length of each narration line plus its gap, as
`build-voice.py` prints them. The pictures are cut to the voice, never the
other way round.

| # | In–Out | Beat | On screen | Source |
|---|---|---|---|---|
| 1 | 0:00.0–0:04.2 | **The problem** | A search box types `checkout fails intermittently`. Five grey cards fade up, all alike. `5 results · all of them look like it` | `out/s01.mp4` |
| 2 | 0:04.2–0:08.0 | **The turn** | Same frame. Results recede to 12%. **"Did the fix _hold_?"** takes the screen | `out/s02.mp4` |
| 3 | 0:08.0–0:13.1 | **Name + claim** | Wordmark, blue rule, tagline types in | `out/s03.mp4` |
| 4 | 0:13.1–0:22.6 | **Core demo** | MOBL-8. Panel resolves on camera, scroll to the two promoted rows | **OBS** `raw/panel-mobl8.mp4` |
| 5 | 0:22.6–0:29.2 | **The refusal** | ENGS-1. Hold on `no measured precedent — only resemblance` | **OBS** `raw/panel-engs1.mp4` |
| 6 | 0:29.2–0:44.3 | **Two verdicts** | LINK panel, then OUTCOME panel, then the case that forced the split: `link: inferred` + `outcome: measured` | `out/s06.mp4` |
| 7 | 0:44.3–0:49.0 | **The concession** | "Did the fix for MOBL-36 hold?" ✓ Rovo already answers this. Then: `which issue?` | `out/s07.mp4` |
| 8 | 0:49.0–0:59.3 | **Rovo alone** | Rovo with no tools. Finds MOBL-4 and MOBL-12, misses MOBL-36 | **OBS** `raw/rovo-without.mp4` |
| 9 | 0:59.3–1:06.0 | **Rovo + Precedent** | Same question, same model. MOBL-36 appears | **OBS** `raw/rovo-with.mp4` |
| 9b | 1:06.0–1:17.3 | **We checked** | Terminal, real output: 48,234 issues · the 5,085 trap · the honest 11 | `out/s9b.mp4` |
| 10 | 1:17.3–1:21.7 | **Close** | End card: three verifiable claims, install link, repo, `Runs on Atlassian` | `out/s10.mp4` |

Shot 7 exists because of an A/B test that **falsified our original pitch**. We
had claimed retrieval cannot compute changelog state. Asked directly about
MOBL-36, plain Rovo returned the full transition history with exact timestamps
and a sharper caveat than ours. So the video concedes that out loud and makes
the narrower claim that survived the test: the gap is **discovery**, not
computation. Shots 8 and 9 are the evidence for it.

---

## Narration

Source of truth is [`narration.txt`](narration.txt) — one line per shot,
`NN|text`. `build-voice.py` reads that file, synthesises one WAV per line into
`vo/`, and concatenates with the per-line gaps into `narration.wav`.

```
python3 build-voice.py            # en_US-ryan-high
python3 build-voice.py en_GB-alan-medium
```

It prints the length of every line and the running total, and warns if the cut
would pass the 5-minute limit. Voice models live in `voices/` and are
gitignored — 60–115 MB each, and regenerable:

```
python3 -m piper.download_voices en_US-ryan-high
```

---

## Generated scenes

HTML + CSS, filmed by headless Chrome over CDP, one frame at a time:

```
node render.mjs s06 15.09        # scene name, seconds
```

`render.mjs` pauses every CSS animation on the page and sets `currentTime` by
hand per frame, so the output is identical on any machine and cannot drop a
frame on a busy laptop. Frames land in `frames/<scene>/`, the clip in
`out/<scene>.mp4`. No npm dependencies: node 24 ships a global `WebSocket`, so
the CDP client is about thirty lines.

---

## What you record in OBS

Four clips. **PipeWire source** — `x11grab` captures pure black on Wayland.
1920×1080, 30 fps, browser at 100% zoom. Hide the bookmarks bar and any
personal tabs; the capture goes on YouTube.

Record a few seconds longer than the target each time. Trimming is free;
re-recording is not.

| Clip | Target | What to do |
|---|---|---|
| `panel-mobl8.mp4` | ~12 s | Open **MOBL-8**. Let the Precedent panel resolve on camera — the spinner is good footage. Scroll so the header and the MOBL-12 / MOBL-36 rows are both visible. Hold 3 s on the two badge pairs. |
| `panel-engs1.mp4` | ~9 s | Open **ENGS-1**. Hold a full 4 s on `no measured precedent — only resemblance`. This is the most important shot in the video: it is the app declining to answer. |
| `rovo-without.mp4` | ~13 s | Rovo Chat, **no Precedent tools**. Ask: *"For MOBL-8, which earlier issues are precedent for it, and did any of their fixes fail?"* Let it answer. It finds MOBL-4 and MOBL-12 and says it cannot find another. |
| `rovo-with.mp4` | ~9 s | The **Precedent agent** in Rovo Studio. Same question, verbatim. It also finds MOBL-36. |

Drop them in `video/raw/`. Nothing else needed — the cut, timing and captions
are scripted.

---

## YouTube description

```
Precedent — what actually fixed this, and did it stay fixed?

Search answers "what resembles this?" But "this ticket was reopened after it
shipped" is not written in any document. It lives only in the Jira changelog,
as state transitions, and it has to be read from there.

Precedent is an Atlassian Forge app that reads it, and hands the result to Rovo
as MCP tools.

The honest version of the claim: Rovo can already analyse an issue you name.
We tested it. Asked directly whether a specific fix held, it answered
correctly, with timestamps. The gap is not computation — it is discovery. Ask
Rovo alone which earlier issues are precedent for MOBL-8 and it searches the
words "password" and "security", finds two, and misses the one whose fix
actually failed, because that issue's summary shares neither word. Give it
Precedent's tools and it finds that one too. Same question, same model.

Every row carries two independent verdicts that are never merged: how the issue
is linked to this one, and what happened to it afterwards. A fix can provably
fail while its relevance to your issue stays unproven. Precedent says both.

▶ Install on your own Atlassian site (free, read-only, Jira):
  https://developer.atlassian.com/console/install/f8e3bff4-b8a3-4928-a461-eeee9a2e9309

▶ Source, Apache-2.0:
  https://github.com/vikaskumarsardar/precedent

▶ For judges — 1, 5 and 15 minute paths:
  https://github.com/vikaskumarsardar/precedent/blob/main/JUDGES.md

Runs on Atlassian: no external network calls, no data leaves Atlassian, no LLM
API is called. One read-only scope, read:jira-work.

Built for Atlassian Codegeist 2026.
```
