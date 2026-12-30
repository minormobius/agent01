#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=d9b32c5753cdf0b2ea0d043bb2ffa8273bc2504c
p=seven/lab/forever/screw/searches/08
for f in coil.py winding.py winding.json;do
   git cat-file blob "$pin:$p/$f" > "$tmp/$f"
done
echo "Owner replay at $pin"
python3 -BS "$tmp/coil.py"
python3 -BS "$tmp/winding.py"
echo "Independent checks"
python3 -B "$here/coilcheck.py" "$tmp"
