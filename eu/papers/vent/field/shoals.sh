#!/bin/bash
set -euo pipefail
jobs=3
p=()
for ((i=0;i<jobs;i++)); do node shoals.mjs "$i" "$jobs" & p+=($!);done
for pid in "${p[@]}";do wait "$pid";done
awk 'FNR==1&&NR!=1{next}1' batch-{0,1,2}.csv > shoals.csv
rm batch-{0,1,2}.csv
