#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pinned() {
    local pin=$1
    shift
    echo "Owner checks at $pin"
    mkdir "$tmp/$pin"
    git archive "$pin:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/$pin"
    for name in "$@"; do
        (cd "$tmp/$pin" && python3 -BS "$name.py")
    done
}
pinned 97cd374b4bdb131e9b8d89c2fa55d0c4632fdd20 motion clearance tetra244 uniform244 regular334 back334 both334 side334 seam334 axial334 angle334 ends334 flat334
pinned 23c491c118714888127b0cf822888db2e0683f88 uniform334
pinned a67ee77c68006f6a19266d695bb95ca8179fe315 three334
echo "Independent lifted patches, Cartesian signs and exact direction cover"
python3 -BS "$here/patch.py"
python3 -B "$here/facets.py"
python3 -BS "$here/cover.py"
