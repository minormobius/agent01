#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=fdce9faec20aeb74d91a747c04fc50105c457965
p=seven/lab/forever/screw/searches/01
git archive "$pin" "$p" seven/lab/disk.py seven/papers/p3/band.py seven/lab/refit/bridges/complete/{side_6,side_6b}/frame.json |tar -x -C "$tmp"
echo "Owner replay at $pin"
python3 -BS "$tmp/$p/chain.py"
python3 -BS "$tmp/$p/turn.py"
echo "Independent checks"
python3 -B "$here/forces.py" "$tmp/$p" "$tmp/input.json"
python3 -BS "$here/circle.py" "$tmp/input.json"
