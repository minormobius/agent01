#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
pin=c380e526635633d24627e9c650ecdaa4dbc420a2
lab=seven/lab/forever/screw
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
cd "$(git -C "$here" rev-parse --show-toplevel)"
git archive "$pin" "$lab"/{order_flat,order_model,rank}.py | tar -x -C "$tmp"
echo "Independent distance construction"
python3 -BS "$here/stars.py"
echo "Owner scripts at $pin"
python3 -BS "$tmp/$lab/order_flat.py"
python3 -BS "$tmp/$lab/order_model.py"
