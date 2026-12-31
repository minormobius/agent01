#!/bin/bash
# How few corners of ring n-1 can stay unfinished? Starts from an exact sheet of n-1 layers and fills in the fans of layer n one at a time, then closes.
#   ./fill.sh STATE.bin LAYERS OUT THREADS SEED "K:MINUTES K:MINUTES ..." [ROLL] [VOIDS]
# A fan is worth .05 of energy: at stiffness K it is kept when the edges round it stretch by no more than about sqrt(.1/K) in all. So the first
# stage fills loosely, the later ones trade strained fans for places where they fit. Ends with OUT/filled.bin, exact, checked for crossings by voids.
# STATE.bin: roll's state; tostate.py makes one from a sheet. Nothing further in than layer n is asked to be cut (--p8 1).
set -u; from=$1; n=$2; out=$3; th=$4; seed=$5; stages=$6; roll=${7:-./roll}; voids=${8:-./voids}; mkdir -p "$out"; k=10
for s in $stages; do k=${s%:*}; $roll --to $n --resume "$from" --out "$out" --threads $th --noplant --mc 20 --mcfrom -1 --mcsteps 5 --fillodds .9 --p8 1 --p7 0 --done 0 --k0 $k --bonus .05 --minutes ${s#*:} --mcsay --every 20 --seed $seed; from="$out/state.bin"; done
OMP_NUM_THREADS=$th $voids "$from" "$out/filled.bin" --threads $th --seconds ${CLOSE:-300} --every 20 --stiff $k --mu 3e-6 --reach .07 --batch .0004
