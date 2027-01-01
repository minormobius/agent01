# pullback.sh IN OUT CHUNKS SECS : ease the whole sheet towards the fold in short pieces, the watch list made new each time; only valid results are kept
for x in "" p o; do cp k_$1$x.json k_$2$x.json; done; A=$(python3 -c "
from disks import *
import json
print(','.join(str(v) for v in sorted({v for f in json.load(open('k_$1p.json'))['patch'] for v in tri[at[f]]}-{0})))"); tau=2e-3; dl=.03; X=
for k in $(seq $3); do rm -f k_${2}_n.json
EXTRA="$X" STRICT=$([ -z "$NOORDER" ] && echo 1) TRY=1 ITS=400 RDS=1 EACH=$4 TAU=$tau GOAL=3e-3 RH=2.0 DL=$dl NEAR=.6 WATCH=1 CAP=.3 LOCAL=40 NEWT=$A HOME_=$A HOLD=0 PREV=k_$2.json ORDER=k_${2}o.json PATCH=@k_${2}p.json OMP_NUM_THREADS=1 timeout $((4*$4+120)) python3 gstep_ease.py base_6_1.json 1 7 $((4*$4+100)) k_${2}_n.json 1 > pbo_$2.txt 2>&1; g=$(grep -E "GROW|DREW|CROSS|Error" pbo_$2.txt | cut -c1-110 | tr '\n' ' '); for c in $(grep ^CROSS pbo_$2.txt | cut -d' ' -f2); do X="$X;$c"; done
if [ -f k_${2}_n.json ]; then mv k_${2}_n.json k_$2.json; dl=.03; fi
python3 - $2 "$g" <<'P'
import json,sys,numpy as np
D=json.load(open(f'k_{sys.argv[1]}.json'));d=abs(np.array(D['P'])-np.array(D['fold'])).max(1);print('mean %.3f median %.3f far %.2f beyond 1: %d |'%(d.mean(),np.median(d),d.max(),(d>1).sum()),sys.argv[2],flush=True)
P
done
