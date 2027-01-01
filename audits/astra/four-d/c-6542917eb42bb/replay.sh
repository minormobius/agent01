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
pinned c03c1e2a19c9831fa170ad78d2b0630d847e6ed2 motion clearance tetra244 uniform244 regular334 back334 both334 side334 seam334 axial334
pinned 570b620ad00c96b6cfe5c9259e71ba2324a125fd angle334
pinned fd7f0950c0eee70959eda2a38d9a261d9185dd49 ends334
echo "Independent algebra, hinge scales, signs and actual lifts"
python3 -B "$here/contact.py"
python3 -B "$here/hinges.py"
python3 -BS "$here/order.py"
