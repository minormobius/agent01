# python3 -I fold.py .  -> scores PREDICTION.md from out-*.jsonl
import json,glob,sys,statistics as st
d=sys.argv[1]; rows=[json.loads(l) for f in sorted(glob.glob(d+'/out-*.jsonl')) for l in open(f) if l.strip()]
print('rows',len(rows),'reproduced',sum(r['same'] for r in rows))
def E(r,D):
  m='S' if r['S']<r['I'] else 'I'; e=r['edge'][str(D)]; return e[m]/e['area']
for name,grp in [('plane-only B',[r for r in rows if not r['torusB']]),('B on both',[r for r in rows if r['torusB']]),('all',rows)]:
  if not grp: continue
  print(f"{name}: n={len(grp)}  minority S in {sum(r['S']<r['I'] for r in grp)}")
  for D in (2,5,10):
    v=[E(r,D) for r in grp]; print(f"  D={D}: median E {st.median(v):.2f}  mean {st.mean(v):.2f}  E>1 in {sum(x>1 for x in v)}  E=0 in {sum(x==0 for x in v)}")
  for s in (1,2,5,10):
    v=[E(r,5) for r in grp if r['s']==s]
    if v: print(f"    s={s}: n={len(v)} median E5 {st.median(v):.2f}  E5>1 in {sum(x>1 for x in v)}")
# majority type, as a control
v=[ (r['edge']['5']['I' if r['S']<r['I'] else 'S']/r['edge']['5']['area']) for r in rows]
print('control, majority type, all: median E5 %.2f' % st.median(v))
