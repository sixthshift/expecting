#!/bin/sh
# usage: next.sh <done NN> "<result>" <next NN>
cd "$(dirname "$0")"
sed -i "s/^- batch-$1 (\([0-9]*\)): running.*/- batch-$1 (\1): done 2026-12-12 ($2)/; s/^- batch-$3 (\([0-9]*\)): not started/- batch-$3 (\1): running/" STATUS.md
grep -c ": done" STATUS.md
