#!/usr/bin/env bash
# Run from the repository root, with the listed Git objects available.
set -euo pipefail
d="$PWD/audits/astra/four-d/c-379d01c795acf"
work=$(mktemp -d)
echo "Working directory $work"
data="$work/data"
lab="$work/lab"
base="$work/base"
new="$work/new"
export OMP_NUM_THREADS=1
mkdir "$data" "$lab" "$base" "$new" "$work/r03" "$work/r05"
git archive 1d1fe134b1ff57398e62e771b1557667f46bb75e \
  tmp/corner12 tmp/rows1/N runs/out-{17..23} | tar -x -C "$data"
git archive 3b2dd80d22cbcbb9996feded263484ff7d2410c7:seven/lab \
  corner_box.cpp corner_true.cpp corner_row.cpp sheets/corner_box.rule sheets/corner_check.txt \
  sheets/corner_shut.check sheets/row_{V,W,E}.rule sheets/row_V.check forever/pay/rows.json | tar -x -C "$lab"
extract_screw() {
  git archive "$1:seven/lab/forever/screw" | tar -x -C "$2"
}
extract_screw 657cc13041ee7364687ace01d81c93b1dc8fe785 "$base"
extract_screw 30b4139e60e35d96304e282342d6b6f40d05ede5 "$new"
extract_screw 1940e0188b833d73990ced9448d8851c6f2c8ce7 "$work/r03"
extract_screw 49b65639bd2efb045a7895a3707c2dcf55d1b68b "$work/r05"
cmp "$work/r03/star_r03.plan" "$new/star_r03.plan"
python3 "$d/history.py" "$data"
python3 "$d/check.py"
python3 "$d/examples.py" "$lab"
python3 "$d/../c-ee48d388188c9/verify.py" "$data"
if [[ ${1:-} == arithmetic ]]; then exit 0; fi
cd "$base"
python3 -BS star_history.py "$data"
python3 -BS star_pad.py
python3 -BS star_price.py --lab "$lab" --save "$work/prices.bin"
python3 -BS star_chain.py --samples --source "$lab/sheets/corner_check.txt"
python3 -BS star_transfers.py --lab "$lab"
python3 -BS star_balance.py
python3 -BS star_charge.py
python3 -BS star_v_price.py --pole
python3 -BS star_v_price.py
flags=(-O3 -march=native -fno-math-errno -fno-trapping-math -ffinite-math-only -fno-signed-zeros -fopenmp -w)
g++ "${flags[@]}" -DRAYS=5 "$lab/corner_row.cpp" -o "$work/V"
RULE="$lab/sheets/row_V.rule" "$work/V" grid .25 .001 0 > "$work/grid"
python3 -BS star_v_grid.py --lab "$lab" --grid "$work/grid"
g++ "${flags[@]}" "$lab/corner_box.cpp" -o "$work/corner"
export RULE="$lab/sheets/corner_box.rule"
NFINE=80 WMIN=.005 "$work/corner" check .25 .001 "$lab/sheets/corner_check.txt" 0 4
NFINE=80 WMIN=.005 "$work/corner" check .25 .001 "$lab/sheets/corner_shut.check"
unset RULE
cd "$new"
g++ -std=c++17 -O2 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all star_curve.cpp -o "$work/curve"
"$work/curve"
python3 -BS star_edges.py
if [[ ${1:-} != extended ]]; then exit 0; fi
# Substantial runs. The two half-cases use one split and two exact reversals.
python3 -BS "$work/r05/star_r05.py" --archive "$data"
python3 -BS "$work/r03/star_r03.py" --archive "$data" --layer 1
python3 -BS "$work/r03/star_r03.py" --archive "$data" --layer 2
g++ -std=c++17 -O3 -fopenmp -fsanitize=signed-integer-overflow -fno-sanitize-recover=all star_chain.cpp -o "$work/chain"
for part in half rest; do
  python3 "$d/rest.py" "$data" star_r03.plan "$part" > "$work/$part.in"
  OMP_NUM_THREADS=3 "$work/chain" 360000 56 15 500 5 < "$work/$part.in" | sort -n | tee "$work/$part.log"
done
python3 -BS star_r04.py --archive "$data" --only275
python3 -BS "$d/group.py" "$data" > "$work/more.in"
"$work/chain" 360000 56 15 500 5 < "$work/more.in" | sort -n | tee "$work/more.log"
cd "$base"
python3 -BS star_chain.py --archive "$data" --group 526
python3 -BS star_early.py --archive "$data" --layer 4
python3 -BS star_orbits.py
# Optional default-refinement diagnostic (exceeded 800 s in the audit).
# RULE="$lab/sheets/corner_box.rule" "$work/corner" check .25 .0011 "$lab/sheets/corner_shut.check"
