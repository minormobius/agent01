#!/bin/bash
# How near to the fold can the joined 31-triangle piece live, and how near lock 11?   bash limits.sh    about a minute and a half
here=$(cd "$(dirname "$0")" && pwd); export SEVEN_LAB=$(cd "$here/../../../../../.." && pwd) OMP_NUM_THREADS=1
t=$(mktemp -d); cp "$here"/*.py "$here"/surfaces/*.json "$here"/patches/*.json "$t"; cp "$here"/sheets/open_joined_31.json "$t"/s31.json; cp "$here"/sheets/lock_11_start.json "$t"/s11.json; cd "$t"
one(){ for g in 3e-3 1e-3 3e-4 1e-4 5e-5 2.5e-5 1.2e-5 6e-6 3e-6; do c=1; case $g in 3e-3|1e-3|3e-4|1e-4) c=;; esac
  CARRY=$c NEAR=.35 TAU=$g SH=10 PREV=$1.json ORDER=$2_order.json PATCH=@$2.json python3 pull.py base_6_1.json 1 6 60 $1.json 1 2>&1 | grep -E "PULL|Error" | sed 's/, crossings.*//'; done; }
one s31 joined_31 > a & one s11 lock_11 > b & wait; cat a b
