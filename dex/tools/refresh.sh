#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
git -C repo ls-tree -r --name-only HEAD > tree
git -C repo log --format='==%H %as %s' --name-only --no-renames --no-merges > log
python3 tools/export.py
