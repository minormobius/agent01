"""Compare mean net flow and expected magnitude for the same sampled job destinations."""
import json,ctypes
import numpy as np
from scipy.linalg import solve
from numpy.ctypeslib import ndpointer
from ctypes import c_int
avg=ctypes.CDLL('./work/pairs.so').average
Dptr=ndpointer(dtype=np.float64,flags='C_CONTIGUOUS')
avg.argtypes=[c_int]*3+[Dptr,Dptr,ndpointer(dtype=np.int32,flags='C_CONTIGUOUS'),Dptr,Dptr]
avg.restype=None
for r in json.load(open('work/pair-input.json')):
    seed=r['seed']
    a,b=np.array(r['edges']).T
    H=np.array(r['H'])
    n=len(H);m=len(a)
    sinks,w=np.unique(r['sinks'],return_counts=True)
    sinks=sinks.astype('int32')
    mult=(w/w.sum())/(H.sum()-H[sinks])
    # potentials with one row/column removed to set an arbitrary zero
    def iterate(pair):
        D=np.array(r['D'])
        for k in range(300):
            g=D/48
            L=np.zeros((n,n))
            L[a,b]=L[b,a]=-g
            np.fill_diagonal(L,-L.sum(axis=1))
            A=np.zeros_like(L)
            A[1:,1:]=solve(L[1:,1:],np.eye(n-1),assume_a='pos',check_finite=False)
            B=np.ascontiguousarray((A[a]-A[b])*g[:,None])
            if pair:
                F=np.empty(m)
                avg(m,n,len(sinks),B,H,sinks,mult,F)
            else:
                F=np.abs((B@H)[:,None]-B[:,sinks]*H.sum())@mult
            if k==0:first=F.copy()
            nextD=np.maximum(1.e-9,.7*D+.3*F)
            eps=np.max(abs(nextD-D)/np.maximum(nextD,.001))
            D=nextD
            if k>20 and eps<1.e-5:break
        return D.tolist(),first,k+1
    net,nF,ns=iterate(False)
    assert max(abs(nF-r['F']))<1e-12
    pair,pF,ps=iterate(True)
    assert min(pF-nF)>-1e-12
    lost=1-nF.sum()/pF.sum()
    print(seed,lost,ns,ps,flush=True)
    with open(f'work/weights-{seed}.json','w') as f:json.dump(dict(net=net,pair=pair,ns=ns,ps=ps,lost=lost),f)
