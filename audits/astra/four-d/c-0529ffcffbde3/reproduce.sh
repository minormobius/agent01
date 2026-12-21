#!/usr/bin/env bash
# Run from the repo root. Optional "owner" also replays the original solver.
set -euo pipefail
d=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
export A10_EOS="$work/eos.so"
g++ -std=c++17 -O3 -shared -fPIC "$d/eos.cpp" -o "$A10_EOS"
if [[ ${1:-} == owner ]]; then
    owner=cdf882f5223ff881496c8f07e9991da2bfe69dd6
    git archive "$owner" four/atom/js four/fusion/tools/hottest4.mjs \
        four/papers/p2/data/{hottest4,cores4,collapse4,climb4}.json | tar -x -C "$work"
    node "$d/source.mjs" "$work" "$work/inputs.json" replay
    cmp "$d/inputs.json" "$work/inputs.json"
    echo "Original grid probes and inputs agree"
fi
cd "$work"
python3 "$d/peaks.py" > peaks.json
python3 "$d/checks.py" > checks.json
python3 "$d/impact.py" > impact.json
python3 - "$d" <<'PY'
import json, math, sys
from pathlib import Path

def compare(actual, saved, label):
    if isinstance(saved, dict):
        assert saved.keys() == actual.keys(), label
        for k, v in saved.items():
            compare(actual[k], v, f"{label}.{k}")
    elif isinstance(saved, list):
        assert len(saved) == len(actual), label
        for i, v in enumerate(saved):
            compare(actual[i], v, f"{label}[{i}]")
    elif isinstance(saved, float):
        assert math.isclose(saved, actual, rel_tol=5e-6, abs_tol=5e-6), (label, actual, saved)
    else:
        assert saved == actual, (label, actual, saved)

for name in ["peaks.json", "checks.json", "impact.json"]:
    result = json.loads(Path(name).read_text())
    compare(result, json.loads((Path(sys.argv[1])/name).read_text()), name)
    print(f"{name} agrees")
PY
