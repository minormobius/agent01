#!/usr/bin/env bash
# bash run.sh check|ring|cities|all
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
repo=$(git -C "$here" rev-parse --show-toplevel)
mode=${1:-check}
case $mode in check|ring|cities|all) ;; *) echo 'use check, ring, cities or all' >&2;exit 2 ;; esac
sourceRev=deb690933d88032ea5316201c4378eb1dd926208
ringRev=fcea4ea5a31d783c2499a15f690da7c89f9bd1e6
W=$(mktemp -d)
echo "Audit working directory $W"
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=${OMP_NUM_THREADS:-2}
mkdir -p "$W/src" "$W/old" "$W/run"
fetch_rev(){
  if ! git -C "$repo" cat-file -e "$1^{commit}" 2>/dev/null; then
    git -C "$repo" fetch --no-tags --filter=blob:none --depth=1 origin "$1"
  fi
}
fetch_rev "$sourceRev"
git -C "$repo" archive "$sourceRev" ana/dice/js ana/dice/tools/{mfdring,record}.mjs \
  ana/papers/p1/data/{mfd-theory.json,runs/{fourway,robust,microland-a1,blocks60-a1,blocks120-a1,mfdring}.json} \
  | tar -x -C "$W/src"
cd "$W/run"
cp "$here"/*.{mjs,cpp,py} .
cp "$here"/{events.jsonl,windows.jsonl,equal.jsonl,assignment.csv,demand.csv,paired.csv,wave.csv,worker_probe.json} .
python geometry.py > geometry.json
if [[ $mode == cities || $mode == all ]]; then
  node inputs.mjs "$W/src" > "$W/land"
  g++ -std=c++17 -O3 -fopenmp assign.cpp -o "$W/assign"
  "$W/assign" < "$W/land" > assignment.csv
  node events.mjs "$W/src" "${WORKERS:-3}" > "$W/events"
  python ordered.py "$W/events" > events.jsonl
  node equal_demand.mjs "$W/src" events.jsonl > equal.jsonl
  node demand.mjs "$W/src" > demand.csv
  node paired.mjs "$W/src" > paired.csv
fi
if [[ $mode == ring || $mode == all ]]; then
  fetch_rev "$ringRev"
  git -C "$repo" archive "$ringRev" ana/dice/js | tar -x -C "$W/old"
  "${NODE22:-node}" worker_probe.mjs "$W/src" > worker_probe.json
  "${NODE22:-node}" ring.mjs "$W/old" "${WORKERS:-3}" > "$W/windows"
  python ordered.py "$W/windows" > windows.jsonl
  g++ -std=c++17 -O3 wave.cpp -o "$W/wave"
  python calibration.py windows.jsonl | "$W/wave" > wave.csv
fi
python cities.py "$W/src"
python check_ring.py "$W/src"
node cuts_replay.mjs "$W/src" > cuts_replay.json
if [[ $mode == check ]]; then
  for f in geometry.json lights.csv storage.csv curve.csv theory.json checks.json cuts_replay.json; do
    if ! cmp -s "$here/$f" "$f"; then echo "Inspect numeric or formatting differences in $W/run/$f"; fi
  done
fi
