#!/usr/bin/env python3
"""Synthesise the narration locally with piper, one WAV per line.

    python3 build-voice.py [voice-name]

One file per line, because the edit needs to know how long each sentence runs
before it can decide how long the matching shot should be on screen. Timing the
pictures to the voice is the right way round; stretching the voice to fit a
picture is how narration ends up sounding rushed.

Nothing here calls a network service. piper runs a local neural model, so the
voice costs nothing and does not send the script to anyone.
"""
import os
import subprocess
import sys
import wave

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = sys.argv[1] if len(sys.argv) > 1 else "en_US-ryan-high"
MODEL = os.path.join(HERE, "voices", f"{VOICE}.onnx")
OUT = os.path.join(HERE, "vo")

# A beat of silence after each line. The brief asks for pauses where the music
# swells, and a narrator who never stops sounds anxious.
GAP_AFTER = {
    "02": 0.45,   # the question lands, then hold
    "03": 0.60,   # after the tagline
    "05": 0.50,   # after "it will not dress up a guess"
    "09": 0.40,
    "9b": 0.50,   # let the number land before the close
}
DEFAULT_GAP = 0.25


def duration(path):
    with wave.open(path) as w:
        return w.getnframes() / float(w.getframerate())


def main():
    if not os.path.exists(MODEL):
        sys.exit(f"missing voice model: {MODEL}\n"
                 f"get it with: python3 -m piper.download_voices {VOICE}")
    os.makedirs(OUT, exist_ok=True)

    lines = []
    with open(os.path.join(HERE, "narration.txt")) as fh:
        for raw in fh:
            raw = raw.strip()
            if not raw or raw.startswith("#"):
                continue
            num, text = raw.split("|", 1)
            lines.append((num, text))

    total = 0.0
    print(f"voice: {VOICE}\n")
    for num, text in lines:
        wav = os.path.join(OUT, f"{num}.wav")
        subprocess.run([sys.executable, "-m", "piper", "-m", MODEL, "-f", wav],
                       input=text, text=True, check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        d = duration(wav)
        gap = GAP_AFTER.get(num, DEFAULT_GAP)
        total += d + gap
        print(f"  {num}  {d:5.2f}s  (+{gap:.2f} gap)   {text[:58]}")

    m, s = divmod(total, 60)
    print(f"\n  TOTAL with gaps: {int(m)}:{s:04.1f}")
    if total > 300:
        print("  *** OVER the 5 minute hackathon limit ***")
    elif total > 150:
        print("  longer than the 2:00 target - consider trimming")
    else:
        print("  within the 2:00 target")

    # One continuous narration track, gaps included, for the final mix.
    listing = os.path.join(OUT, "concat.txt")
    silences = {}
    with open(listing, "w") as fh:
        for num, _ in lines:
            fh.write(f"file '{num}.wav'\n")
            gap = GAP_AFTER.get(num, DEFAULT_GAP)
            sil = silences.get(gap)
            if sil is None:
                sil = f"sil-{int(gap*100)}.wav"
                subprocess.run(
                    ["ffmpeg", "-y", "-f", "lavfi", "-i",
                     f"anullsrc=r=22050:cl=mono", "-t", str(gap),
                     os.path.join(OUT, sil)],
                    check=True, stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL)
                silences[gap] = sil
            fh.write(f"file '{sil}'\n")

    full = os.path.join(HERE, "narration.wav")
    subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0",
                    "-i", listing, "-ar", "48000", "-ac", "1", full],
                   check=True, stdout=subprocess.DEVNULL,
                   stderr=subprocess.DEVNULL)
    print(f"  wrote {full}  ({duration(full):.1f}s)")


if __name__ == "__main__":
    main()
