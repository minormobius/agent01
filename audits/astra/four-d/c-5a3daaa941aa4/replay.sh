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
owner fa9f1086cf0849e98cb4889239aefce5daa7030c motion clearance tetra244 uniform244 regular334 back334 both334 side334 seam334 axial334 angle334 ends334 flat334 uniform334 three334 middle334 double334 tips334 mixed334 spoke334 equal334 gate334 median334
owner 0241098cc30a03b88859e341cffcdba35e28a7c0 strict334
owner 3fdd8c8bd48385d8023c9fb55fdb54a60f686117 close334
owner 95d32f25806f00b0887873476411ba9452bea777 independent334
echo "Independent geometric, polynomial and rectangle checks"
for name in front cover equality returns; do
    python3 -B "$here/$name.py"
done
