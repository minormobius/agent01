#!/bin/bash
# Choose the corners of ring n-1 that are to stay unfinished first, then grow the rest of layer n in full:
#   ./voids.sh SHEET_(n-1).bin LAYERS SHARE MINUTES OUT [THREADS] [random|even|FILE] [SEED] [ROLL]
# The three stages of deep.sh. Ends with OUT/part_n.bin, exact, or runs out of time.
set -u; from=$1; n=$2; q=$3; minutes=$4; out=$5; th=${6:-1}; how=${7:-random}; seed=${8:-1}; roll=${9:-./roll}; mkdir -p "$out"; end=$(( $(date +%s) + minutes * 60 ))
case $how in random) V="--voids $q --voidseed $seed";; even) V="--voids $q --voideven";; *) V="--voidfile $how";; esac
C="--threads $th --dt .02 --mu 3e-6 --margin .7 --skin .15 --hub .1 --seed $seed --out $out --every 30 --level 1e-4"
$roll --from "$from" --to $n $C $V --settle 60 --tol .02 --cut .01 --rest 150 --trim 1 --escalate 8 --minutes ${GROW:-4} && exit 0
$roll --resume "$out/state.bin" --to $n $C $V --tol .15 --cut .002 --rest 100 --trim 1 --escalate 1000 --plantevery 10 --minutes ${FILL:-2} --harden 1 && exit 0
$roll --resume "$out/state.bin" --to $n $C $V --tol .15 --cut 0 --plantevery 20 --budodds 1 --mc 5 --mcsay --mcdt .045 --pick 10 --around .6 --ecap ${ECAP:-1} --harden 1.12 --calm 1000000 --minutes $(( (end - $(date +%s)) / 60 ))
