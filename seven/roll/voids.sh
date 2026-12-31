#!/bin/bash
# Choose the corners of ring n-1 that are to stay unfinished first, then grow the rest of layer n in full:
#   ./voids.sh SHEET_(n-1).bin LAYERS SHARE MINUTES OUT [THREADS] [random|even|FILE] [SEED] [ROLL] [VOIDS]
# The three stages of deep.sh, but stars further in than layer n are never cut (ESC=8 allows it, as in deep.sh; that left creases closed on something), then
# voids.cpp closes it, opening a few more voids if it must: OUT/closed.bin.
set -u; from=$1; n=$2; q=$3; minutes=$4; out=$5; th=${6:-1}; how=${7:-random}; seed=${8:-1}; roll=${9:-./roll}; voids=${10:-./voids}; mkdir -p "$out"; end=$(( $(date +%s) + minutes * 60 ))
case $how in random) V="--voids $q --voidseed $seed";; even) V="--voids $q --voideven";; *) V="--voidfile $how";; esac
C="--threads $th --dt .02 --mu 3e-6 --margin .7 --skin .15 --hub .1 --seed $seed --out $out --every 30 --level 1e-4"
$roll --from "$from" --to $n $C $V --settle 60 --tol .02 --cut .01 --rest 150 --trim 1 --escalate ${ESC:-1000000} --minutes ${GROW:-4}
$roll --resume "$out/state.bin" --to $n $C $V --tol .15 --cut .002 --rest 100 --trim 1 --escalate 1000 --plantevery 10 --minutes ${FILL:-2} --harden 1
$roll --resume "$out/state.bin" --to $n $C $V --tol .15 --cut 0 --plantevery 20 --budodds 1 --mc 5 --mcsay --mcdt .045 --pick 10 --around .6 --ecap ${ECAP:-1} --harden 1.12 --calm 1000000 --p8 1 --p7 0 --done 1e-9 --minutes $(( (end - $(date +%s)) / 60 ))
k=$(cat "$out/k.txt"); $voids "$out/state.bin" "$out/closed.bin" --threads $th --seconds ${CLOSE:-300} --every 20 --stiff $k --mu 3e-6 --reach .07 --batch .0004
