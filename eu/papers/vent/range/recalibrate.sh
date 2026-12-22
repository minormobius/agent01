#!/bin/bash
set -euo pipefail
out=$(realpath "$1")
python prepare.py "$out"
for gain in 10 100; do
 (
 cd "$out/$gain/papers/vent/field"
 for i in 0 1 2;do node calibrate.mjs "$i" > "progress-$i" & p[i]=$!;done
 for i in 0 1 2;do wait "${p[i]}";done
 node calibrate.mjs merge
 echo "$gain× complete"
 )
done
