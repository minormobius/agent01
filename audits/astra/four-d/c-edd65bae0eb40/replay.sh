#!/usr/bin/env bash
# Run at the audit checkout root with the pinned owner object available.
set -euo pipefail
p=audits/astra/four-d/c-edd65bae0eb40
r=ad3238a1cb0b21ed8095b059e30ba5445cbdd04f
w=$(mktemp -d)
printf 'Scratch directory %s\n' "$w"
git archive "$r" seven/lab/{corner_box.cpp,corner_cost.cpp,corner_geom.cpp,sheets/corner_box.rule,sheets/corner_check.txt} | tar -xC "$w"
lab="$w/seven/lab"
export RULE="$lab/sheets/corner_box.rule" OMP_NUM_THREADS=1
echo "7333fda8b1abf051473664537ade6bc7980016877f2f75ee97c61c76ef6a6f25  $lab/corner_box.cpp" | sha256sum -c -
echo "b038cac2cce5e51a9301e1da359a4d307054ecc59dbd6ebbaf42713d0a961505  $RULE" | sha256sum -c -
flags=(-O3 -march=native -fno-math-errno -fno-trapping-math -ffinite-math-only -fno-signed-zeros -fopenmp -w -I"$lab")
python3 -BS "$p/budget.py" "$RULE"
g++ "${flags[@]}" "$p/direct.cpp" -o "$w/direct"
"$w/direct" "$RULE"
g++ "${flags[@]}" "$p/../c-c26bfe03cb83d/cells.cpp" -o "$w/cells"
"$w/cells" "$RULE"
for n in corner_cost corner_geom corner_box
do
    g++ "${flags[@]}" "$lab/$n.cpp" -lquadmath -o "$w/$n"
done
"$w/corner_cost" 35 416
"$w/corner_geom" 40 419
NMAX=80 "$w/corner_box" check .25 .01 "$lab/sheets/corner_check.txt"
