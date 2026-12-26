#!/usr/bin/env bash
# From the root of the audit checkout. Use a fresh scratch directory.
set -euo pipefail
r=8ff7f7aaba1fa81081795d31bddeabadf07f1e1d
w=$(mktemp -d)
printf 'Scratch directory %s\n' "$w"
git show "$r:seven/papers/p22/checks.zip" > "$w/checks.zip"
echo "746b42a9aa0b85af353fbecd1636684217fc58168b1af71a84da996fa82e5800  $w/checks.zip" | sha256sum -c -
unzip -q "$w/checks.zip" -d "$w/in"
(cd "$w/in" && sha256sum --quiet -c SHA256SUMS)
git archive "$r" seven/papers/p22/{carry,tube}.py seven/lab/refit/{closure,fanlimit} \
    seven/explore/{limits,regrown,frontier,paired,wave,lever,twins,trace}.json | tar -xC "$w/in"

p=audits/astra/four-d
m="$p/c-a695565ce474c/motions.py"
f="$p/c-50b1e0f9ea2a8"
d="$p/c-a248b63be3579"
# The owner replays. No display data or code is written back.
(
    cd "$w/in/seven/lab/refit/fanlimit"
    for check in verify_fans refit_fans frontier paired ripple
    do
        python3 -BS "$check.py"
    done
)
# Generate candidate coefficients using the owner's interpolator.
python3 -BS "$p/c-3f07296400705/witness.py" "$w/in" "$w/old" six
python3 -BS "$m" "$w/in" "$w/path" generate
# Independent verification.
python3 -BS "$p/c-3f07296400705/interval.py" "$w/in" "$w/old" six
python3 -BS "$m" "$w/in" "$w/path"
python3 -BS "$f/covers.py" "$w/in" "$w/old" 272
python3 -BS "$f/covers.py" "$w/in" "$w/path" 324 325 338
for check in "$f/front.py" "$f/contacts.py" "$d/propagate.py" "$d/timing.py"
do
    python3 -BS "$check" "$w/in" "$w/path"
done
