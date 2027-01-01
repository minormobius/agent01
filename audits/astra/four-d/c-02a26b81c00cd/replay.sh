#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
owner() {
    local pin=$1
    shift
    echo "Owner checks at $pin"
    mkdir "$tmp/$pin"
    git archive "$pin:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/$pin"
    for name in "$@"; do
        (cd "$tmp/$pin" && python3 -BS "$name.py")
    done
}
owner ed8f4688047c220305575800b429d2e4addce6ed motion clearance tetra244 uniform244 regular334 back334 both334 side334 seam334 axial334 angle334 ends334 flat334 uniform334 three334 middle334 double334 tips334 mixed334 spoke334 equal334 gate334 median334 strict334 close334 independent334 separate334
owner 33c395aaee96a5b3f5e082c9ef89d27f85393175 inside334
echo "Independent end, witness and thirteen-face checks"
python3 -B "$here/end.py"
python3 -B "$here/inside.py"
