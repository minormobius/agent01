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
pinned 490f9916b788892a6981e77790c8a32ebf8f1383 motion clearance tetra244 uniform244 regular334 back334 both334 side334 seam334 axial334 angle334 ends334 flat334 uniform334 three334 middle334 double334 tips334 mixed334 spoke334
pinned bec543344ab3a6f2c49e0d2e952b6bbaedf36bd3 equal334
pinned a8325a902f915c7de5ef4efa524e465cbb52171c gate334
echo "Independent patch, disk, bar, direction and sphere checks"
python3 -BS "$here/links.py"
python3 -B "$here/rays.py"
python3 -B "$here/gate.py"
