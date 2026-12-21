#!/usr/bin/env bash
# Run from this directory. Argument is an unpacked tree of the specified revision.
set -euo pipefail
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1
python3 wing.py "$1" > wing.json
python3 window.py > window.svg
(
  python3 section.py .1 6 .75 80 1600 .025
  python3 section.py .1 0 .75 80 1600
  python3 section.py .1 4 .75 80 1600
  python3 section.py .05 4 .75 80 1600
  python3 section.py .1 6 1 80 1600
) | grep -v '^#' > section.txt
(
  for row in '.62 20' '.75 40' '.75 80' '1 40' '1.25 20'; do
    read -r density radius <<< "$row"
    echo "case $density $radius"
    python3 modes.py "$density" "$radius" | grep '^mode'
  done
) > modes.txt
