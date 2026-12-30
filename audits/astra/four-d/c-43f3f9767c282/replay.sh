#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
pin=dc11b07e6c96a0423b6c476e1264575e5b85391b
p=seven/lab/forever/screw/searches/06
git cat-file blob "$pin:$p/endpoints.py" > "$tmp/endpoints.py"
echo "Owner program at $pin"
python3 -BS "$tmp/endpoints.py"
echo "Independent tests"
python3 -BS "$here/limits.py"
