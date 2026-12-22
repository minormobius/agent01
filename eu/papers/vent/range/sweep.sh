#!/bin/bash
set -euo pipefail
out=$(realpath "$1")
jobs=4
for ((i=0;i<jobs;i++));do
  node run.mjs "$out" "$i" "$jobs" >"$out/log$i" & p[i]=$!
done
for pid in "${p[@]}";do wait "$pid";done
awk 'FNR==1&&NR!=1{next}1' "$out"/block{0,1,2,3}.csv > runs.csv
wc -l runs.csv
