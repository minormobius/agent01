#!/usr/bin/env bash
# Run at the repository root. "owner" adds original all-pairs numerical estimates.
set -euo pipefail
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
d=$(cd "$(dirname "$0")" && pwd)
c=$d/../c-e446a0a837c57
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
pin=6a0f784a710f3ffe67306c6751212eae01eec90f
git archive "$pin" seven | tar -x -C "$work"
lab=$work/seven/lab
(cd "$work"; node seven/seven.selftest.mjs; node seven/papers/p1/test/ledger.selftest.mjs)
python3 "$c/exact.py" "$lab" > "$work/exact.json"
cmp "$work/exact.json" "$c/exact.json"
echo "Exact shadow and certificate match pass C"
if [[ ${1:-} == owner ]]; then
    (cd "$lab"; python3 sos_check.py; python3 shadow_exact.py)
    flags=(--pairs)
else
    flags=()
fi
for key in 128 near; do
    out=owner9
    if [[ $key == near ]]; then out=near9; fi
    (cd "$lab"; python3 circle.py plain --load "sheets/circle_d4_$key.npz" \
        --layers 9 --angle 0.3 --sheet "$work/$out.json" "${flags[@]}")
done
python3 "$d/ramps.py" "$work" "$work" > "$work/ramps.json"
python3 "$d/draft.py" "$work" "$work" > "$work/draft.json"
bash "$d/verify.sh" "$work" > "$work/gaps.jsonl"
python3 - "$d" "$work" <<'PY'
import sys, math, json
from pathlib import Path
d,w=map(Path,sys.argv[1:])
def check(x,y):
    if isinstance(x,dict):
        assert x.keys()==y.keys()
        for k in x:check(x[k],y[k])
    elif isinstance(x,list):
        assert len(x)==len(y)
        for i,j in zip(x,y):check(i,j)
    elif isinstance(x,float):
        assert math.isclose(x,y,abs_tol=1e-11,rel_tol=1e-9),(x,y)
    else:
        assert x==y,(x,y)
check(json.loads((d/'draft.json').read_text()), json.loads((w/'draft.json').read_text()))
check(json.loads((d/'ramps.json').read_text()), json.loads((w/'ramps.json').read_text()))
expected=[json.loads(x) for x in (d/'gaps.jsonl').read_text().splitlines()]
got=[json.loads(x) for x in (w/'gaps.jsonl').read_text().splitlines()]
assert len(expected)==len(got)==14
for k,(a,b) in enumerate(zip(expected,got)):
    for key in ['n','V','E','F','hinges','cones','lower']:
        assert a[key]==b[key]
    precision=4 if k<7 else 2
    fmt=f'.{precision}g'
    assert format(a['upper'],fmt)==format(b['upper'],fmt)
    print('128' if k<7 else 'near',b['n'],b['lower'],b['upper'])
print("All 14 independent gaps and draft checks agree")
PY
