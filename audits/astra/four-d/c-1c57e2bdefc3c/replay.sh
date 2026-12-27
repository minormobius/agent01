#!/usr/bin/env bash
# From the audit checkout root with the source commits available.
set -euo pipefail
base=audits/astra/four-d
code="$base/c-1c57e2bdefc3c"
corners="$base/c-815777eeb9c1d"
last="$base/c-02754c0a0a0d3"
n=$1
case "$n" in
    373) rev=6657321388944aaac1272ecf4949671179d54b2a ;;
    377|379) rev=01c69b639d937ec87c524dea00f8968eee0826c5 ;;
    384) rev=ddf4483755c9b59c2dd53074251e2d8fb7d09789 ;;
    *) exit 2 ;;
esac
owner=626765716f1f433b5b43777c684c392acd767931
w=$(mktemp -d)
printf 'Scratch directory %s\n' "$w"
git show "$rev:seven/papers/p22/checks.zip" > "$w/checks.zip"
echo "746b42a9aa0b85af353fbecd1636684217fc58168b1af71a84da996fa82e5800  $w/checks.zip" | sha256sum -c -
unzip -q "$w/checks.zip" -d "$w/in"
(cd "$w/in" && sha256sum --quiet -c SHA256SUMS)
mapfile -t extra < <(git ls-tree -r --name-only "$rev" seven/explore seven/lab/corners |
    grep -E 'seven/explore/(limits|regrown|frontier|paired|wave|lever|twins|trace|catalogue|mix|r326|two-waves|wave-choices|return-choices|return-fold|double-pass|four-tips|frontier-fit|open566-fit|open567-fit|pass-choices|six-choices|six-tips|tip-choices)\.json$|^seven/lab/corners/')
git archive "$rev" seven/papers/p22/{carry,tube}.py seven/lab/refit/{closure,fanlimit} "${extra[@]}" | tar -xC "$w/in"
if test "$n" = 379; then
    git archive "$owner" seven/lab/corners/{r657,r561}.json | tar -xC "$w/in"
    (cd "$w/in/seven/lab/corners"
     sha256sum -c <<'SUM'
1b0b41b7d56496f58560dd98cc4e6f096e8cfa66860013d09a26290198521fed  r657.json
2ad42856bb6e3139957e1776032969a031d0510aeea394968cad669441f36fcc  r561.json
SUM
    )
fi
args=("$w/in" "$w/c" "$n" waves)
python3 -BSu "$code/extended.py" "${args[@]}" generate
case "$n" in
    373|377)
        python3 -BSu "$code/families.py" "${args[@]}"
        python3 -BSu "$code/charges.py" "${args[@]}" ;;
    379|384)
        python3 -BSu "$corners/separation.py" "${args[@]}" ;;
esac
if test "$n" = 384; then
    python3 -BSu "$last/exclusions.py" "${args[@]}"
    python3 -BSu "$last/hinges.py" "${args[@]}"
fi
# Optional owner replays on the scratch copy only.
if test "${2:-}" = owner; then
    cd "$w/in/seven/lab/refit/fanlimit"
    case "$n" in
        373) python3 -BSu return_fold.py ;;
        377) python3 -BSu double_pass.py && python3 -BSu four_tips.py ;;
        384) python3 -BSu last_gap.py ;;
    esac
fi
