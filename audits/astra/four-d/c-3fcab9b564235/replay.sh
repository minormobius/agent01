#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-300e0be0323cd:$here/../c-f4e8f25dd57e5:$here/../c-c925a59ecf848:$here/../c-bb44407713314:$here/../c-0a5df72e4e67a:$here/../c-10bcaed7c89f8:$here/../c-ba279ce9c0d67:$here/../c-f377b7efc7151${PYTHONPATH:+:$PYTHONPATH}"
pids=()
mkdir "$tmp/clocklimit"
git archive "31f64a6c2bea2cfe2e585d9630597c749bc145a9:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/clocklimit"
(cd "$tmp/clocklimit" && python3 -BS clocklimit.py) > "$tmp/clocklimit.log" &
pids+=("$!")
mkdir "$tmp/crest"
git archive "9b044bd6bcf7e932af6c2290d4a33ec9f348757b:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/crest"
(cd "$tmp/crest" && python3 -BS crest.py) > "$tmp/crest.log" &
pids+=("$!")
mkdir "$tmp/unitstep"
git archive "9b044bd6bcf7e932af6c2290d4a33ec9f348757b:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/unitstep"
(cd "$tmp/unitstep" && python3 -BS unitstep.py) > "$tmp/unitstep.log" &
pids+=("$!")
python3 -B "$here/../c-c925a59ecf848/sweep.py" "$tmp/cells" > "$tmp/sweep.log"
for pid in "${pids[@]}"; do wait "$pid"; done
echo "clocklimit at 31f64a6c2bea2cfe2e585d9630597c749bc145a9"
uniq -c "$tmp/clocklimit.log"
echo "crest at 9b044bd6bcf7e932af6c2290d4a33ec9f348757b"
uniq -c "$tmp/crest.log"
echo "unitstep at 9b044bd6bcf7e932af6c2290d4a33ec9f348757b"
uniq -c "$tmp/unitstep.log"
echo 'Independent checks'
python3 -B "$here/price07.py" "$tmp/cells"
python3 -B "$here/cycles.py" "$tmp/cells"
