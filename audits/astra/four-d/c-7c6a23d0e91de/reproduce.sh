#!/usr/bin/env bash
# From this directory, supply the root of the extracted source revision.
set -euo pipefail
node layouts.mjs "$1" > layouts.txt
tmp=$(mktemp -d)
trap 'rm -f "$tmp"/part{0,1,2}; rmdir "$tmp"' EXIT
pids=()
for i in 0 1 2; do
  node probe.mjs "$1" "$i" 3 > "$tmp/part$i" &
  pids+=("$!")
done
for pid in "${pids[@]}"; do wait "$pid"; done
cat "$tmp"/part{0,1,2} > events.jsonl
python3 check.py "$1" events.jsonl > results.json
