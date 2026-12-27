#!/usr/bin/env bash
# Run from the audit checkout root. Only scratch files are created.
set -euo pipefail
p=audits/astra/four-d/c-d37346e180ddc
rev=f8cc1b83f4981aeca0dfcce42cb97175d9496e7d
w=$(mktemp -d)
printf 'Scratch directory %s\n' "$w"
git show "$rev:seven/papers/p22/checks.zip" > "$w/checks.zip"
echo "746b42a9aa0b85af353fbecd1636684217fc58168b1af71a84da996fa82e5800  $w/checks.zip" | sha256sum -c -
unzip -q "$w/checks.zip" -d "$w/in"
(cd "$w/in" && sha256sum --quiet -c SHA256SUMS)
git archive "$rev" seven/papers/p22/{carry,tube}.py seven/lab/refit/{closure,fanlimit} \
    seven/explore/{limits,regrown,frontier,paired,wave,lever,twins,trace,catalogue,mix,r326,two-waves,wave-choices}.json | tar -xC "$w/in"
(cd "$w/in/seven/lab/refit/fanlimit" && python3 -BSu two_waves.py)
old="$p/../c-366696fd51776"
python3 -BSu "$old/extend.py" "$w/in" "$w/c" waves generate
python3 -BSu "$old/extend.py" "$w/in" "$w/c" waves
python3 -BSu "$p/waves.py" "$w/in" "$w/c" waves
python3 -BSu "$p/waves.py" "$w/in" "$w/c" waves supports
