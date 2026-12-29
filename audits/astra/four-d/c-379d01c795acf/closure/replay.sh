#!/usr/bin/env bash
# Read the five pinned revisions into private temporary trees. No checkout changes.
set -euo pipefail
export LC_ALL=C.UTF-8 PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS="${OMP_NUM_THREADS:-2}"
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
mapfile -t pins < <(cut -f2 "$here/pins.tsv")
[[ ${#pins[@]} == 5 ]]
old=d68b81af4f0a8171a0b82bfbcd34e2ad96aaad5f
lab=seven/lab/forever/screw
p11=seven/papers/p11
for i in 0 1 2 3 4; do
    mkdir "$tmp/$i"
    src[$i]="$tmp/$i/$lab"
    git archive "${pins[i]}" "$lab/*.py" "$lab/*.cpp" "$lab/*.h" "$lab/*.plan" |
        tar -x -C "$tmp/$i"
done
git archive "$old" "$lab/star_"'*.plan' | tar -x -C "$tmp"
for i in 0 2 3; do
    git archive "${pins[i]}" "$p11/"{check.py,cert.cpp,stress.cpp,nodes.txt,quarter.txt,counts.txt} |
        tar -x -C "$tmp/$i"
    cmp "$tmp/0/$p11/nodes.txt" "$tmp/$i/$p11/nodes.txt"
done
git archive "${pins[2]}" seven/papers/p2/proof.py | tar -x -C "$tmp/2"
for i in 1 2 3 4; do
    for path in "${src[0]}"/star*.{py,cpp,plan} "${src[0]}"/*.h; do
        cmp "$path" "${src[i]}/${path##*/}"
    done
done
printf 'The pinned grid programs, headers and plans agree.\n'
if [[ $# == 0 ]]; then set -- basic; fi
for stage in "$@"; do
    case "$stage" in
    basic)
        python3 -BSu "${src[0]}/star_frontier.py" --emit "$tmp/empty"
        python3 -Bu "$here/cover.py" "$tmp/$lab" "${src[0]}" "$tmp/empty"
        python3 -Bu "$here/dispatch.py" "${src[0]}"
        flags=(-std=c++17 -O3 -Wall -Wextra -Werror -fsanitize=signed-integer-overflow -fno-sanitize-recover=all)
        g++ "${flags[@]}" "${src[1]}/rank_limits.cpp" -o "$tmp/owner"
        "$tmp/owner"
        g++ "${flags[@]}" -I"${src[1]}" "$here/limits.cpp" -o "$tmp/limits"
        "$tmp/limits"
        python3 -BSu "$here/weights.py" "$tmp/0/$p11/nodes.txt"
        python3 -BSu "$here/path.py"
        for check in tail rim_flow; do python3 -BSu "${src[0]}/$check.py"; done
        for check in rank_escape rank_windows; do python3 -BSu "${src[2]}/$check.py"; done
        for check in diffuse gap_flow; do python3 -BSu "${src[3]}/$check.py"; done
        python3 -BSu "${src[4]}/rank_growth.py"
        ;;
    masks) python3 -Bu "$here/masks.py" "${src[0]}" ;;
    faces) python3 -BSu "$tmp/0/$p11/check.py" --stress ;;
    chains) python3 -BSu "${src[3]}/star_orbits.py" ;;
    caps) python3 -BSu "${src[2]}/star_caps.py" --full ;;
    tables) python3 -Bu "$here/dispatch.py" "${src[0]}" 8 16 24 32 ;;
    residual|joined|short) python3 -Bu "$here/dispatch.py" "${src[0]}" "$stage" ;;
    *) echo "Unknown stage $stage" >&2; exit 2 ;;
    esac
    printf '%s passed\n' "$stage"
done
