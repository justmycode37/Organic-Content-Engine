#!/bin/zsh
# renderslot.sh <command...> : run CPU/memory-heavy work in the ONE machine-wide slot, FIRST COME FIRST SERVED.
# Covers renders, ships, and any ffmpeg transcode, footage cut or 4K decode longer than a single-frame grab.
# Owner rule (2026-12-19): one heavy job at a time, nice 10, ffmpeg at most 4 threads (-threads 4), keep about 2 of the 10 cores free.
# Fairness: each waiter takes a timestamped ticket in locks/queue. Only the oldest live ticket may take the slot,
# and a finishing job hands the slot directly to the next ticket, so nobody can jump the queue.
zmodload zsh/datetime
L=~/.cache/mots-tools/locks; Q=$L/queue; mkdir -p $Q
T=$Q/$(printf '%.6f' $EPOCHREALTIME)-$$
print -r -- "$PWD :: $*" > $T
nexthead() { local t p; for t in $Q/*(N); do p=${t##*-}; if kill -0 $p 2>/dev/null; then print $p; return; else rm -f $t; fi; done }
cleanup() {
  rm -f $T
  if [ "$(cat $L/slot1/pid 2>/dev/null)" = "$$" ]; then
    local n=$(nexthead); if [ -n "$n" ]; then print $n > $L/slot1/pid; else rm -rf $L/slot1; fi
  fi
}
trap cleanup EXIT; trap 'exit 143' INT TERM HUP
while true; do
  [ "$(cat $L/slot1/pid 2>/dev/null)" = "$$" ] && break                       # slot handed to me
  if [ -d $L/slot1 ]; then p=$(cat $L/slot1/pid 2>/dev/null)
    [ -n "$p" ] && ! kill -0 $p 2>/dev/null && rm -rf $L/slot1                  # stale holder
  fi
  if [ "$(nexthead)" = "$$" ] && mkdir $L/slot1 2>/dev/null; then print $$ > $L/slot1/pid; break; fi
  sleep 10
done
rm -f $T
nice -n 10 "$@"; rc=$?
exit $rc
