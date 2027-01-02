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
owner 612efc8908d2509dc5010d1a46280cea07d59659 below334 belowsample
owner 2ee2e95af1955b65afd2989b96ee94389515d048 unit334 unitsample
owner 5a21119e1836f1e23e4261c078719ccf706d59f4 finite334
echo 'Independent algebra, bounds, supports and examples'
below="$tmp/612efc8908d2509dc5010d1a46280cea07d59659"
unit="$tmp/2ee2e95af1955b65afd2989b96ee94389515d048"
finite="$tmp/5a21119e1836f1e23e4261c078719ccf706d59f4"
python3 -B "$here/algebra.py"
python3 -B "$here/bounds.py"
python3 -B "$here/support.py" "$below/spread334.py" "$unit/spread334.py" "$finite/spread334.py"
python3 -B "$here/examples.py" "$unit/unit334.py" "$finite/unit334.py"
