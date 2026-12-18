# Narration — one generation per shot

Generate these **separately**, one clip per block. Do not paste the whole
script into one generation.

That is the entire fix. An expressive voice model samples its own prosody as
it goes, so over a hundred seconds of script the pacing drifts — one sentence
comes out dramatic, the next gets rattled off, and there is no per-phrase
control to stop it. Over five seconds it has nowhere to drift to. The clips
are also then independently re-generatable: if one reads badly you redo that
one, not all of it.

Save as `raw-vo/<id>.mp3` (or wav). I handle trimming, gaps and the mix.

**Delivery:** calm, measured, unhurried. Think documentary narrator, not
advertisement. Target roughly **3.5 syllables per second** — slower than feels
natural when reading aloud. Let the full stops breathe.

The target length is what the picture is currently cut to. Being 1–2 seconds
either side is fine; I re-time the shots to whatever the voice actually does.

---

### 01 — the problem · target ~5s
> Your incident looks familiar. So you search. And you get five tickets that look like it.

### 02 — the turn · target ~4.5s
> But none of them tell you the thing you actually need. Did the fix hold?

### 03 — name and claim · target ~5s
> Precedent. Not what looks like this — what actually fixed this.

### 04 — the panel · target ~11s
> Open any Jira issue. Precedent reads the history of every candidate, and reports what happened to each one after it closed. Here, two earlier fixes provably failed.

### 05 — the refusal · target ~9s
> And when there is no real evidence, it says so. No measured precedent. Only resemblance. It will not dress up a guess.

### 06 — two verdicts · target ~19s
> Every row carries two verdicts, and Precedent never merges them. The link: either a human recorded one, or this is only resemblance. And the outcome, read from that issue's own changelog. A fix can provably fail while its relevance here stays unproven. Precedent says both.

### 07 — the concession · target ~6s
> Rovo can already analyse an issue you name. The harder question is which issue to name.

### 08 — Rovo alone · target ~12s
> Ask Rovo alone for precedent on this issue, and it finds two. It searched the words password and security. The issue whose fix actually failed shares neither of them, so it never appears.

### 09 — Rovo with Precedent · target ~8.5s
> Give Rovo these tools, and it finds it. Same question. Same model. One of them is reading the history instead of the words.

### 9b — we checked · target ~14s
> And we checked the number ourselves. Across forty-eight thousand issues, the obvious query claims five thousand fixes failed. It is counting every open ticket. The real number is eleven. Precedent finds those eleven.

### 10 — close · target ~6s
> Runs on Atlassian. No external calls. No model in the loop. Precedent.
