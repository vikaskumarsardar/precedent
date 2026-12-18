#!/usr/bin/env bash
# Cut the finished video.
#
#   ./assemble.sh
#
# Generated scenes come from out/*.mp4 and are already exactly the right
# length, because render.mjs filmed them to the measured narration. The OBS
# captures are trimmed and framed here, since where the good part of a take
# starts is only knowable after watching it.
#
# Everything is re-encoded to identical parameters before concatenation. The
# concat demuxer will happily join clips that disagree about pixel format or
# frame rate and produce a file that plays correctly in exactly one player.
set -euo pipefail
cd "$(dirname "$0")"

W=1920; H=1080; FPS=30
WORK=".cut"
BG=0x0D1117
FONT="/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
[ -f "$FONT" ] || FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

# ---- framing presets for screen capture --------------------------------
# FULL strips the GNOME bar, the browser tab strip and the desktop dock, and
# keeps the address bar - the part that proves this is a real Jira site and
# not a mock. The tab titles and the dock full of unrelated apps are nobody's
# business and add nothing.
FULL="crop=1846:1012:72:68"
# PANEL pushes into the right-hand column. Without this the evidence badges
# are about eleven pixels tall, which survives neither YouTube's encoder nor
# a judge watching in a small window. The whole argument is in that text, so
# it has to be legible.
#
# Every one of these boxes starts high enough to include the panel or agent
# HEADER. A tight crop on the answer alone reads beautifully and proves
# nothing: the viewer cannot tell whether they are looking at Rovo or at
# Precedent, which is the only thing shots 8 and 9 exist to show. The header
# is the evidence, not decoration.
PANEL="crop=516:552:1376:224"
# ENGS-1 is a Jira Service Management issue, whose right-hand column starts
# higher up the page than a software issue's, so its panel needs its own box.
PANEL_JSM="crop=512:440:1378:230"
# The Rovo chat panel, wide state. Shots 8 and 9 use the SAME box: they are
# an A/B, and if the framing differs the picture is doing work the evidence
# is not. The box includes the agent name in the header - "Rovo" on one side,
# "Precedent" on the other - because that single word is the entire
# difference being claimed. This box holds the three issues Rovo
# surfaced, its own "I could not verify an earlier same-defect precedent",
# and the JQL it ran - which is the whole point of the A/B, since that query
# searches the words "password" and "security" and MOBL-36 contains neither.
ROVO="crop=760:624:1152:176"

# ---- the cut -----------------------------------------------------------
# Durations are the measured narration line plus its gap, from build-voice.py.
# Do not change them without re-running that script: the pictures are cut to
# the voice, and the voice is what the viewer is actually following.
#
# Fields: name | source | duration | in-point | extra filter
SEGMENTS=(
  "s01 | out/s01.mp4           |  5.24 | 0    |"
  "s02 | out/s02.mp4           |  4.49 | 0    |"
  "s03 | out/s03.mp4           |  4.75 | 0    |"
  # Shot 4 is two beats from one take: establish that this is real Jira, then
  # push in so the badges can be read.
  "s04a| raw/panel-mobl8.mp4   |  3.96 | 7.0  | $FULL"
  "s04b| raw/panel-mobl8.mp4   |  7.16 | 17.0 | $PANEL"
  "s05 | raw/panel-engs1.mp4   |  8.57 | ${IN_ENGS1:-18.0} | $PANEL_JSM"
  "s06 | out/s06.mp4           | 18.22 | 0    |"
  "s07 | out/s07.mp4           |  5.66 | 0    |"
  "s08 | raw/rovo-without.mp4  | 12.76 | ${IN_WITHOUT:-77.0} | $ROVO"
  "s09 | raw/rovo-with.mp4     |  8.59 | ${IN_WITH:-2.3}  | $ROVO"
  "s9b | out/s9b.mp4           | 14.46 | 0    |"
  "s10 | out/s10.mp4           |  6.10 | 0    |"
)
# Which segments are real screen capture. Only these get the honesty chip.
# If this list ever drifts from the truth, the chip is worse than useless.
REAL="s04a s04b s05 s08 s09"

trim() { echo "$1" | sed 's/^ *//; s/ *$//'; }

# OBS writes .mkv while recording and only remuxes to the name you typed if you
# ask it to, so a clip asked for as panel-mobl8.mp4 lands as
# panel-mobl8.mp4.mkv. Take the file however it arrives rather than making
# anyone rename things.
resolve() {
  local want="$1"
  for cand in "$want" "$want.mkv" "${want%.*}.mkv" "${want%.*}.mp4"; do
    [ -f "$cand" ] && { echo "$cand"; return 0; }
  done
  echo "$want"; return 1
}

# ---- check the footage is there ---------------------------------------
missing=0
for seg in "${SEGMENTS[@]}"; do
  IFS='|' read -r _ src _ _ _ <<<"$seg"
  src=$(trim "$src")
  resolve "$src" >/dev/null || { echo "missing: $src"; missing=1; }
done
if [ "$missing" = 1 ]; then
  echo
  echo "Record the remaining OBS clips into raw/ - see SCRIPT.md for the shot list."
  exit 1
fi

rm -rf "$WORK"; mkdir -p "$WORK"

# ---- normalise every segment to identical parameters -------------------
list="$WORK/concat.txt"
: > "$list"
for seg in "${SEGMENTS[@]}"; do
  IFS='|' read -r name src dur in extra <<<"$seg"
  name=$(trim "$name"); src=$(resolve "$(trim "$src")")
  dur=$(trim "$dur");   in=$(trim "$in");  extra=$(trim "$extra")

  pre=""
  [ -n "$extra" ] && pre="${extra},"

  chip=""
  case " $REAL " in *" $name "*)
    # The honesty label. A plate behind it, because thin white text over a
    # bright Jira panel is unreadable at YouTube's bitrate.
    # Bottom left. Top right collides with the browser's address bar once the
    # tab strip is cropped away, and bottom right is where Jira parks its
    # floating button.
    chip=",drawbox=x=34:y=ih-86:w=436:h=52:color=black@0.62:t=fill\
,drawtext=fontfile=${FONT}:text='Real recording · unedited'\
:x=52:y=h-71:fontsize=25:fontcolor=white@0.92"
  ;; esac

  ffmpeg -nostdin -y -loglevel error \
    -ss "$in" -i "$src" -t "$dur" \
    -vf "${pre}scale=${W}:${H}:force_original_aspect_ratio=decrease\
,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=${BG},fps=${FPS},setsar=1${chip}" \
    -an -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
    "$WORK/$name.mp4"
  echo "file '$name.mp4'" >> "$list"
  printf '  %-5s %6ss  from %ss  %s\n' "$name" "$dur" "$in" "$src"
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
