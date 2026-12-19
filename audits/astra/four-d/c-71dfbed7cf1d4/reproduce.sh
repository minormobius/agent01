#!/usr/bin/env bash
# Run from the repository root on Astra's branch with both source commits available.
set -euo pipefail
base=audits/astra/four-d/c-71dfbed7cf1d4
pin=2ef43aa0f99eb7edf1cb7e555378801e0443f87b
early=b9d25d251c29313ee84c246831492edaad508fa2
work=$(mktemp -d)
echo "Outputs in $work"
git archive "$pin" seven/lab/sheets/grown_6.json seven/lab/sheets/grown_7.json seven/grown.js | tar -x -C "$work"
git show "$early":seven/grown.js > "$work/old.js"
python3 "$base/sheet.py" 6 "$work/seven/lab/sheets/grown_6.json" "$work/old.js" > "$work/six.json"
python3 "$base/sheet.py" 7 "$work/seven/lab/sheets/grown_7.json" "$work/seven/grown.js" > "$work/seven.json"
node "$base/growth.mjs" > "$work/growth.json"
for name in six seven growth; do
  cmp "$base/$name.json" "$work/$name.json"
done
echo 'All three outputs match.'
