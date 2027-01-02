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
owner 166a1a6df5b18abed0e0421d745e794f055f542b power334 powersample
owner 5e026b97200d3b365dfc333c57a7c66c54efbb61 length334 lengthsample
owner 85209af714ecd6289b5ed0bd5d8cd216de5867f4 omit334 omitsample
echo 'Independent matrix, step, support and geometry checks'
g="$tmp/166a1a6df5b18abed0e0421d745e794f055f542b"
h="$tmp/5e026b97200d3b365dfc333c57a7c66c54efbb61"
i="$tmp/85209af714ecd6289b5ed0bd5d8cd216de5867f4"
python3 -B "$here/steps.py" "$g/spread334.py" "$h/spread334.py" "$i/spread334.py"
python3 -B "$here/stacks.py" "$g" "$h" "$i"
