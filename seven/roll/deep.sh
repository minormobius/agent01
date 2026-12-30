#!/bin/bash
# One deep sheet: ./deep.sh SEED LAYERS MINUTES OUT [ROLL]   (all cores)
# Layers 1 .. n-1 as usual; the last one in three stages, each going on from the state the one before left:
#   grow   everything planted, strained rim stars cut and planted again, at a low tolerance
#   fill   a higher tolerance, few cuts: the last gaps close and the sheet is complete, though its edges are off by a few per cent
#   relax  local Monte Carlo, springs stiffened each time the energy has come down, until every edge is within a thousandth
set -u; seed=$1; n=$2; minutes=$3; out=$4; roll=${5:-./roll}; mkdir -p "$out"; end=$(( $(date +%s) + minutes * 60 ))
C="--threads $(nproc) --dt .02 --mu 3e-6 --margin .7 --skin .15 --hub .1 --seed $seed --out $out --every 60"
[ -f "$out/sheet_$((n-1)).bin" ] || $roll --to $((n-1)) $C --level 1e-4 --settle 60 --minutes 15 || exit 3
left() { echo $(( (end - $(date +%s)) / 60 )); }
if [ ! -f "$out/stage" ]; then
  $roll --from "$out/sheet_$((n-1)).bin" --to $n $C --level 1e-4 --settle 60 --tol .02 --cut .01 --rest 150 --trim 1 --escalate 8 --minutes ${GROW:-2.5}; echo 1 > "$out/stage"
  $roll --resume "$out/state.bin" --to $n $C --level 1e-4 --tol .15 --cut .002 --rest 100 --trim 1 --escalate 1000 --plantevery 10 --minutes ${FILL:-1.5} --harden 1; echo 2 > "$out/stage"
fi
k=1; [ -f "$out/k.txt" ] && k=$(cat "$out/k.txt")
$roll --resume "$out/state.bin" --to $n $C --k0 $k --tol .15 --cut 0 --plantevery 20 --budodds 1 --mc 5 --mcsay --mcdt .045 --pick 10 --around .6 --ecap ${ECAP:-1.9} --harden 1.12 --calm 1000000 --minutes $(left)
