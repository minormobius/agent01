#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=78aea1ecaae0c9f723df742e9a455995f17b5144
p=seven/lab/forever/screw/searches/04/stack/one_star
git cat-file blob "$pin:$p/README.md" > "$tmp/target"
grep -q 'No room for a tuck' "$tmp/target"
python3 -BS "$here/order.py"
