# python3 -I fold.py . ../edge  -> scores PREDICTION.md from out-*.jsonl; checks T=8000 against edge/'s rows
import json,glob,sys,statistics as st
d,ed=sys.argv[1],sys.argv[2]
rows=[json.loads(l) for f in sorted(glob.glob(d+'/out-*.jsonl')) for l in open(f) if l.strip()]
erows={(r['s'],r['p'],r['h'],r['seed']):r for f in glob.glob(ed+'/out-*.jsonl') for l in open(f) if l.strip() for r in [json.loads(l)]}
CK=[125,250,500,1000,2000,4000,8000]
print('rows',len(rows),'coarse S,I reproduced',sum(r['same'] for r in rows))
# the T=8000 checkpoint must equal edge/'s row
m8=0;n8=0
for r in rows:
  e=erows.get((r['s'],r['p'],r['h'],r['seed']))
  if e is None: continue
  n8+=1; c=[c for c in r['ck'] if c['t']==8000]
  if c and c[0]['edge']==e['edge']: m8+=1
print(f'T=8000 edge shares equal to edge/ row: {m8} of {n8} with an edge/ row')
def E(c,typ,D):
  e=c['edge'][str(D)]; return None if e[typ] is None else e[typ]/e['area']
ever=0; peak={}
for r in rows:
  mt='S' if r['S']<r['I'] else 'I'
  v=[E(c,mt,5) for c in r['ck']]; v=[x for x in v if x is not None]
  if v and max(v)>=1.5: ever+=1
print('minority = lower cover at T=8000; S in',sum(r['S']<r['I'] for r in rows))
for D in (2,5,10):
  print(f'D={D}:')
  for t in CK:
    v=[];absent=0
    for r in rows:
      mt='S' if r['S']<r['I'] else 'I'; c=[c for c in r['ck'] if c['t']==t]
      if not c: absent+=1; continue
      x=E(c[0],mt,D)
      if x is None: absent+=1
      else: v.append(x)
    mj=[E(c,('I' if r['S']<r['I'] else 'S'),D) for r in rows for c in r['ck'] if c['t']==t]
    mj=[x for x in mj if x is not None]
    print(f'  T={t:5d}: n={len(v)} (minority absent {absent})  median E {st.median(v):.2f}  mean {st.mean(v):.2f}  E>=1.3 in {sum(x>=1.3 for x in v)}  E>1 in {sum(x>1 for x in v)}   majority median {st.median(mj):.2f}')
print(f'runs with E_5 >= 1.5 at any checkpoint: {ever} of {len(rows)}')
