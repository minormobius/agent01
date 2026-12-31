import json,glob,sys,collections
d=sys.argv[1]
rows=[]
for f in sorted(glob.glob(d+'/sample-*.json')):
    rows+=json.load(open(f))
kd=json.load(open(d+'/key-dids.json'))
if isinstance(kd,dict):
    cnt={k:(len(v) if isinstance(v,list) else v) for k,v in kd.items()}
else:
    print('kd type',type(kd));sys.exit()
shared=lambda k: cnt.get(k,0)>=2
seen=set();n=0;self_=[];
for r in rows:
    g=r.get('genesisKeys')
    if not g or r['did'] in seen: continue
    seen.add(r['did']);n+=1
    if not any(shared(k) for k in g): self_.append(r)
spam=lambda e: e and ('pds.trump.com' in e or (e.endswith('.bsky.network') and 'host.bsky.network' not in e))
print('readable',n,'self',len(self_))
c=[r for r in self_ if not spam(r.get('endpoint') or '')]
print('nonspam self',len(c), collections.Counter((r.get('endpoint') or '').split('//')[-1] for r in c))
hits=0
for r in c:
    ks=r.get('keys') or []
    flags=''.join('S' if shared(k) else 'u' for k in ks)
    hit=any(not shared(ks[i]) and any(shared(k) for k in ks[i+1:]) for i in range(len(ks)))
    hits+=hit
    print(r['did'][-10:], (r.get('endpoint') or '')[-30:], flags, len(r.get('keyChanges') or []), 'HIT' if hit else '')
print('hits among non-spam self-minted:',hits)
