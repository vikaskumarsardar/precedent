#!/usr/bin/env python3
"""Synthesise the narration locally with piper, one WAV per PHRASE.

    python3 build-voice.py [voice-name]

Per phrase, not per line. A neural TTS reads whatever you hand it at one
speed with one intonation contour, so handing it a whole paragraph gets you a
whole paragraph delivered flat. Cutting the script into phrases and giving
each its own rate and its own pause afterwards is the only prosody control
this voice has, and it turns out to be enough: the phrases that carry the
argument are slowed and given room, the connective tissue moves at pace.

Timing the pictures to the voice is the right way round. This prints the
measured length of every shot so assemble.sh can be set from it; stretching
the voice to fit a picture is how narration ends up sounding rushed.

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
RATE = 22050


def duration(path):
    with wave.open(path) as w:
        return w.getnframes() / float(w.getframerate())


def read_script():
    phrases = []
    with open(os.path.join(HERE, "narration.txt")) as fh:
        for raw in fh:
            raw = raw.strip()
            if not raw or raw.startswith("#"):
                continue
            parts = [p.strip() for p in raw.split("|", 3)]
            if len(parts) != 4:
                sys.exit(f"malformed line (want 'shot | pause | rate | text'):\n  {raw}")
            shot, pause, rate, text = parts
            phrases.append((shot, float(pause), float(rate), text))
    return phrases


def silence(seconds, path):
    subprocess.run(
        ["ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r={RATE}:cl=mono",
         "-t", f"{seconds:.3f}", path],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main():
    if not os.path.exists(MODEL):
        sys.exit(f"missing voice model: {MODEL}\n"
                 f"get it with: python3 -m piper.download_voices {VOICE}")
    os.makedirs(OUT, exist_ok=True)
    for stale in os.listdir(OUT):
        os.remove(os.path.join(OUT, stale))

    phrases = read_script()
    print(f"voice: {VOICE}   {len(phrases)} phrases\n")

    listing = os.path.join(OUT, "concat.txt")
    shots_dir = os.path.join(HERE, "raw-vo")
    os.makedirs(shots_dir, exist_ok=True)
    for stale in os.listdir(shots_dir):
        os.remove(os.path.join(shots_dir, stale))
    per_shot = {}
    shot_files = {}
    order = []
    total = 0.0

    with open(listing, "w") as cat:
        for i, (shot, pause, rate, text) in enumerate(phrases):
            wav = os.path.join(OUT, f"{i:03d}.wav")
            subprocess.run(
                [sys.executable, "-m", "piper", "-m", MODEL, "-f", wav,
                 "--length-scale", str(rate)],
                input=text, text=True, check=True,
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            spoken = duration(wav)

            sil = os.path.join(OUT, f"{i:03d}-gap.wav")
            silence(pause, sil)

            cat.write(f"file '{os.path.basename(wav)}'\n")
            cat.write(f"file '{os.path.basename(sil)}'\n")
            shot_files.setdefault(shot, []).extend(
                [os.path.basename(wav), os.path.basename(sil)])

            span = spoken + pause
            total += span
            if shot not in per_shot:
                per_shot[shot] = 0.0
                order.append(shot)
            per_shot[shot] += span
            print(f"  {shot}  {spoken:5.2f}s +{pause:.2f}  x{rate:.2f}   {text[:52]}")

    # One file per shot as well as the whole track. The cut is assembled shot
    # by shot, so a bad read costs one shot to redo rather than the lot.
    for shot, files in shot_files.items():
        sl = os.path.join(OUT, f"shot-{shot}.txt")
        with open(sl, "w") as fh:
            for f in files:
                fh.write(f"file '{f}'\n")
        subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", sl,
                        "-ar", "48000", "-ac", "1",
                        os.path.join(shots_dir, f"{shot}.wav")],
                       check=True, stdout=subprocess.DEVNULL,
                       stderr=subprocess.DEVNULL)

    full = os.path.join(HERE, "narration.wav")
    subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", listing,
                    "-ar", "48000", "-ac", "1", full],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    print("\n  shot durations - copy these into assemble.sh:")
    at = 0.0
    for shot in order:
        print(f"    {shot:>4}  {per_shot[shot]:6.2f}s   (starts {at:6.2f}s)")
        at += per_shot[shot]

    m, s = divmod(total, 60)
    print(f"\n  TOTAL: {int(m)}:{s:04.1f}")
    if total > 300:
        print("  *** OVER the 5 minute hackathon limit ***")
    print(f"  wrote {full}  ({duration(full):.1f}s)")


if __name__ == "__main__":
    main()
