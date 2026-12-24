#!/usr/bin/env bash
# Run from the root of the Astra checkout. Requires the specified commit object.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
audit="$PWD/audits/astra/four-d/c-20a40c81791b2"
revision=de98eb6342b9b8782cb0caa666aa5897cbfca39f
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export PYTHONDONTWRITEBYTECODE=1
git show "$revision:seven/papers/p4/checks.zip" > "$tmp/checks.zip"
cd "$tmp"
echo '2e26763347e9c6243c8d1c9f0b01f8f99ed6a3a928027fddef1504090158061f  checks.zip' | sha256sum -c -
python3 -S -m zipfile -e checks.zip .
sha256sum -c --quiet SHA256SUMS
python3 -S "$audit/verify.py" seven > result
diff -u "$audit/results.json" result
echo "Independent integer checks matched"
for stage in "$@"
do
    case "$stage" in
        reference)
            python3 -S seven/lab/refit/bridges/complete/verify_full.py > frames
            diff -u seven/lab/refit/bridges/complete/run.txt frames
            python3 -S seven/papers/p4/check.py > folds
            diff -u seven/papers/p4/run.txt folds
            echo "Both reference transcripts matched"
            ;;
        search)
            python3 "$audit/search.py" seven > proposed
            diff -q "$audit/witnesses.json" proposed
            echo "New witness search reproduced"
            ;;
        *)
            echo "Optional stages are reference and search" >&2
            exit 1
            ;;
    esac
done
