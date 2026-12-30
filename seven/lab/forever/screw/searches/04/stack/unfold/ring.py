"""Add K rounds of edge-neighbours to a patch and extend its layer order with as few nested pairs as possible.   ring.py BASE CENTRE RADIUS PATCH ORDER K OUT [VARIANTS]"""
import sys
b,c,r,pf,of,K,out=sys.argv[1:8];VR=int(sys.argv[8]) if len(sys.argv)>8 else 1
import json;pat=sorted(json.load(open(pf))['patch']);oo=[(pat[a],pat[b_]) for a,b_ in json.load(open(of))['order']]
src=open('nest.py').read();sys.argv=['nest.py',b,c,r,'30'];pre=open('foldlib.py').read();exec(pre)
nbf={}
for (a,b_),(w,f) in edge.items():
    if (b_,a) in edge: nbf.setdefault(f,set()).add(edge[b_,a][1])
S_=set(pat)
for _ in range(int(K)): S_|={g for f in S_ for g in nbf.get(f,())}
big=sorted(S_);json.dump({'patch':big},open(out+'.json','w'));new={f:k for k,f in enumerate(big)}
import os;os.environ['PATCH']='@'+out+'.json'
i=src.index("t0=time.time();r=RC2(");exec(src[:i])
for a,b_ in oo: w.append([lit(new[a],new[b_])])
from pysat.examples.rc2 import RC2
r_=RC2(w,solver='g4',exhaust=True,minz=True,trim=2)
for v in range(VR):
    mo=r_.compute()
    if mo is None: print('no extension of this order');break
    M_=set(mo);nn_=[t for t in soft if t not in M_];print(f'{len(big)} triangles, nested pairs {len(nn_)}',flush=True)
    json.dump({'order':[[a,b_] if l in M_ else [b_,a] for (a,b_),l in rk.items()],'nested':len(nn_)},open(f'{out}_o{v}.json','w'));r_.add_clause([-l if l in M_ else l for l in rk.values()])
