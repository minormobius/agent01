#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-3fcab9b564235:$here/../c-300e0be0323cd:$here/../c-f4e8f25dd57e5:$here/../c-c925a59ecf848:$here/../c-bb44407713314:$here/../c-0a5df72e4e67a:$here/../c-10bcaed7c89f8:$here/../c-ba279ce9c0d67:$here/../c-f377b7efc7151${PYTHONPATH:+:$PYTHONPATH}"
pids=()
mkdir "$tmp/profile07"
git archive "46db157fb0d8fad8af5d76c1989cbde5a1523e1f:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/profile07"
(cd "$tmp/profile07" && python3 -BS profile07.py) > "$tmp/profile07.log" &
pids+=("$!")
mkdir "$tmp/schedule07"
git archive "46db157fb0d8fad8af5d76c1989cbde5a1523e1f:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/schedule07"
(cd "$tmp/schedule07" && python3 -BS schedule07.py) > "$tmp/schedule07.log" &
pids+=("$!")
mkdir "$tmp/even07"
git archive "25f3def27d7e7fbeda1989e0915ad3ba91472dd6:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/even07"
(cd "$tmp/even07" && python3 -BS even07.py) > "$tmp/even07.log" &
pids+=("$!")
python3 -B "$here/../c-c925a59ecf848/sweep.py" "$tmp/cells" > "$tmp/sweep.log"
for pid in "${pids[@]}"; do wait "$pid"; done
echo "profile07 at 46db157fb0d8fad8af5d76c1989cbde5a1523e1f"
uniq -c "$tmp/profile07.log"
echo "schedule07 at 46db157fb0d8fad8af5d76c1989cbde5a1523e1f"
uniq -c "$tmp/schedule07.log"
echo "even07 at 25f3def27d7e7fbeda1989e0915ad3ba91472dd6"
uniq -c "$tmp/even07.log"
echo 'Independent checks'
python3 -B "$here/branches.py" "$tmp/cells"
python3 -B "$here/periodic.py" "$tmp/cells"
python3 -B "$here/switches.py" "$tmp/cells"
