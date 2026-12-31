#!/bin/bash
# Grow a sheet towards a plan with room, pull it in, again and again.   bash breathe.sh [START] [PLAN] [ROOM] [ROUNDS] [GROW SECONDS] [PULL SECONDS] [SEED]
# Without arguments: the hard core, 52 triangles, then two rounds towards the 124; about seven minutes, 62 triangles on a busy machine.
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1 CLR=.0003 CORE=core_both_locks.json
s=${1:-hard_core_52}; p=${2:-plan_124_core}; rm=${3:-.65}; n=${4:-2}; gs=${5:-150}; ps=${6:-20}; sd=${7:-700}
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/$s.json "$t"/k_r0.json; cp "$here"/sheets/hard_core_50.json "$t"/h.json; cd "$t"
[ -z "$1" ] && RH=.65 GOAL=1e-3 python3 swap.py hard_core_50 plan_core_52 h.json core 60 141 | tail -2
cp $s.json k_r0p.json; cp ${s}_order.json k_r0o.json
for i in $(seq 1 $n); do a=r$((i-1)); b=r$i; for x in "" p o; do cp k_$a$x.json k_$b$x.json; done; cp k_${a}p.json $a.json; cp k_${a}o.json ${a}_order.json
  ADD=12 RH=$rm GOAL=1e-3 timeout $((gs+90)) python3 swap.py $a $p k_$a.json $b $gs $((sd+i)) | tail -1 | cut -c1-40
  for g in 5e-3 2e-3 1e-3; do NEAR=.3 TAU=$g SH=$ps PREV=k_$b.json ORDER=k_${b}o.json PATCH=@k_${b}p.json python3 pull.py base_6_1.json 1 7 60 w.json 1 2>&1 | grep PULL | cut -c1-110; [ -f w.json ] && mv w.json k_$b.json; done; done
python3 certify.py k_r$n.json; echo "sheets in $t"
