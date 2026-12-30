#!/bin/bash
# Many sheets: ./ensemble.sh SEED0 LAYERS MINUTES OUT [BIN]   one roll a core, seeds SEED0, SEED0 + 1, ... until time is up.
# OUT/sheets.jsonl gets one line of measurements for every finished layer from the third on (see measure.cpp),
# OUT/log.txt one line a seed, OUT/sheets/ the outermost sheet of each seed.
set -u; s0=$1; n=$2; minutes=$3; out=$4; bin=${5:-.}; mkdir -p "$out/sheets"; end=$(( $(date +%s) + minutes * 60 )); cores=$(nproc)
one() { local core=$1 seed=$((s0 + $1)); while [ $(date +%s) -lt $end ]; do local d="$out/w$core"; rm -rf "$d"; mkdir -p "$d"
    OMP_NUM_THREADS=1 timeout $(( end - $(date +%s) + 1 )) "$bin/roll" --to $n --threads 1 --seed $seed --out "$d" --dt .02 --mu 3e-6 --margin .7 --skin .15 --hub .1 --level 1e-4 --settle 60 --minutes ${LIMIT:-8} --every 1000 > "$d/log" 2>&1; local rc=$?
    echo "seed $seed rc $rc $(grep -E 'LAYER' "$d/log" | sed -E 's/LAYER ([0-9]+) done: ([0-9.]+)s \(\+([0-9.]+)s.*, ([0-9]+) its, ([0-9]+) cuts, crossings ([0-9]+), gap ([0-9.]+).*/L\1 \2+\3s \4its \5cuts x\6 g\7/' | tr '\n' ' ') $(grep 'out of time' "$d/log")" >> "$out/log.$core"
    for l in $(seq 3 $n); do [ -f "$d/sheet_$l.bin" ] && OMP_NUM_THREADS=1 "$bin/measure" "$d/sheet_$l.bin" | sed "s#\"file\":\"[^\"]*\"#\"seed\":$seed#" >> "$out/m.$core"; done
    [ $rc = 0 ] && cp "$d/sheet_$n.bin" "$out/sheets/s${seed}_$n.bin"; seed=$((seed + cores)); done; rm -rf "$out/w$core"; }
for c in $(seq 0 $((cores - 1))); do one $c & done; wait
cat "$out"/m.* > "$out/sheets.jsonl"; cat "$out"/log.? > "$out/log.txt"; rm -f "$out"/m.* "$out"/log.?; wc -l "$out/sheets.jsonl" "$out/log.txt"
