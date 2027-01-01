"""Did the finished corners of sheet A stay put in sheet B?   frozen_check.py A.json B.json     (sheets {P, ids, T}; plain comparison of coordinates)"""
import json,sys,collections
import numpy as np
def rd(f): D=json.load(open(f));i=D['ids'];return {v:np.array(p) for v,p in zip(i,D['P'])},collections.Counter(i[k] for t in D['T'] for k in t),len(D['T']),D
A,ca,na,_=rd(sys.argv[1]);B,cb,nb,D=rd(sys.argv[2]);F=[v for v in ca if ca[v]==7];m=max(abs(A[v]-B[v]).max() for v in F);d=abs(np.array(D['P'])-np.array(D['fold'])).max()
print(f'{na} -> {nb} triangles | finished corners {len(F)} -> {sum(k==7 for k in cb.values())} | largest move of a corner finished in the first: {m:.1e} | farthest corner from the fold {d:.3f}')
