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
owner f3b6e81eafc3030439e8a44d64eaaa7d269d2643 rate334 ratesample
owner 4f4dcc2904d4d4424bf54e20ba8ee690b483ff60 unit334 finite334 rate334
owner b7e061a20e72494bf9c5ed9ab9b56569b4a3ba44 clear334 clearsample
echo 'Independent velocity, incidence and sample checks'
r="$tmp/f3b6e81eafc3030439e8a44d64eaaa7d269d2643"
t="$tmp/4f4dcc2904d4d4424bf54e20ba8ee690b483ff60"
f="$tmp/b7e061a20e72494bf9c5ed9ab9b56569b4a3ba44"
python3 -B "$here/model.py"
python3 -B "$here/support.py" "$t/spread334.py" "$f/spread334.py"
python3 -B "$here/geometry.py" "$r" "$f"
