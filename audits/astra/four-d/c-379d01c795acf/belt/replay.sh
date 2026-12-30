#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
sha=558ba432130c81a06699411f45552012e18fa539
lab=seven/lab/forever/screw
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
for path in "$lab"/order_{belt,lock,flat}.py seven/lab/{disk.py,sheets/unzipped_3.json}; do
    mkdir -p "$tmp/$(dirname "$path")"
    git cat-file blob "$sha:$path" > "$tmp/$path"
done
echo "Independent"
python3 -BS "$here/belt.py"
python3 -B "$here/opening.py"
echo "Owner checks $sha"
python3 -BS "$tmp/$lab/order_belt.py"
python3 -BS "$tmp/$lab/order_lock.py"
