#!/usr/bin/env bash
# bash .../reproduce.sh [core|meshes|deep|lab|all]
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
d=audits/astra/four-d/c-a0b3edfda7318
c=audits/astra/four-d/c-e446a0a837c57
owner=2eb2f74aedf5353e2962b75c9efd57c773639773
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git archive "$owner" seven/lab | tar -x -C "$work"
lab=$work/seven/lab
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
mode=${1:-core}
case "$mode" in core|meshes|deep|lab|all) ;; *) exit 2;; esac

if [[ $mode == core || $mode == all ]]; then
    g++ -std=c++17 -O3 "$d/box.cpp" -o "$work/box"
    python3 "$d/box.py" "$lab" "$work/box" > "$work/box.json"
    cmp "$work/box.json" "$d/box.json"
    echo "Box solutions, rational ranks and congruences match"
    python3 "$d/flat.py" "$lab"
    python3 "$d/lifts.py" "$lab"
    python3 "$d/modes.py" "$lab"
fi

generate_disk() {
    (cd "$lab" && python3 circle.py plain --load sheets/circle_plain_128.npz --layers "$1" \
        --angle "$2" --sheet "$work/$3-$1-$2.json" "${@:4}")
}
if [[ $mode == meshes || $mode == all ]]; then
    while read -r name depth lower; do
        echo "$name"
        node "$c/sheets.mjs" "$lab/sheets/$name.json" "$depth" "$lower"
    done <<'MESHES'
four_unzipped_6 6 0.8089807
four_lifted_7 7 0.7068617
four_held35_7 7 0.3500493
four_exact_8 8 3.318e-6
four_held35_8 8 0.34836
circle_d4_8 8 1.9e-6
MESHES
    generate_disk 9 0.3 deep --polish
    node "$c/sheets.mjs" "$work/deep-9-0.3.json" 9 2.27e-6
fi

if [[ $mode == deep || $mode == all ]]; then
    g++ -std=c++17 -O3 -ffp-contract=off "$d/scan.cpp" -o "$work/scan"
    generate_disk 10 0.3 before
    python3 "$d/deep.py" "$work/scan" "$work/before-10-0.3.json" 0
    for a in 0.3 0.7 1.1 2.0 2.7; do
        generate_disk 10 "$a" deep --polish
        python3 "$d/deep.py" "$work/scan" "$work/deep-10-$a.json" 0
    done
fi

if [[ $mode == lab || $mode == all ]]; then
    (cd "$lab"
     python3 base4.py plain --amp 0.3 --seeds 6
     python3 d4base.py plain --box 1 --out "$work/search.npz"
     python3 circle.py plain --base sheets/base_d4.npz --even --K 64 --K0 4 --galerkin \
         --s 3 --layers 8 --polish --out "$work/sol64.npz")
    python3 "$d/modes.py" "$lab" "$work/sol64.npz"
fi
