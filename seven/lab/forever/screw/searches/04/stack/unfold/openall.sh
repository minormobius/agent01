#!/bin/bash
# openall.sh IN OUT ROOM : open the whole sheet wide, two step sizes at once, first to finish wins
rm -f k_$2.json; for d in .005 .01; do (STRICT=1 TRY=1 ITS=200 GOAL=1e-2 RH=$3 DL=$d WATCH=1 CAP=.5 PREV=k_$1.json ORDER=k_${1}o.json PATCH=@k_${1}p.json OMP_NUM_THREADS=1 EACH=${OPENSECS:-420} timeout 700 python3 gstep_ease.py base_6_1.json 1 7 600 k_${2}_$d.json 1 > op_${2}_$d.txt 2>&1) & done; wait -n; [ -f k_${2}_.005.json ] || [ -f k_${2}_.01.json ] || wait
for d in .005 .01; do [ -f k_${2}_$d.json ] && mv k_${2}_$d.json k_$2.json && grep GROW op_${2}_$d.txt | sed -E 's/.*margin/margin/' | cut -c1-60; done; for p in $(pgrep -f "k_${2}_\.0"); do kill $p; done 2>/dev/null; rm -f k_${2}_.0*.json; for x in p o; do cp k_$1$x.json k_$2$x.json; done; true
