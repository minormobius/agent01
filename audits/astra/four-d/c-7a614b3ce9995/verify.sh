#!/usr/bin/env bash
# Inputs are the disks written by draft.py in the supplied work directory.
set -euo pipefail
c=$(cd "$(dirname "$0")/../c-e446a0a837c57" && pwd)
w=$1
series() {
    local key=$1 depth
    shift
    for depth in {3..9}; do
        node "$c/sheets.mjs" "$w/disk-$key-$depth.json" "$depth" "$1"
        shift
    done
}
# Lower rounding boundaries for the values requested on the audit sheet.
series 128 1.5575e-3 5.7055e-4 2.6145e-5 1.3975e-5 4.8565e-6 1.9785e-6 1.0105e-6 > "$w/128.jsonl" &
pid=$!
series near 7.05e-4 7.05e-4 2.65e-5 4.25e-6 2.25e-7 8.45e-8 3.85e-8 > "$w/near.jsonl"
wait "$pid"
cat "$w/128.jsonl" "$w/near.jsonl"
