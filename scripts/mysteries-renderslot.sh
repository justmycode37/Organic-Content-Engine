#!/bin/zsh
# renderslot.sh <command...> : run CPU/memory-heavy work in ONE shared machine-wide slot, so heavy jobs run in series.
# Covers renders, ships, and any ffmpeg transcode, footage cut or 4K decode longer than a single-frame grab.
# The owner wants the Mac kept usable: one heavy job at a time, at low priority (nice 10),
# with ffmpeg kept to at most 4 threads (pass -threads 4), leaving at least 2 of the 10 cores free.
L=~/.cache/mots-tools/locks; mkdir -p $L
SLOTS=(${(s: :)${MOTS_SLOTS:-1}})
while true; do
  for s in $SLOTS; do
    if mkdir $L/slot$s 2>/dev/null; then
      echo $$ > $L/slot$s/pid
      trap "rm -rf $L/slot$s" EXIT INT TERM
      nice -n 10 "$@"; rc=$?
      rm -rf $L/slot$s; exit $rc
    elif [ -f $L/slot$s/pid ] && ! kill -0 $(cat $L/slot$s/pid) 2>/dev/null; then rm -rf $L/slot$s
    fi
  done
  sleep 15
done
