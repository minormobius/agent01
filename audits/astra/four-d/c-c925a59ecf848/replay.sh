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
mkdir "$tmp/fourth"
git archive "f1630a34ea942cf77194c705edbc82d91e85e84a:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/fourth"
(cd "$tmp/fourth" && python3 -BS fourth.py) > "$tmp/fourth.log" &
pids+=("$!")
mkdir "$tmp/uzp"
git archive "32938db283c79eb1a5f6d1f76262cec6af37c51b:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/uzp"
(cd "$tmp/uzp" && python3 -BS uzp.py) > "$tmp/uzp.log" &
pids+=("$!")
mkdir "$tmp/band"
git archive "a72c99f293f733605e862f22f0ad10ae5550df38:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/band"
(cd "$tmp/band" && python3 -BS band.py) > "$tmp/band.log" &
pids+=("$!")
for pid in "${pids[@]}"; do wait "$pid"; done
echo "fourth at f1630a34ea942cf77194c705edbc82d91e85e84a"
uniq -c "$tmp/fourth.log"
echo "uzp at 32938db283c79eb1a5f6d1f76262cec6af37c51b"
uniq -c "$tmp/uzp.log"
echo "band at a72c99f293f733605e862f22f0ad10ae5550df38"
uniq -c "$tmp/band.log"
python3 -B "$here/marks.py"
python3 -B "$here/sweep.py" "$tmp/cells" > "$tmp/sweep.log"
echo "Stationarity, monotonicity and curvature on $(wc -l < "$tmp/cells") closed cells"
python3 -B "$here/intervals.py" "$tmp/cells"
python3 -B "$here/tests07.py" "$tmp/cells"
