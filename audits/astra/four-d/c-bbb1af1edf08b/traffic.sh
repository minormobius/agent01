#!/usr/bin/env bash
set -euo pipefail
mkdir -p trials
# Resume only on the same input revision and runtime.
run_a11_trial(){
  f=trials/$1-$2-$3.json
  if [[ ! -s $f ]]; then
    "${NODE_BIN:-node}" trial.mjs "$@" > "$f.tmp"
    mv "$f.tmp" "$f"
  fi
}
export -f run_a11_trial
xargs -n3 -P "${JOBS:-4}" bash -c 'run_a11_trial "$@"' _ <<'CASES'
cube 1 5
p72 1 5
p36 1 5
diag 4 2
diag 1 2
fine 1 2
fine 4 2
diag 2 2
fine 2 2
diag 3 2
fine 3 2
diag 5 2
fine 5 2
diag 6 2
fine 6 2
diag 7 2
fine 7 2
diag 8 2
fine 8 2
swap 1 5
regroup 1 5
land 2 3
land 3 3
land 4 3
land 5 3
land 7 3
land 8 3
land 6 4
land 7 4
land 8 4
land 1 4
land 1 3
land 6 3
cube 1 4
land 5 4
uniform 1 3
uniform 2 3
uniform 3 3
uniform 4 3
uniform 5 3
uniform 6 3
uniform 7 3
uniform 8 3
pairs 1 3
pairs 2 3
pairs 3 3
pairs 4 3
pairs 5 3
pairs 6 3
pairs 7 3
pairs 8 3
CASES
python3 check.py --collect
