#!/bin/zsh
# renderslot.sh <command...> : run a render/ship command in one of two shared slots so parallel episode builders don't overload the machine.
L=~/.cache/mots-tools/locks; mkdir -p $L
while true; do
  for s in 1 2; do
    if mkdir $L/slot$s 2>/dev/null; then
      echo $$ > $L/slot$s/pid
      trap "rm -rf $L/slot$s" EXIT INT TERM
      "$@"; rc=$?
      rm -rf $L/slot$s; exit $rc
    elif [ -f $L/slot$s/pid ] && ! kill -0 $(cat $L/slot$s/pid) 2>/dev/null; then rm -rf $L/slot$s
    fi
  done
  sleep 20
done
