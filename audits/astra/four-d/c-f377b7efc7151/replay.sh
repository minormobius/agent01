#!/usr/bin/env bash
set -euo pipefail
unset PYTHONOPTIMIZE
here=$(cd "$(dirname "$0")" && pwd)
cd "$(git -C "$here" rev-parse --show-toplevel)"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
export PYTHONPATH="$here/../c-ba279ce9c0d67${PYTHONPATH:+:$PYTHONPATH}"
mkdir "$tmp/series"
git archive "df538b74445073ccc5cb039f3680bdeb9860890e:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/series"
echo "series at df538b74445073ccc5cb039f3680bdeb9860890e"
(cd "$tmp/series" && python3 -BS shrink.py && python3 -BS series.py)
mkdir "$tmp/fan"
git archive "ec6b51cfa3fb99e7a07fdfa1e7ead0dc7f01bd3e:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/fan"
echo "fan at ec6b51cfa3fb99e7a07fdfa1e7ead0dc7f01bd3e"
(cd "$tmp/fan" && python3 -BS fan.py)
mkdir "$tmp/pole"
git archive "43c3d7b0f715ab025d9ed728280ee127adc1c833:seven/lab/forever/screw/searches/07" | tar -x -C "$tmp/pole"
echo "pole at 43c3d7b0f715ab025d9ed728280ee127adc1c833"
(cd "$tmp/pole" && python3 -BS pole.py)
python3 -B "$here/contraction.py"
python3 -B "$here/reference.py" "$tmp/pole/fourchain.py"
python3 -B "$here/paths.py" "$tmp/series/series.py" "$tmp/fan/fan.py"
