#!/usr/bin/env bash
# Run from an empty output directory. Use the original scripts by absolute path.
set -euo pipefail
dir="$(cd "$(dirname "$0")" && pwd)"
export dir
printf '%s\n' 'quiet 9031' 'storm 9031' 'quiet 11983' 'storm 11983' | xargs -P4 -n2 node "$dir/run.mjs"
printf '%s\n' 'isolate quiet' 'isolate storm' 'age old' 'age warm' 'age cross' 'age tower' 'age inward' 'century old' 'century tower' 'century cross' 'century inward' 'century open' | xargs -P4 -n2 bash -c 'node "$dir/$1.mjs" "$2"' _
node "$dir/sources.mjs"
python3 "$dir/pack.py" .
