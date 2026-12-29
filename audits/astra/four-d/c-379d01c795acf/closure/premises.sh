#!/usr/bin/env bash
# Additional checks for the dependencies named in a-a05629da65292.
set -euo pipefail
export LC_ALL=C.UTF-8 PYTHONDONTWRITEBYTECODE=1
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
base=$(cd "$here/../.." && pwd)
src=seven/lab/forever/screw
pin=ee11bfc8a50124826cf23b3d8d7defe578836086
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
git archive "$pin" "$src/*.py" "$src/*.cpp" "$src/*.h" "$src/*.md" | tar -x -C "$tmp"
cd "$tmp/$src"
for testfile in scales eleven strip_mode five; do
    python3 -BSu "$testfile.py"
done
python3 -Bu "$base/c-378b63ed90230/count.py"
python3 -Bu "$base/c-2c638324f2749/propagate.py"
python3 -Bu eleven_algebra.py
python3 -Bu cycle_algebra.py
for part in twopins eleven cycle rim_stop; do
    g++ -std=c++17 -O3 -ftrapv -Wall -Wextra -Werror -fsanitize=undefined -fno-sanitize-recover=all "$part.cpp" -o "$tmp/$part"
    "$tmp/$part"
done
python3 -Bu "$base/c-2c638324f2749/recheck.py" paired.cpp twopins.cpp eleven.cpp cycle.cpp
"$tmp/rim_stop" --uniform
python3 -Bu flank_motion.py
python3 -BSu "$here/radius.py"
python3 -Bu "$here/match.py" "$PWD"
