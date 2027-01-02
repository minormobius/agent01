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
owner fc090657beda7de5da99a5070de9cded101ace7f pair334
owner 25c3330494401ee88005f71980fff62c13e0ca27 slide334 offset334
owner d39cead8c61fc11705fe1f64e31792b987f19ce5 spread334 sample334
owner 00577973fc7d12bcd6963682a179929bcb349a56 signed334 balance334 signedsample
echo "Independent orders, bar solves, supports and interval constructions"
python3 -B "$here/pair.py"
python3 -B "$here/layers.py" "$tmp/d39cead8c61fc11705fe1f64e31792b987f19ce5/spread334.py" "$tmp/00577973fc7d12bcd6963682a179929bcb349a56/signed334.py"
python3 -B "$here/samples.py"
