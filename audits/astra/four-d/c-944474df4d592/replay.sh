#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
sha=fefe1b6e90eabbe7350be67bc56fbf5a2eb56a74
path=seven/lab/forever/three-ring
git archive "$sha" "$path" | tar -x -C "$tmp"
echo "Source check at $sha"
python3 -BS "$tmp/$path/check.py"
echo "Independent tests"
python3 -BS "$here/check.py" "$tmp/$path"
python3 -BS "$here/width.py" "$tmp/$path"
