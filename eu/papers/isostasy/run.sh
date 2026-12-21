#!/usr/bin/env bash
# bash papers/isostasy/run.sh /path/to/europa.zip /new/output/folder [workers]
set -euo pipefail
scripts=$(cd "$(dirname "$0")" && pwd)
archive="$1"
dest=$(realpath -m "$2")
jobs=${3:-2}
[[ "$jobs" =~ ^[1-9][0-9]*$ ]] || exit 2
mkdir "$dest"
if [[ "$archive" == --bundled ]]; then
  cd "$scripts/../../inputs"
else
  archive=$(realpath "$archive")
  mkdir "$dest/source"
  cd "$dest/source"
  echo "029fca1e094c6e1f62facf090df3ad9c6e4ed835a823fc139c871aecc8323337  $archive" | sha256sum -c -
  unzip -q "$archive"
fi
sha256sum --quiet -c SHA256SUMS
export OPENBLAS_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
python3 "$scripts/aggregate.py" "$dest"
pids=()
for ((j=0;j<jobs;j++)); do
  node "$scripts/generate.mjs" "$dest" "$j" "$jobs" &
  pids+=("$!")
done
for pid in "${pids[@]}"; do wait "$pid"; done
python3 "$scripts/score.py" "$dest"
sha256sum --quiet -c SHA256SUMS
cmp "$scripts/summary.csv" "$dest/summary.csv"
echo "Matched all summary entries."
