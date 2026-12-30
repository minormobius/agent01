#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
p=seven/lab/forever/screw/searches/07
for spec in 103d79113e05ea9dabcd8fce9484b949f57313e0:collars 15ed1662f28a1a2f594811c08b7b9ceb516a9f47:zigzag; do
    pin=${spec%:*}
    prog=${spec#*:}
    for f in check "$prog"; do
        git cat-file blob "$pin:$p/$f.py" > "$tmp/$f.py"
    done
    echo "Owner $prog.py at $pin"
    python3 -BS "$tmp/$prog.py"
done
echo "Independent tests"
python3 -B "$here/circuits.py"
