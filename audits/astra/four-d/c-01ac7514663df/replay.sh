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
pinned a76edc735b20f6c20f2c7c7659f1a3b76889161a motion clearance tetra244 uniform244 regular334 back334 both334 side334 seam334 axial334 angle334 ends334 flat334 uniform334 three334 middle334
pinned c6ac03499f638f71a821c9893b7aa5ab1281f377 double334
pinned 1de067324d41befc44d883fefa7132d62a6ddf39 tips334
pinned 272ce91eab19041e0640612720ef12c07977f230 mixed334
echo "Independent checks on actual faces, disk orders and Cartesian balances"
python3 -BS "$here/cuts.py"
python3 -B "$here/middle.py"
python3 -B "$here/sides.py"
