#!/bin/bash
# one seed at a time, 3 arms x 4 shards each
cd "$(dirname "$0")"
for r in ${@:-5 6 7 8 9 10 11 12 13 14}; do
  for a in coord perm seed; do for k in 0 1 2 3; do node run.mjs $a $k 4 $r & done; done; wait
  echo "r=$r done $(date -u +%H:%M:%S)" >> progress.txt
done
