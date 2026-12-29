#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C.UTF-8 PYTHONDONTWRITEBYTECODE=1
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
src=seven/lab/forever/screw
pin=$(cut -f2 "$here/pins.tsv" | head -1)
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
git archive "$pin" "$src/*.cpp" "$src/*.h" | tar -x -C "$tmp"
python3 -Bu "$here/walks.py"
one_table(){
    echo "Build $*"
    g++ -std=c++17 -O3 -fopenmp -Wall -Wextra -Werror -fsanitize=signed-integer-overflow -fno-sanitize-recover=all -I"$tmp/$src" "$@" "$here/walks.cpp" -o "$tmp/walks"
    "$tmp/walks"
}
one_table -DSEVEN_SLICES=8
one_table -DSEVEN_SLICES=16
one_table -DSEVEN_SECTOR
one_table -DSEVEN_SECTOR -DSEVEN_CHARGE
one_table -DSEVEN_SECTOR -DSEVEN_CHARGE -DSEVEN_ROOF
one_table -DSEVEN_SECTOR -DSEVEN_CHARGE -DSEVEN_ROOF=111
