#!/bin/zsh
# Real-footage clips for "Dimorphos: The Asteroid We Hit" (cold open, ch08, ch18, ch20).
# Downloads the public sources once into ~/.cache/mots-tools/dimorphos/dl-vid, then writes
# graded 1280x720 24 fps clips with an on-screen credit into <work>/clip-*.mp4.
#   zsh scripts/sky-dimorphos-footage.sh ../artifacts/mysteries-of-the-sky/dimorphos/work
set -e
WORK=${1:?work dir}
SRC=~/.cache/mots-tools/dimorphos/dl-vid
HERA=~/.cache/mots-tools/dimorphos/dl-hera
MARS=~/.cache/mots-tools/dimorphos/dl-mars
mkdir -p $SRC $WORK
UA='MysteriesOfTheSky/1.0 (educational video)'
fetch() { # name url
  [ -s $SRC/$1 ] && return
  for i in 1 2 3 4; do curl -fsS -m 180 -A "$UA" -o $SRC/$1.part "$2" </dev/null && mv $SRC/$1.part $SRC/$1 && return; sleep 5; done
  echo "download failed: $1" >&2; exit 1
}
C=https://upload.wikimedia.org/wikipedia/commons
fetch stab.webm "$C/6/68/Dart_impact_replay_stabilized.webm"
fetch luke.webm "$C/6/6b/LICIACube_video_-_Farnham_et_al._2024_Fig_2.webm"
fetch hubble.ogg "$C/b/bb/DARTejectavideo-Hubble.ogg"
# ESA, CC BY-SA 3.0 IGO (Commons file ESA508202): Hera AFC images of the Mars flyby, colourised.
[ -s $MARS/marsflyby.webm ] || { mkdir -p $MARS; curl -fsS -m 600 -A "$UA" -o $MARS/marsflyby.webm "$C/6/69/Hera%27s_Mars_flyby_-_Asteroid_Framing_Camera_%28colourised%29_ESA508202.webm"; }
[ -s $HERA/southgif.gif ] && [ -s $HERA/shadowvid.gif ] || { echo "Hera GIFs missing in $HERA (ESA Hera releases of 14 Nov and 14 Dec 2026)" >&2; exit 1; }

# Grey footage onto the channel's dusk ramp: plum/wine shadows, warm cream highlights.
GRADE="format=rgb24,hue=s=0,curves=r='0/0.05 0.45/0.44 1/0.975':g='0/0.035 0.45/0.27 1/0.94':b='0/0.1 0.45/0.31 1/0.915'"
caption() { # out.png text
  python3 -I - "$1" "$2" <<'EOF'
import sys
from PIL import Image, ImageDraw, ImageFont
out, text = sys.argv[1], sys.argv[2]
W, H = 1280, 720
im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
px = im.load()
for y in range(H - 200, H):  # scrim under the credit, dark enough over sunlit boulders
    a = int(215 * ((y - (H - 200)) / 200) ** 1.2)
    for x in range(W):
        px[x, y] = (13, 10, 30, a)
d = ImageDraw.Draw(im)
f = ImageFont.truetype('/System/Library/Fonts/HelveticaNeue.ttc', 18)
d.text((104, 636 - 18), text, font=f, fill=(201, 185, 221, 235))
im.save(out)
EOF
}
clip() { # name input-args... -- filter caption
  local name=$1; shift
  local args=()
  while [ "$1" != "--" ]; do args+=("$1"); shift; done; shift
  local filter=$1 text=$2
  caption $WORK/cap-$name.png "$text"
  ffmpeg -v error -threads 4 -y "${args[@]}" -i $WORK/cap-$name.png -filter_complex "[0:v]$filter,$GRADE,fps=24,format=yuv420p[v];[v][1:v]overlay=0:0,format=yuv420p" \
    -an -c:v libx264 -threads 4 -preset slow -crf 16 -pix_fmt yuv420p -r 24 $WORK/clip-$name.mp4
  echo "clip-$name.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 $WORK/clip-$name.mp4)s"
}
PAD="scale=-2:720:flags=lanczos,pad=1280:720:(ow-iw)/2:0:black"
DCROP="crop=1080:608:420:236,scale=1280:720:flags=lanczos"
# 1 · DRACO, the last seconds compressed: Dimorphos grows until it fills the frame (3.5 s).
#     The Thumbnail A frame (replay 28.6 s) lands at about 2.6 s.
clip dracoA -ss 20 -t 10.6 -i $SRC/stab.webm -- "setpts=PTS*3.5/10.6,$DCROP" "DART’s DRACO camera, final approach, 26 September 2022 (sped up) · NASA/Johns Hopkins APL"
# 2 · LICIACube LUKE, 29 s onward after impact (time labels cropped), slowed (1.8 s)
clip luke -t 0.9 -i $SRC/luke.webm -- "setpts=PTS*1.8/0.9,scale=1280:-2:flags=lanczos,crop=1280:720:0:170" "LICIACube LUKE, seconds after impact · ASI/NASA; sequence Farnham et al. 2025, CC BY 4.0"
# 3 · Hera's framing camera, the pair turning, 13 November 2026 (labels cropped, sped up ×3)
clip heraSpin -i $HERA/southgif.gif -- "crop=800:730:0:70,setpts=PTS/3,$PAD" "Hera framing camera, November 2026 (sped up) · ESA"
# 5 · Hubble, ejecta over the following days (timestamps cropped, ×4; the fade at the very end is cut)
clip hubble -t 18.6 -i $SRC/hubble.ogg -- "crop=1600:900:120:150,setpts=PTS/4,scale=1280:720:flags=lanczos" "Hubble, 26 September – 11 October 2022 (sped up) · NASA, ESA, STScI, J.-Y. Li (PSI), J. DePasquale (STScI)"
# 6 · Hera, Dimorphos' shadow crossing Didymos, December 2026 (blended between frames)
clip shadow -i $HERA/shadowvid.gif -- "setpts=PTS*0.33,framerate=fps=24:interp_start=0:interp_end=255,$PAD" "Hera framing camera, Dimorphos’ shadow on Didymos, December 2026 · ESA"
# 6b · the same sequence, slower, for chapter 20 (about 8 s)
clip shadowSlow -i $HERA/shadowvid.gif -- "setpts=PTS*0.75,framerate=fps=24:interp_start=0:interp_end=255,$PAD" "Hera framing camera, the little moon’s shadow sliding across Didymos, December 2026 · ESA"
# 7 · DRACO, the approach for ch08 at real time (6.5 s)
clip dracoC -ss 23.5 -t 6.5 -i $SRC/stab.webm -- "$DCROP" "DART’s DRACO camera, the last seconds of approach · NASA/Johns Hopkins APL"
# 8 · Hera's Mars flyby, 12 March 2025 (ESA, colourised; data overlays cropped away). 4K is scaled down first.
MCROP="crop=1920:1080:960:600,scale=1280:720:flags=lanczos"
MC="Hera framing camera, Mars flyby, 12 March 2025 (colourised, sped up) · ESA, CC BY-SA 3.0 IGO"
clip marsA -ss 4 -t 10 -i $MARS/marsflyby.webm -- "$MCROP,setpts=PTS/1.2" "$MC"
clip marsB -ss 70 -t 9 -i $MARS/marsflyby.webm -- "$MCROP" "Hera framing camera: Deimos in front of Mars, 12 March 2025 (colourised) · ESA, CC BY-SA 3.0 IGO"
clip marsC -ss 86 -t 14 -i $MARS/marsflyby.webm -- "$MCROP,setpts=PTS/1.75" "$MC"
