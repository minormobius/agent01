#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-ba279ce9c0d67${PYTHONPATH:+:$PYTHONPATH}"
mkdir "$tmp/tangent"
git archive "65bc3a7661822c4bcd118748a035176280b0dec8:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/tangent"
echo "tangent at 65bc3a7661822c4bcd118748a035176280b0dec8"
(cd "$tmp/tangent" && python3 -BS tangent.py)
mkdir "$tmp/order"
git archive "c980c0f31f41900dc1f055ef80ab07c39ea37f43:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/order"
echo "order at c980c0f31f41900dc1f055ef80ab07c39ea37f43"
(cd "$tmp/order" && python3 -BS order.py)
mkdir "$tmp/rim"
git archive "2d6f2172124b7b244a18ddb22843e25bccae78ae:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/rim"
echo "rim at 2d6f2172124b7b244a18ddb22843e25bccae78ae"
(cd "$tmp/rim" && python3 -BS rim.py)
python3 -B "$here/shut.py"
python3 -B "$here/critical.py"
