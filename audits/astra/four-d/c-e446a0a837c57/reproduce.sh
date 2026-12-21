#!/usr/bin/env bash
# Run from the audit checkout at repo root, with the reviewed commit available locally.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
d=audits/astra/four-d/c-e446a0a837c57
owner=2eb2f74aedf5353e2962b75c9efd57c773639773
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git archive "$owner" seven/lab | tar -x -C "$work"
lab=$work/seven/lab
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
python3 "$d/exact.py" "$lab" | tee "$work/exact.json"
cmp "$d/exact.json" "$work/exact.json"
python3 "$d/probes.py" "$lab"
python3 "$d/trial.py" "$lab" "$work/replay.npz"
# Only the mesh generation calls the paper's code. Check the output independently.
(cd "$lab" && python3 circle.py plain --load "$work/replay.npz" --layers 8 --sheet "$work/replay.json")
node "$d/sheets.mjs" "$work/replay.json" 8 3.03e-8
