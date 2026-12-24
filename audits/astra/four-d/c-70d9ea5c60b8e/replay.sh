#!/usr/bin/env bash
# From a checkout containing this folder and the earlier Astra audit.
# Requires git, Python with python-flint 0.9.0, and the two commit objects.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
here=audits/astra/four-d/c-70d9ea5c60b8e
p2=08e0bad5396be80f624de08767d2eb6624b6e0b2
p3=e447d9075226b8cd3d2ced3f4d65c1d537904895
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export PYTHONDONTWRITEBYTECODE=1
git archive "$p3" seven/{papers/p3,lab/refit}/frame.json | tar -x -C "$tmp"
python3 "$here/frames.py" "$tmp/seven" > "$tmp/frames.json"
diff -u "$here/frames.json" "$tmp/frames.json"
python3 "$here/sectors.py" > "$tmp/sectors.txt"
diff -u "$here/sectors.txt" "$tmp/sectors.txt"
echo "Astra frame and sector checks matched"
if [[ ${1:-} == reference ]]; then
    git archive "$p2" seven/papers/p2/{proof,example}.py | tar -x -C "$tmp"
    git archive "$p3" 'seven/papers/p3/*.py' 'seven/papers/p3/*.json' \
        seven/papers/p3/{prior,run}.txt seven/lab/refit/{stages.py,check.py,run.txt} | tar -x -C "$tmp"
    cd "$tmp/seven"
    python3 -S papers/p2/proof.py
    python3 -S papers/p2/example.py
    python3 -S papers/p3/audit.py before > previous
    diff -u papers/p3/prior.txt previous
    python3 -S papers/p3/verify.py > paper
    diff -u papers/p3/run.txt paper
    python3 -S lab/refit/check.py > extension
    diff -u lab/refit/run.txt extension
    echo "All three frame transcripts matched"
fi
