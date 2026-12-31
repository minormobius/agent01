#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
echo "reset07 at d402bdf196981d3c4bad44cb26c93a8344807d9f"
mkdir "$tmp/reset07"
git archive "d402bdf196981d3c4bad44cb26c93a8344807d9f:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/reset07"
(cd "$tmp/reset07" && python3 -BS reset07.py)
echo "layer07 at fe240d7bbe641fa4616c0633d81b8152b7a42e54"
mkdir "$tmp/layer07"
git archive "fe240d7bbe641fa4616c0633d81b8152b7a42e54:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/layer07"
(cd "$tmp/layer07" && python3 -BS layer07.py)
echo "Independent checks"
export PYTHONPATH="$here/../c-436760335afaf:$tmp/layer07${PYTHONPATH:+:$PYTHONPATH}"
python3 -BS "$here/reset_test.py"
python3 -BS "$here/layer_test.py"
python3 -BS "$here/golden.py"
export PYTHONPATH="$here/../c-6d85efe598540:$here/../c-3fcab9b564235:$here/../c-300e0be0323cd:$here/../c-f4e8f25dd57e5:$here/../c-c925a59ecf848:$here/../c-bb44407713314:$here/../c-0a5df72e4e67a:$here/../c-10bcaed7c89f8:$here/../c-ba279ce9c0d67:$here/../c-f377b7efc7151${PYTHONPATH:+:$PYTHONPATH}"
python3 -B "$here/coefficient.py"
