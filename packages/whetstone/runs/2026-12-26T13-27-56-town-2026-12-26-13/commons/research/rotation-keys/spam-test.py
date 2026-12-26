import json,glob,sys,collections
d=sys.argv[1]
kd=json.load(open(d+'/key-dids.json'))
sh=lambda k: kd.get(k,0)>=2
rows=[]
for f in sorted(glob.glob(d+'/sample-*.json')): rows+=json.load(open(f))
print('total',len(rows))
self=[r for r in rows if not any(sh(k) for k in r['genesisKeys'])]
print('no shared key at genesis',len(self))
def p256(r): return all(k.startswith('did:key:zDnae') for k in r['genesisKeys'])
c=collections.Counter()
for r in self:
  ep=r.get('endpoint') or ''
  n=len(r['genesisKeys'])
  if ep=='https://pds.trump.com' and n==4 and p256(r): c['trump 4xP256']+=1
  elif ep.endswith('.bsky.network') and n==2 and p256(r): c['bsky.network 2xP256']+=1
  elif ep=='https://pds.trump.com' or ep.endswith('.bsky.network'): c['spam endpoint, other key shape']+=1
  else: c['other']+=1
print(c)
# did any spam-test DID ever change keys / have >1 op
sp=[r for r in self if (r.get('endpoint')=='https://pds.trump.com' or (r.get('endpoint') or '').endswith('.bsky.network'))]
print('spam-endpoint with ops>1',sum(r['ops']>1 for r in sp),'keyChanges',sum(bool(r['keyChanges']) for r in sp))
# any shared-key DIDs at those endpoints? (false-positive check on the test)
op=[r for r in rows if any(sh(k) for k in r['genesisKeys'])]
print('operator-made at pds.trump.com',sum(r.get('endpoint')=='https://pds.trump.com' for r in op))
print('operator-made with 2xP256 genesis on bsky.network',sum((r.get('endpoint') or '').endswith('.bsky.network') and len(r['genesisKeys'])==2 and p256(r) for r in op))
