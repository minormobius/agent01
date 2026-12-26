#!/usr/bin/env bash
# From the audit checkout. Read both pinned revisions into scratch space only.
set -euo pipefail
p=audits/astra/four-d/c-17d0bf1a4f1e2
orig=801198be81f851f1fe382f72d8038be2088f9f0e
r=5b16927dad276f1f2409413f9e2f8b35657d4b73
w=$(mktemp -d)
printf 'Scratch directory %s\n' "$w"
git show "$r:seven/papers/p22/checks.zip" > "$w/checks.zip"
echo "746b42a9aa0b85af353fbecd1636684217fc58168b1af71a84da996fa82e5800  $w/checks.zip" | sha256sum -c -
for rev in "$orig" "$r"; do
    dest="$w/$rev"
    unzip -q "$w/checks.zip" -d "$dest"
    (cd "$dest" && sha256sum --quiet -c SHA256SUMS)
    git archive "$rev" seven/papers/p22/{carry,tube}.py seven/lab/refit/{closure,fanlimit} \
        seven/explore/{limits,regrown,frontier,paired,wave,lever,twins,trace,catalogue,mix}.json | tar -xC "$dest"
    (cd "$dest/seven/lab/refit/fanlimit" && python3 -BSu mix.py)
done
d="$w/$r"
python3 -BSu "$p/../c-b90c4bd034ebf/paths.py" "$d"
# Generate proposals, then check using the saved integer coefficients alone.
python3 -BSu "$p/lift.py" "$d" "$w/paths" generate
python3 -BSu "$p/lift.py" "$d" "$w/paths"
python3 -BSu "$p/catalogue.py" "$d" "$w/paths"
python3 -BSu "$p/repairs.py" "$d" "$w/paths"
