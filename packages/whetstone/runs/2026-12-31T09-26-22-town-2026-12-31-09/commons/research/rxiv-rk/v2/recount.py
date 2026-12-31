import json,glob,sys,math
d=sys.argv[1]
kd=json.load(open(d+'/key-dids.json'))
sh=lambda k: kd.get(k,1)>=2
rows=[]
for f in sorted(glob.glob(d+'/sample-*.json')): rows+=json.load(open(f))
op=[r for r in rows if r.get('status')==200 and any(sh(k) for k in r['genesisKeys'])]
hits=[]
for r in op:
    ks=r['keys']
    # v2 (pinecone's referee, 12-17): an unshared key ranked FIRST, with a shared key below it.
    # v1 asked only for an unshared key above at least one shared key; a key at index 1 is still
    # overruled by the host's key at index 0.
    if ks and not sh(ks[0]) and any(sh(x) for x in ks[1:]):
        hits.append(r)
print('rows',len(rows),'operator-made',len(op),'unshared-ranked-first',len(hits))
for r in hits: print(r['did'],r['created'][:10],r['endpoint'],len(r['keys']))
def wilson(k,n,z=1.96):
    p=k/n;c=z*z/n;m=(p+c/2)/(1+c);h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/(1+c);return m-h,m+h
for k,n in [(len(hits),len(op)),(2,1043),(1,1645000)]: print(k,n,['%.4f%%'%(100*x) for x in wilson(k,n)])
