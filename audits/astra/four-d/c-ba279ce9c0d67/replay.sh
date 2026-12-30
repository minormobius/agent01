#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
run_pinned() {
    local pin=$1 name=$2
    mkdir "$tmp/$name"
    git archive "$pin:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/$name"
    echo "$name at $pin"
    (cd "$tmp/$name" && python3 -BS "$name.py")
}

python3 -B "$here/disk.py" 3 > "$tmp/front" &
first=$!
python3 -B "$here/disk.py" 4 > "$tmp/end" &
second=$!
python3 -B "$here/disk.py" 0 1 2 5 6 7 8 9 > "$tmp/other" &
rest=$!
run_pinned 2db993bee0343a08f9c081e78f17c5f04ced8a68 dial
run_pinned 0e23683c4c4ea577abb61f7a634a74a51f5d0e4b neighbor
run_pinned a1321e4a7f7c1bfc9bd67423fa96d0c20cea2a41 fourstars
run_pinned 0adfb825a2a221f8a4fc0be3c29d0fd9d39f2aef fifth

(cd "$tmp/dial" && python3 -B "$here/angles.py")
python3 -B "$here/gap.py"
wait "$first"
wait "$second"
wait "$rest"
cat "$tmp/other" "$tmp/front" "$tmp/end" | sort -k2,2n
python3 -B "$here/algebra.py"
