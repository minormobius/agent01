#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=0271160dee92e41a862fcfaa9c317bb36da69fe0
mkdir "$tmp/inputs"
git archive "$pin:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/inputs"
echo "Owner checks at $pin"
(
    cd "$tmp/inputs"
    python3 -BS wordsample.py --all > "$tmp/exhaustive" & exhaustive=$!
    python3 -BS wordsample.py --tree > "$tmp/tree" & tree=$!
    python3 -BS word334.py
    python3 -BS window334.py
    python3 -BS wordsample.py
    wait "$tree"
    echo 'Tree'
    cat "$tmp/tree"
    wait "$exhaustive"
    echo 'All'
    cat "$tmp/exhaustive"
)
echo 'Independent cut, split, support, spectral and geometry tests'
python3 -B "$here/windows.py" "$tmp/inputs/spread334.py"
python3 -B "$here/tree.py" "$tmp/inputs"
