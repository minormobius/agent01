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
pinned 488feca4ab035a4e12e47b4a279b1f82f8038c43 motion clearance tetra244 uniform244 regular334
pinned d31c5391429e2e618bba24a53dfb266453742677 back334
pinned f936f5f05bf31a22260f25e698f1e00af14db4e5 both334 side334
echo "Independent lifted incidence and Cartesian checks"
python3 -BS "$here/lifts.py"
python3 -B "$here/frame.py"
python3 -B "$here/angles.py"
