#!/usr/bin/env bash
# Run from a minormobius/agent01 clone. All paper generation is in temporary extracts.
set -euo pipefail
kit=$(cd "$(dirname "$0")" && pwd)
asked=48f73aa29e169c2a460ee3d737015b12cb046f67
release=a012ec63a74ede3c4ec09c293adb34b4881a7f4e
data=b2e84272615618582a0b9b8abeda3b07aceff508
audit=b85bbd212d2ef3dd197fb794b2a45b98ddcce944
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
cd "$(git rev-parse --show-toplevel)"
for pin in "$asked" "$release" "$data" "$audit"; do
    git cat-file -e "$pin^{commit}" 2>/dev/null || git fetch --no-tags --filter=blob:none --depth=1 origin "$pin"
done
work=$(mktemp -d)
echo "Detailed results in $work"
mkdir "$work/runs"
mapfile -t files < "$kit/star-files.txt"
test "${#files[@]}" -eq 192
git archive "$data" "${files[@]}" | tar -xf - -C "$work/runs"
inputs=$work/runs/tmp/atom4-mainseq
git archive "$audit" audits/astra/four-d/c-0529ffcffbde3 | tar -xf - -C "$work"
prior=$work/audits/astra/four-d/c-0529ffcffbde3
p=four/papers/p2
test "$(git rev-parse "$asked:$p/data")" = "$(git rev-parse "$release:$p/data")"
python3 "$kit/threshold.py" > "$work/threshold.json"
for pin in "$asked" "$release"; do
    src=$work/$pin
    mkdir "$src"
    git archive "$pin" four/atom/js four/atom/tools four/fusion/js four/fusion/tools \
      four/fusion/{eps4.json,data4.js,reaclib.js,stages4.js,qbound4.json} \
      four/compare/data.js four/papers/p3/data/he3gap4.json "$p" | tar -xf - -C "$src"
    python3 "$kit/review.py" "$src" "$inputs" "$prior" "$work/$pin-rows.json" > "$work/$pin.json"
    (
      cd "$src"
      cp "$p/data/cores4.json" "$src/census"
      cp "$p/figures/ending.svg" "$src/figure"
      node four/fusion/tools/cores4.mjs "$inputs" criterion=ledoux > "$work/$pin-cores.log"
      cmp census "$p/data/cores4.json"
      node "$p/figures/ending.mjs"
      cmp figure "$p/figures/ending.svg"
      node "$p/build.mjs" --check
    )
done
cmp "$work/$asked-rows.json" "$work/$release-rows.json"
cmp "$work/$asked.json" "$work/$release.json"
python3 "$kit/check.py" "$work" "$release" "${1:-}"
if [[ ${1:-} == full ]]; then
    node "$prior/source.mjs" "$work/$release" "$work/inputs.json" replay
    python3 - "$prior/inputs.json" "$work/inputs.json" <<'PY'
import json,sys
a,b=(json.load(open(x)) for x in sys.argv[1:])
assert a.keys()==b.keys() and [k for k in a if a[k]!=b[k]]==['cores']
print('Original A10 probes matched. Only the core census changed.')
PY
    bash "$prior/reproduce.sh"
fi
