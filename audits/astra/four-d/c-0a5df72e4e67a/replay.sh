#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-0a5df72e4e67a:$here/../c-10bcaed7c89f8:$here/../c-ba279ce9c0d67:$here/../c-f377b7efc7151${PYTHONPATH:+:$PYTHONPATH}"
mkdir "$tmp/window"
git archive "6b9195473fc2018d301455e6c3fa959add9a83d9:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/window"
echo "window at 6b9195473fc2018d301455e6c3fa959add9a83d9"
(cd "$tmp/window" && python3 -BS dial.py && python3 -BS tangent.py && python3 -BS fringe.py)
mkdir "$tmp/fringe"
git archive "c12d630f4b786a6a4e1e7a64c42a7eccf2f8362b:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/fringe"
echo "fringe at c12d630f4b786a6a4e1e7a64c42a7eccf2f8362b"
(cd "$tmp/fringe" && python3 -BS fringe.py && python3 -BS rectangle.py)
mkdir "$tmp/curvature"
git archive "3912fe214b1737ae27b2dfc31c862e95f1b5646b:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/curvature"
echo "curvature at 3912fe214b1737ae27b2dfc31c862e95f1b5646b"
(cd "$tmp/curvature" && python3 -BS curvature.py && python3 -BS radius.py)
python3 -B "$here/coeff.py" "$tmp/curvature/fourchain.py"
python3 -B "$here/contact.py" "$tmp/curvature/fourchain.py"
python3 -B "$here/back.py"
