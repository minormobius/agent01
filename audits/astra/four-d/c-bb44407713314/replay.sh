#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-0a5df72e4e67a:$here/../c-10bcaed7c89f8:$here/../c-ba279ce9c0d67:$here/../c-f377b7efc7151${PYTHONPATH:+:$PYTHONPATH}"
mkdir "$tmp/release"
git archive "e8cf15249f81ee372e3b8a97fc80e905a926db7e:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/release"
echo "release at e8cf15249f81ee372e3b8a97fc80e905a926db7e"
(cd "$tmp/release" && python3 -BS release.py)
mkdir "$tmp/narrow"
git archive "6622cb61fce5399d24ae13e5092137943114731c:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/narrow"
echo "narrow at 6622cb61fce5399d24ae13e5092137943114731c"
(cd "$tmp/narrow" && python3 -BS narrow.py)
mkdir "$tmp/peak"
git archive "804118f1de7494c7218b8330fb6499581340c8a9:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/peak"
echo "peak at 804118f1de7494c7218b8330fb6499581340c8a9"
(cd "$tmp/peak" && python3 -BS peak.py)
mkdir "$tmp/shift"
git archive "e14a008021b2f43de041d179c20ad5838193fa6d:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/shift"
echo "shift at e14a008021b2f43de041d179c20ad5838193fa6d"
(cd "$tmp/shift" && python3 -BS shift.py)
python3 -B "$here/switch.py" "$tmp/release/fourchain.py"
python3 -B "$here/bounds.py" "$tmp/narrow/narrow.py"
python3 -B "$here/paths07.py" "$tmp/narrow/narrow.py"
python3 -B "$here/secant.py"
python3 -B "$here/family.py"
python3 -B "$here/optimizer.py"
