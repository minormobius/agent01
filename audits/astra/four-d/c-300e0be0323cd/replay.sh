#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-f4e8f25dd57e5:$here/../c-c925a59ecf848:$here/../c-bb44407713314:$here/../c-0a5df72e4e67a:$here/../c-10bcaed7c89f8:$here/../c-ba279ce9c0d67:$here/../c-f377b7efc7151${PYTHONPATH:+:$PYTHONPATH}"
pids=()
mkdir "$tmp/frontier"
git archive "9ee0ba5a6fea338c969172700a85e43b9d14b7ad:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/frontier"
(cd "$tmp/frontier" && python3 -BS frontier.py) > "$tmp/frontier.log" &
pids+=("$!")
mkdir "$tmp/span07"
git archive "9ee0ba5a6fea338c969172700a85e43b9d14b7ad:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/span07"
(cd "$tmp/span07" && python3 -BS span07.py) > "$tmp/span07.log" &
pids+=("$!")
mkdir "$tmp/endpoint"
git archive "9ee0ba5a6fea338c969172700a85e43b9d14b7ad:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/endpoint"
(cd "$tmp/endpoint" && python3 -BS endpoint.py) > "$tmp/endpoint.log" &
pids+=("$!")
mkdir "$tmp/edgegap"
git archive "8f4b7d78218a1491af88c7f49e6722f073f14fd3:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/edgegap"
(cd "$tmp/edgegap" && python3 -BS edgegap.py) > "$tmp/edgegap.log" &
pids+=("$!")
mkdir "$tmp/hingeclock"
git archive "8f4b7d78218a1491af88c7f49e6722f073f14fd3:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/hingeclock"
(cd "$tmp/hingeclock" && python3 -BS hingeclock.py) > "$tmp/hingeclock.log" &
pids+=("$!")
python3 -B "$here/../c-c925a59ecf848/sweep.py" "$tmp/cells" > "$tmp/sweep.log"
for pid in "${pids[@]}"; do wait "$pid"; done
echo "frontier at 9ee0ba5a6fea338c969172700a85e43b9d14b7ad"
uniq -c "$tmp/frontier.log"
echo "span07 at 9ee0ba5a6fea338c969172700a85e43b9d14b7ad"
uniq -c "$tmp/span07.log"
echo "endpoint at 9ee0ba5a6fea338c969172700a85e43b9d14b7ad"
uniq -c "$tmp/endpoint.log"
echo "edgegap at 8f4b7d78218a1491af88c7f49e6722f073f14fd3"
uniq -c "$tmp/edgegap.log"
echo "hingeclock at 8f4b7d78218a1491af88c7f49e6722f073f14fd3"
uniq -c "$tmp/hingeclock.log"
echo 'Independent checks'
python3 -B "$here/clearance.py" "$tmp/cells"
python3 -B "$here/contact.py" "$tmp/cells"
