import json,glob,sys
d=sys.argv[1]; R={}
for f in glob.glob(d+'/rows-*.jsonl'):
  for l in open(f):
    if l.strip():
      r=json.loads(l); c=r['ck'][-1]; R[(r['geo'],r['s'],r['p'],r['h'],r['seed'])]=(c['T']==8000 and c['S']>0 and c['I']>0, c['S'], c['I'])
pl=[k for k,v in R.items() if k[0]=='vorplane' and v[0]]
only=[k for k in pl if not R[('vortorus',)+k[1:]][0]]
print(len(pl),'vorplane B runs;',len(only),'where vortorus same seed is not B')
for k in sorted(pl): print(json.dumps({'s':k[1],'p':k[2],'h':k[3],'seed':k[4],'S':R[k][1],'I':R[k][2],'torusB':R[('vortorus',)+k[1:]][0]}))
