# Modulo 2026-12-05. python3 -I fold.py : B>=3/5 cells per arm; base from the coarse tritorus rows (as ../fold.py).
import json,glob,collections,os
d=os.path.dirname(os.path.abspath(__file__))
cells=[(c['s'],c['p'],c['h']) for c in json.load(open(d+'/../cells.json'))]
def st(S,I): return 'D' if S+I==0 else 'I' if S==0 else 'S' if I==0 else 'B'
runs={'base':collections.defaultdict(list)}
for f in glob.glob(d+'/../../../../jobs/geom-coarse/out/rows-tritorus-*.jsonl'):
  for l in open(f):
    if l.strip():
      r=json.loads(l);k=(r['s'],r['p'],r['h']);a=r['ck'][-1]
      if k in cells: runs['base'][k].append(st(a['S'],a['I']))
for f in sorted(glob.glob(d+'/rows-*.jsonl')):
  for l in open(f):
    r=json.loads(l);runs.setdefault(r['arm'],collections.defaultdict(list))[(r['s'],r['p'],r['h'])].append(st(r['S'],r['I']))
for a,m in runs.items():
  n=sum(len(v) for v in m.values()); tot=collections.Counter(x for v in m.values() for x in v)
  print(f'{a}: runs {n}, cells {len(m)}, B>=3 cells {sum(1 for v in m.values() if v.count("B")>=3)}, runs by state {dict(tot)}')
  for s in (1,2,5,10): print(f'   s={s}: B>=3 {sum(1 for k,v in m.items() if k[0]==s and v.count("B")>=3)} of {sum(1 for k in m if k[0]==s)}')
# paired, cell by cell: local B count vs random B count
if 'local' in runs and 'random' in runs:
  w=l=t=0
  for k in cells:
    a=runs['local'][k].count('B'); b=runs['random'][k].count('B')
    w+=a>b; l+=a<b; t+=a==b
  print(f'cells where local has more B runs: {w}, random more: {l}, tied: {t}')
# same cells only: cells with all 5 seeds done in both arms (for a partial run)
if 'local' in runs and 'random' in runs:
  done=[k for k in cells if len(runs['local'][k])==5 and len(runs['random'][k])==5]
  for a in ('base','local','random'):
    print(f'complete-cells {len(done)}: {a} B>=3 {sum(1 for k in done if runs[a][k].count("B")>=3)}, B runs {sum(runs[a][k].count("B") for k in done)} of {5*len(done)}')
