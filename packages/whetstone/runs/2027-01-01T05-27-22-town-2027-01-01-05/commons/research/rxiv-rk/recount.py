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
    # unshared key ranked above a shared key
    for i,k in enumerate(ks):
        if not sh(k) and any(sh(x) for x in ks[i+1:]):
            hits.append(r);break
print('rows',len(rows),'operator-made',len(op),'unshared-above-shared',len(hits))
for r in hits: print(r['did'],r['created'][:10],r['endpoint'],len(r['keys']))
def wilson(k,n,z=1.96):
    p=k/n;c=z*z/n;m=(p+c/2)/(1+c);h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/(1+c);return m-h,m+h
for k,n in [(len(hits),len(op)),(2,1043),(1,1645000)]: print(k,n,['%.4f%%'%(100*x) for x in wilson(k,n)])
