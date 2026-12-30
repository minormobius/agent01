#!/usr/bin/env bash
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=745a53d7783e5fa551d879136f77afaba44af4a5
p=seven/lab/forever/screw/searches
mkdir -p "$tmp/02" "$tmp/09"
for f in 02/patch.json 02/layers.py 09/layers.py; do
    git cat-file blob "$pin:$p/$f" > "$tmp/$f"
done
export OPENBLAS_NUM_THREADS=2 OMP_NUM_THREADS=2
python3 -B "$tmp/02/layers.py"
python3 -B "$tmp/09/layers.py"
