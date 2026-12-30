#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
p=seven/lab/forever/screw/searches/07
for pin in cd7130718374dccc432bef5f51034acd162243e2 39f84d3de630252c067ccefb0a74ee994bcd94c6; do
    for f in motion.py check.py;do
       git cat-file blob "$pin:$p/$f" > "$tmp/$f"
    done
    echo "Owner replay at $pin"
    python3 -BS "$tmp/motion.py"
done
echo "Independent checks"
python3 -B "$here/fans.py"
