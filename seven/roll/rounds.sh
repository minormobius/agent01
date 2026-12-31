#!/bin/bash
# Fewer and fewer voids: fill.sh again and again, each round from the best sheet of the last that exact.py proves.
#   ./rounds.sh START.bin LAYERS OUT ROUNDS [ROLL] [VOIDS]      four fills a round, one core each; OUT/best.bin
set -u; here=$(cd "$(dirname "$0")" && pwd); n=$2; out=$3; roll=${5:-./roll}; voids=${6:-./voids}; mkdir -p "$out"; cp "$1" "$out/best.bin"
count() { python3 -I "$here/exact.py" "$1" 2>/dev/null | awk '/unfinished/ { for (i = 1; i <= NF; i++) if ($i == "of") v = $(i-1) } /^PASS/ { print v }'; }
best=$(count "$out/best.bin"); echo "start: $best voids"
for r in $(seq "$4"); do
  python3 -I "$here/tostate.py" "$out/best.bin" "$out/start.state.bin"; k=0
  for s in "30:4 100:3 1000:3" "30:5 100:2 1000:3" "20:4 100:3 1000:3" "50:4 200:3 1000:3"; do k=$((k+1)); CLOSE=${CLOSE:-100} "$here/fill.sh" "$out/start.state.bin" $n "$out/$k" 1 $((100 * r + k)) "$s" "$roll" "$voids" > "$out/log_${r}_$k.txt" 2>&1 & done; wait
  for k in 1 2 3 4; do v=$(count "$out/$k/filled.bin"); echo "round $r, $k: ${v:-not exact}   $(tail -1 "$out/log_${r}_$k.txt" | cut -c1-120)"; if [ -n "$v" ] && [ "$v" -lt "$best" ]; then best=$v; cp "$out/$k/filled.bin" "$out/best.bin"; fi; done; echo "after round $r: $best voids"
done
