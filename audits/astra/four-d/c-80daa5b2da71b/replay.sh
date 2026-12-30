#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=089b872672536e5e315622c4b4785851235c062a
p=seven/lab/forever/screw/searches/07
for f in check.py zigzag.py; do
    git cat-file blob "$pin:$p/$f" > "$tmp/$f"
done
echo "Owner programs at $pin"
python3 -BS "$tmp/check.py"
python3 -BS "$tmp/zigzag.py"
echo "Independent tests"
python3 -B "$here/frameworks.py"
python3 -B "$here/tilt.py"
