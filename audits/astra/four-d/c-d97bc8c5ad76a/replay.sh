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
owner 05e2be4500fa451877da5f86e62652113cfa2ed2 split334 splitsample
owner d83ee9e167eafa41d1337bb4c74d96896556500d bearing334 bearsample
owner 47c56df8f676d36706cf7c87c599fec1a6f1a174 price334
echo 'Independent bar, cone, plane, separation and interval checks'
python3 -B "$here/cost.py"
python3 -B "$here/planes.py" "$tmp/05e2be4500fa451877da5f86e62652113cfa2ed2/spread334.py" "$tmp/d83ee9e167eafa41d1337bb4c74d96896556500d/spread334.py"
python3 -B "$here/disks.py"
