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
owner 5d808e693a18691e8f6c18218fb7a6d2a373ab1e motion clearance tetra244 uniform244 regular334 back334 both334 side334 seam334 axial334 angle334 ends334 flat334 uniform334 three334 middle334 double334 tips334 mixed334 spoke334 equal334 gate334 median334 strict334 close334 independent334 separate334 inside334 force334
owner ed68f514fc0772fae500fffb902f4e7025225eb1 strict334
owner 318a007b2c6ab2deba61bb90f83a2c4be8057b43 returntips
owner 2842f01df9f5dbeed3e386cc4896d82b98dd56a6 slide334
echo "Independent checks"
for name in force geometry orders; do
    python3 -B "$here/$name.py"
done
