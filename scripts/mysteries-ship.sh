#!/bin/zsh
# ship.sh <slug> "<Title>" <thumb-seconds-into-video-01> : score, finish, export to Ready to Post, copy for review
# REV=r2 (default r1) picks the review copy reviews/$REV/$REV.mp4, so a revision never overwrites r1.
# A designed Thumbnail A already in Ready to Post is kept; the plain frame always goes to work/thumb-frame.png.
set -e
setopt pipefail
SLUG=$1; N=$2; TS=$3
W=artifacts/mysteries-of-the-sky/$SLUG/work
T=$(for f in $W/video-*.mp4; do ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 $f; done | awk '{s+=$1} END {printf "%.3f", s/24}')
swift scripts/mysteries-s2-score.swift $W/score.caf $T 2>&1 | { grep -v -i -e interleaved -e zshenv || true; } | tail -1
python3 scripts/mysteries-s2-finish.py $W $SLUG 2>&1 | { grep -v zshenv || true; } | tail -1
D="$HOME/Movies/Mysteries of the Sky/Ready to Post/$N"; mkdir -p "$D"
ffmpeg -v error -y -ss $TS -i $W/video-01.mp4 -frames:v 1 $W/thumb-frame.png
[ -f "$D/$N - Thumbnail.png" ] || cp $W/thumb-frame.png "$D/$N - Thumbnail.png"
ffmpeg -v error -y -i "artifacts/mysteries-of-the-sky/$SLUG/$N.mp4" -map 0 -threads 4 -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a copy -c:s copy -map_metadata 0 -map_chapters 0 -movflags +faststart "$D/$N.mp4"
REV=${REV:-r1}; mkdir -p artifacts/mysteries-of-the-sky/$SLUG/reviews/$REV; ln -f "$D/$N.mp4" artifacts/mysteries-of-the-sky/$SLUG/reviews/$REV/$REV.mp4  # hard link to the master: no extra disk
ffprobe -v error -show_entries format=duration -of csv=p=0 "$D/$N.mp4"
