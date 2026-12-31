#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-c925a59ecf848:$here/../c-bb44407713314:$here/../c-0a5df72e4e67a:$here/../c-10bcaed7c89f8:$here/../c-ba279ce9c0d67:$here/../c-f377b7efc7151${PYTHONPATH:+:$PYTHONPATH}"
pids=()
mkdir "$tmp/bridge"
git archive "9c271c10a7e700324435ea45b75ca3ae2bf62f6d:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/bridge"
(cd "$tmp/bridge" && python3 -BS bridge.py) > "$tmp/bridge.log" &
pids+=("$!")
mkdir "$tmp/ratio"
git archive "8b5e97c05efa6358cd0d6682ab50e675eda929a9:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/ratio"
(cd "$tmp/ratio" && python3 -BS ratio.py) > "$tmp/ratio.log" &
pids+=("$!")
mkdir "$tmp/optimum"
git archive "5425ed19558048da46d09ce44fed4a6ae03d2cd6:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/optimum"
(cd "$tmp/optimum" && python3 -BS optimum.py) > "$tmp/optimum.log" &
pids+=("$!")
for pid in "${pids[@]}"; do wait "$pid"; done
echo "bridge at 9c271c10a7e700324435ea45b75ca3ae2bf62f6d"
uniq -c "$tmp/bridge.log"
echo "ratio at 8b5e97c05efa6358cd0d6682ab50e675eda929a9"
uniq -c "$tmp/ratio.log"
echo "optimum at 5425ed19558048da46d09ce44fed4a6ae03d2cd6"
uniq -c "$tmp/optimum.log"
python3 -B "$here/../c-c925a59ecf848/sweep.py" "$tmp/cells" > "$tmp/sweep.log"
python3 -B "$here/area.py" "$tmp/cells"
python3 -B "$here/faces.py" "$tmp/cells"
python3 -B "$here/rates.py" "$tmp/cells"
python3 -B "$here/finite.py"
