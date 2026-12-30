#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=745a53d7783e5fa551d879136f77afaba44af4a5
p=seven/lab/forever/screw/searches
for f in 02/check.py 02/patch.json 02/patch3.json 02/zigzag.py 09/check.py; do
    mkdir -p "$tmp/$p/${f%/*}"
    git cat-file blob "$pin:$p/$f" > "$tmp/$p/$f"
done
mkdir -p "$tmp/seven/lab/forever/three-ring"
git cat-file blob "$pin:seven/lab/forever/three-ring/template.json" > "$tmp/seven/lab/forever/three-ring/template.json"
cd "$tmp/$p/02"
echo "Owner programs at $pin"
python3 -BS zigzag.py 12 10
python3 -BS zigzag.py 5 14
python3 -BS "$here/bounds.py" patch.json patch3.json
python3 -BS ../09/check.py
echo "Independent tests"
python3 -B "$here/motions.py" patch.json patch3.json ../../../three-ring/template.json
