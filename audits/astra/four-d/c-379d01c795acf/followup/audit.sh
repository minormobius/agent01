#!/usr/bin/env bash
# Bash, a local agent01 Git object store, Python 3.12 and mpmath 1.3.0.
# The signed jobs additionally require g++ with OpenMP. No pushes or branch changes.
set -euo pipefail
cd "$(dirname "$0")"
root=$(git rev-parse --show-toplevel)
tmp=$(mktemp -d)
echo "Workspace $tmp" >&2
mode=${1:-quick}
[[ $mode == quick || $mode == signed ]]
export PYTHONDONTWRITEBYTECODE=1
export OMP_NUM_THREADS=${OMP_NUM_THREADS:-2}
archive=1d1fe134b1ff57398e62e771b1557667f46bb75e
screw=seven/lab/forever/screw
dirs=()
while read -r key sha; do
  p="$tmp/${sha:0:9}"
  dirs+=("$p")
  mkdir "$p"
  case "${sha:0:9}" in
    87babb72a|5b67e51a0|52327b667|d68b81af4)
      git -C "$root" archive "$sha" "$screw/star*" "$screw/wheel_interval.h" | tar -xC "$p" --strip-components=4
      if [[ ${sha:0:9} == d68b81af4 ]]; then
        git -C "$root" show "$sha:$screw/rank.py" >"$p/rank.py"
      fi
      ;;
    *)
      for plan in orbits strip; do
        git -C "$root" show "$sha:$screw/star_$plan.plan" >"$p/star_$plan.plan"
      done
      ;;
  esac
done < pins.tsv
mkdir "$tmp/data"
git -C "$root" archive "$archive" tmp/corner12 tmp/rows1/N runs/out-{17..23} | tar -xC "$tmp/data"
o=$tmp/87babb72a
n=$tmp/5b67e51a0
r=$tmp/52327b667
t=$tmp/d68b81af4
for source in "$o" "$n" "$r"; do
  for f in "$source"/star*.cpp "$source"/*.h "$source"/star_early.plan; do
    cmp "$f" "$t/${f##*/}"
  done
done

python grid.py "${dirs[@]}"
python inventory.py "${dirs[@]}"
python -B geometry.py
python -B test_route.py
python -BS hulls.py "$tmp/data" "$o/star_early.plan" "$tmp/early.in"
python -BS results.py compare "$tmp/early.in" "$t" "$tmp/data"
python -BS rank/surface.py
python -BS rank/binary.py
python -BS "$t/rank.py"
for src in "$n" "$r" "$t"; do
  d="$src/audit"
  mkdir "$d"
  python -BS "$src/star_frontier.py" --emit "$d/export.in"
  python bands.py "$src" "$d/export.in" "$d" --compare
  python route.py "$src" "$tmp/data" "$d/export.in"
done
python -BS extras.py stages "$n" "$r" "$t" "$tmp/more"
python -BS "$o/star_route.py" "$tmp/data"
python -BS "$n/star_route.py" "$tmp/data"
flags=(-std=c++17 -fsanitize=signed-integer-overflow -fno-sanitize-recover=all)
g++ -O2 "${flags[@]}" -I"$t" bounds.cpp -o "$tmp/bounds"
python -BS cones.py "$tmp/bounds"
g++ -O1 "${flags[@]}" "$o/star_poles.cpp" -o "$tmp/poles"
"$tmp/poles"
if [[ $mode == quick ]]; then exit 0; fi

g++ -O3 -march=native -fopenmp -Wall -Wextra -Werror "${flags[@]}" "$o/star_chain.cpp" -o "$tmp/engine"
"$tmp/engine" 1250000 64 16 500 14 <"$tmp/early.in" >"$tmp/early.out"
python -BS results.py summarize "$tmp/early.in" "$tmp/early.out" "$o/star_early.plan"
for opt in '' --single --pair-collar --collar; do
  python -BS "$o/star_apex.py" ${opt:+"$opt"}
done
for name in middle cone edges roof lift masks range span; do
  python -BS "$o/star_$name.py"
done
python -BS "$o/star_roof.py" --second
python -BS "$o/star_short.py"
python -BS "$o/star_short.py" --strong
python -BS "$n/star_short.py" --half
python -BS "$t/star_arch.py"
python -BS tail.py "$t"
python -BS "$r/star_surf.py"
"$tmp/engine" 420000 64 16 500 14 <"$n/audit/common.in"
for src in "$n" "$r" "$t"; do
  python -BS "$src/star_frontier.py" --replay
done
python -BS extras.py "$r" "$r/audit" "$tmp/engine"
python -BS extras.py "$t" "$tmp/more" "$tmp/engine"
