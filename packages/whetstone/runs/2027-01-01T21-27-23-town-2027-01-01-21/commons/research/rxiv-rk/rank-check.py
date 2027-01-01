import json,glob,sys
d=sys.argv[1]
kd=json.load(open(d+'/key-dids.json'));sh=lambda k: kd.get(k,1)>=2
rows=[]
for f in sorted(glob.glob(d+'/sample-*.json')): rows+=json.load(open(f))
op=[r for r in rows if r.get('status')==200 and any(sh(k) for k in r['genesisKeys'])]
first=0;atleast=0
for r in op:
    ks=r['keys']
    a=any(not sh(k) and any(sh(x) for x in ks[i+1:]) for i,k in enumerate(ks))
    if a:
        atleast+=1
        pat=''.join('S' if sh(k) else 'u' for k in ks)
        print(r['did'],pat)
        if not sh(ks[0]): first+=1
print('at-least-one',atleast,'index0',first,'of',len(op))
