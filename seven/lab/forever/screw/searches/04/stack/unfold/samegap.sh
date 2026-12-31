#!/bin/bash
# Measure sheets at one gap: open each up, then pull it in to gap 0.003, 0.002, 0.001.   bash samegap.sh [SHEET ...]
# Without arguments: six sheets from 52 to 103 triangles, about fifteen minutes one after another.
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
[ $# = 0 ] && set -- hard_core_52 core_joined_58 hard_core_90 hard_core_97 both_locks_99 both_locks_103
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cd "$t"
for h in "$@"; do cp "$here"/sheets/$h.json w.json; q="ORDER=${h}_order.json PATCH=@$h.json"
  env $q STRICT=1 TRY=1 ITS=40 GOAL=4e-3 RH=.65 DL=.03 WATCH=1 CAP=.5 PREV=w.json timeout 200 python3 gstep.py base_6_1.json 1 7 60 o.json 1 2>&1 | grep -o "margin [0-9.e-]*"; [ -f o.json ] && mv o.json w.json
  for g in 3e-3 2e-3 1e-3; do env $q NEAR=.3 TAU=$g SH=25 PREV=w.json python3 pull.py base_6_1.json 1 7 60 o.json 1 2>&1 | grep PULL | cut -c1-105; [ -f o.json ] && mv o.json w.json; done; mv w.json same_$h.json; done
echo "sheets in $t"
