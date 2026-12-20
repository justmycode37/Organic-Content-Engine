#!/bin/zsh
# renderslot.sh <command...> : run CPU/memory-heavy work in the shared machine-wide heavy-work slots, FIRST COME FIRST SERVED.
# Covers renders, ships, and any ffmpeg transcode, footage cut or 4K decode longer than a single-frame grab.
# Owner rules (2026-12-19/20): at most 2 heavy jobs at once (MOTS_SLOTS, default 2), each at nice 10,
# ffmpeg at most 4 threads (-threads 4); stay around 8 of the 10 cores so the Mac stays usable.
# Fairness: each waiter takes a timestamped ticket in locks/queue; only the oldest live ticket may take a free slot,
# so nobody can jump the queue. Silicon Footnote's render-any.sh uses this same script.
zmodload zsh/datetime
L=~/.cache/mots-tools/locks; Q=$L/queue; mkdir -p $Q
N=${MOTS_SLOTS:-2}
T=$Q/$(printf '%.6f' $EPOCHREALTIME)-$$
print -r -- "$PWD :: $*" > $T
MY=""
nexthead() { local t p; for t in $Q/*(N); do p=${t##*-}; if kill -0 $p 2>/dev/null; then print $p; return; else rm -f $t; fi; done }
cleanup() { rm -f $T; [ -n "$MY" ] && [ "$(cat $L/$MY/pid 2>/dev/null)" = "$$" ] && rm -rf $L/$MY }
trap cleanup EXIT; trap 'exit 143' INT TERM HUP
while [ -z "$MY" ]; do
  for i in $(seq 1 $N); do                                                     # clear stale holders
    [ "$(cat $L/slot$i/pid 2>/dev/null)" = "$$" ] && { MY=slot$i; break; }      # slot handed to me (older script versions hand over)
    if [ -d $L/slot$i ]; then p=$(cat $L/slot$i/pid 2>/dev/null)
      [ -n "$p" ] && ! kill -0 $p 2>/dev/null && rm -rf $L/slot$i
    fi
  done
  freegb=$(df -g / | awk 'NR==2{print $4}')
  if [ -z "$MY" ] && [ "${freegb:-0}" -lt "${MOTS_MIN_FREE_GB:-5}" ]; then   # disk gate: don't start heavy work below 5 GB free
    [ -z "$warned" ] && { print -u2 "renderslot: only ${freegb} GB free (< ${MOTS_MIN_FREE_GB:-5} GB) - waiting for disk space"; warned=1 }
    sleep 30; continue
  fi
  if [ -z "$MY" ] && [ "$(nexthead)" = "$$" ]; then
    for i in $(seq 1 $N); do
      if mkdir $L/slot$i 2>/dev/null; then print $$ > $L/slot$i/pid; MY=slot$i; break; fi
    done
  fi
  [ -z "$MY" ] && sleep 10
done
rm -f $T
nice -n 10 "$@"; rc=$?
exit $rc
