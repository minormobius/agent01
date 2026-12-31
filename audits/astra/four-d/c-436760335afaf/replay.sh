#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
echo "width07 at 1aba728c91fce348b9496689b6a83ba7f2ae98d7"
mkdir "$tmp/width07"
git archive "1aba728c91fce348b9496689b6a83ba7f2ae98d7:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/width07"
(cd "$tmp/width07" && python3 -BS width07.py)
echo "runs07 at efc9871bd5ea7995bc18b48ff8d40e2c5991f203"
mkdir "$tmp/runs07"
git archive "efc9871bd5ea7995bc18b48ff8d40e2c5991f203:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/runs07"
(cd "$tmp/runs07" && python3 -BS runs07.py)
echo "Independent checks"
PYTHONPATH="$tmp/runs07" python3 -BS "$here/check.py"
export PYTHONPATH="$here/../c-6d85efe598540:$here/../c-3fcab9b564235:$here/../c-300e0be0323cd:$here/../c-f4e8f25dd57e5:$here/../c-c925a59ecf848:$here/../c-bb44407713314:$here/../c-0a5df72e4e67a:$here/../c-10bcaed7c89f8:$here/../c-ba279ce9c0d67:$here/../c-f377b7efc7151${PYTHONPATH:+:$PYTHONPATH}"
python3 -B "$here/geometry.py"
