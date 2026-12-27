#!/usr/bin/env bash
# Run from the audit checkout root. Only scratch files are created.
set -euo pipefail
p=audits/astra/four-d/c-366696fd51776
rev=4dd260cae5dcdc04558cd59e922a6c29134aa58a
w=$(mktemp -d)
printf 'Scratch directory %s\n' "$w"
git show "$rev:seven/papers/p22/checks.zip" > "$w/checks.zip"
echo "746b42a9aa0b85af353fbecd1636684217fc58168b1af71a84da996fa82e5800  $w/checks.zip" | sha256sum -c -
unzip -q "$w/checks.zip" -d "$w/in"
(cd "$w/in" && sha256sum --quiet -c SHA256SUMS)
git archive "$rev" seven/papers/p22/{carry,tube}.py seven/lab/refit/{closure,fanlimit} \
    seven/explore/{limits,regrown,frontier,paired,wave,lever,twins,trace,catalogue,mix,r326}.json | tar -xC "$w/in"
(cd "$w/in/seven/lab/refit/fanlimit" && python3 -BSu r326.py)
python3 -BSu "$p/marks326.py" "$w/in" "$w/c"
python3 -BSu "$p/extend.py" "$w/in" "$w/c" generate
python3 -BSu "$p/extend.py" "$w/in" "$w/c"
python3 -BSu "$p/disks.py" "$w/in" "$w/c"
python3 -BSu "$p/supports.py" "$w/in" "$w/c"
