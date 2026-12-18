#!/usr/bin/env bash
# Cut the finished video.
#
#   ./assemble.sh
#
# Generated scenes come from out/*.mp4 and are already exactly the right
# length, because render.mjs filmed them to the measured narration. The OBS
# captures are trimmed here, since where the good part of a take starts is
# only knowable after watching it. Adjust the IN= values below.
#
# Everything is re-encoded to identical parameters before concatenation. The
# concat demuxer will happily join clips that disagree about pixel format or
# frame rate and produce a file that plays correctly in exactly one player.
set -euo pipefail
cd "$(dirname "$0")"

W=1920; H=1080; FPS=30
WORK=".cut"
FONT="/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
[ -f "$FONT" ] || FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

# ---- the cut -----------------------------------------------------------
# Durations are the measured narration line plus its gap, from build-voice.py.
# Do not change them without re-running that script: the pictures are cut to
# the voice, and the voice is the thing the viewer is actually following.
#
#   name  source-file           duration  in-point
SEGMENTS=(
  "s01  out/s01.mp4             4.24   0"
  "s02  out/s02.mp4             3.71   0"
  "s03  out/s03.mp4             5.10   0"
  "s04  raw/panel-mobl8.mp4     9.54   ${IN_MOBL8:-0}"
  "s05  raw/panel-engs1.mp4     6.62   ${IN_ENGS1:-0}"
  "s06  out/s06.mp4            15.09   0"
  "s07  out/s07.mp4             4.67   0"
  "s08  raw/rovo-without.mp4   10.29   ${IN_WITHOUT:-0}"
  "s09  raw/rovo-with.mp4       6.76   ${IN_WITH:-0}"
  "s9b  out/s9b.mp4            11.31   0"
  "s10  out/s10.mp4             4.42   0"
)
# Which segments are real screen capture. Only these get the honesty chip.
# If this list ever drifts from the truth, the chip is worse than useless.
REAL="s04 s05 s08 s09"

# ---- check the footage is there ---------------------------------------
missing=0
for seg in "${SEGMENTS[@]}"; do
  read -r _ src _ _ <<<"$seg"
  if [ ! -f "$src" ]; then echo "missing: $src"; missing=1; fi
done
if [ "$missing" = 1 ]; then
  echo
  echo "Record the OBS clips into raw/ first - see SCRIPT.md for the shot list."
  exit 1
fi

rm -rf "$WORK"; mkdir -p "$WORK"

# ---- normalise every segment to identical parameters -------------------
list="$WORK/concat.txt"
: > "$list"
for seg in "${SEGMENTS[@]}"; do
  read -r name src dur in <<<"$seg"
  chip=""
  case " $REAL " in *" $name "*)
    # The honesty label. A plate behind it, because thin white text over a
    # bright Jira panel is unreadable at YouTube's bitrate.
    chip=",drawbox=x=iw-470:y=34:w=436:h=52:color=black@0.62:t=fill\
,drawtext=fontfile=${FONT}:text='Real recording · unedited'\
:x=w-452:y=49:fontsize=25:fontcolor=white@0.92"
  ;; esac
  ffmpeg -nostdin -y -loglevel error \
    -ss "$in" -i "$src" -t "$dur" \
    -vf "scale=${W}:${H}:force_original_aspect_ratio=decrease\
,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=0x0D1117,fps=${FPS},setsar=1${chip}" \
    -an -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
    "$WORK/$name.mp4"
  echo "file '$name.mp4'" >> "$list"
  printf '  %-5s %5ss  %s\n' "$name" "$dur" "$src"
done

# ---- join, then lay the narration over the whole thing -----------------
ffmpeg -nostdin -y -loglevel error -f concat -safe 0 -i "$list" \
  -c copy "$WORK/silent.mp4"

ffmpeg -nostdin -y -loglevel error \
  -i "$WORK/silent.mp4" -i narration.wav \
  -c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -shortest precedent.mp4

dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 precedent.mp4)
printf '\n  wrote %s/precedent.mp4  (%.1fs)\n' "$PWD" "$dur"
awk -v d="$dur" 'BEGIN { if (d > 300) print "  *** OVER the 5 minute limit ***" }'
