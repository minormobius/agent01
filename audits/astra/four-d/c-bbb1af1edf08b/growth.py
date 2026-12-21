"""Independent A11 construction with the authors' land values as the only numerical inputs.
Use the same draw convention. The reference edge sets are opened only after the solve and cut.
"""
from pathlib import Path
from itertools import product, combinations
from collections import defaultdict
import json, csv, math
import numpy as np
from scipy.linalg import solveh_banded

def draws(seed):
    mask=(1<<32)-1
    while True:
        seed=(seed+0x6d2b79f5)&mask
        t=((seed^(seed>>15))*(seed|1))&mask
        t ^= (t+(t^(t>>7))*(t|61))&mask
        yield (t^(t>>14))/2**32

def lattice(a):
    n=1+288//a
    xyz=list(product(range(n),repeat=3))
    stride=n*n,n,1
    axes=[(v,v+stride[k]) for v,p in enumerate(xyz) for k in range(3) if p[k]+1<n]
    diag=[];opposite={}
    if a==72:
        for v,p in enumerate(xyz):
            for j,k in combinations(range(3),2):
                if max(p[j],p[k])>=n-1:continue
                l,r=stride[j],stride[k]
                i=len(axes)+len(diag)
                diag.extend([(v,v+l+r),(v+r,v+l)])
                opposite[i]=i+1;opposite[i+1]=i
    e=axes+diag
    assert len(e)=={36:1944,48:882,72:780}[a]
    return xyz,e,opposite

def solve(a,seed,edges,field):
    rand=draws(seed)
    H=np.array(field['H'])
    jobs=np.cumsum(field['J'])
    n=len(H)
    t=np.searchsorted(jobs,[next(rand)*jobs[-1] for _ in range(64)])
    D=np.array([1+.05*(next(rand)-.5) for _ in edges])
    # Remove the sink's own share and redistribute it. Collapse duplicate RHSs exactly.
    u,count=np.unique(t,return_counts=True)
    rhs=H[:,None]/(H.sum()-H[u])
    rhs[u,np.arange(len(u))]=-1
    b=np.asfortranarray(rhs[1:])
    src,dst=np.array(edges).T
    lengths=np.where(np.isin(dst-src,[1,1+288//a,(1+288//a)**2]),a,math.sqrt(2)*a)
    bw=max(dst-src)
    nonzero=src>0
    idx=((dst-src)[nonzero],src[nonzero]-1)
    # Dirichlet ground at node 0. LAPACK solves L[1:,1:] P = b for all distinct sinks.
    P=np.zeros_like(rhs)
    for step in range(1,301):
        g=D/lengths
        band=np.zeros((bw+1,n-1),order='F')
        band[0]=(np.bincount(src,g,n)+np.bincount(dst,g,n))[1:]
        band[idx]=-g[nonzero]
        P[1:]=solveh_banded(band,b,lower=True,check_finite=False,overwrite_ab=True)
        F=g*(np.abs(P[src]-P[dst])@(count/64))
        nxt=np.maximum(1e-9,.7*D+.3*F)
        change=max(abs(nxt-D)/np.maximum(nxt,.001))
        D=nxt
        if step>21 and change<1.e-5:break
    return D,t.tolist(),step,change

def prune(edges):
    adj=defaultdict(set)
    for i,j in edges:
        adj[i].add(j);adj[j].add(i)
    todo=[i for i,v in adj.items() if len(v)<2]
    while todo:
        i=todo.pop()
        for j in adj.pop(i,()):
            adj[j].remove(i)
            if len(adj[j])==1:todo.append(j)
    left=set(adj);largest=set()
    while left:
        stack=[min(left)];comp=set()
        while stack:
            v=stack.pop()
            if v not in left:continue
            left.remove(v);comp.add(v)
            stack.extend(adj[v])
        if len(comp)>len(largest):largest=comp
    return sorted((i,j) for i in largest for j in adj[i] if j>i)

def cut(edges,D,opp,xyz,a):
    ranked=[];skip=set()
    for idx in sorted(range(len(D)),key=lambda k:-D[k]):
        if idx in skip:continue
        if idx in opp:skip.add(opp[idx])
        ranked.append(edges[idx])
    def tidy(keep):
        e=prune(keep)
        return e,math.fsum(a*math.dist(xyz[i],xyz[j]) for i,j in e)
    # Search downward directly. Once the component containing the first oversized
    # prefix contains > half the vertices and costs too much it can never fit again.
    # For all other prefixes test the physical graph without assuming monotonicity.
    n=len(ranked)
    for k in range(math.floor(21600/a),n+1):
        e,b=tidy(ranked[:k])
        if b>21600+1e-6 and len({i for pair in e for i in pair})>len(xyz)/2:
            n=k-1
            break
    for k in range(n,-1,-1):
        e,b=tidy(ranked[:k])
        if b<=21600+1e-6:break
    chosen=ranked[:k]
    for extra in ranked[k:]:
        if abs(b-21600)<1e-6:break
        e1,b1=tidy(chosen+[extra])
        if b1<=21600+1e-6:
            chosen.append(extra);e,b=e1,b1
    return k,len(chosen),e,b

def merge(edges,xyz):
    adj=defaultdict(set)
    for i,j in edges:adj[i].add(j);adj[j].add(i)
    for v in sorted(adj):
        if len(adj[v])!=2:continue
        x,y=adj[v]
        # A candidate edge is one unit on each of its nonconstant axes.
        def direction(z):return tuple(int(p>q)-int(p<q) for p,q in zip(xyz[z],xyz[v]))
        if direction(x)!=tuple(-w for w in direction(y)):continue
        adj[x].remove(v);adj[y].remove(v)
        adj[x].add(y);adj[y].add(x)
        del adj[v]
    return sorted((x,y) for x in adj for y in adj[x] if x<y),max(map(len,adj.values()))

def run(a,seed):
    name=f'{a}-{seed}.json'
    xyz,edges,opp=lattice(a)
    field=json.loads(Path('work/field-'+name).read_text())
    D,sinks,steps,change=solve(a,seed,edges,field)
    prefix,kept,e,road=cut(edges,D,opp,xyz,a)
    reduced,degree=merge(e,xyz)
    ref=json.loads(Path('work/ref-'+name).read_text())
    assert sinks==ref['sinks'] and (prefix,kept)==(ref['prefix'],ref['kept'])
    err=float(max(abs(D-ref['D'])))
    assert err<1e-9,(a,seed,err)
    assert e==list(map(tuple,ref['edges'])) and reduced==list(map(tuple,ref['merged']))
    grid=0
    for i,j in e:
        if all((a*v)%72==0 for v,w in zip(xyz[i],xyz[j]) if v==w) and sum(v!=w for v,w in zip(xyz[i],xyz[j]))==1:grid+=1
    return dict(a=a,seed=seed,uniqueSinks=len(set(sinks)),steps=steps,change=float(change),maxAbsError=err,
                prefix=prefix,kept=kept,pieces=len(e),collinearPieces=grid,links=len(reduced),maxDegree=degree,road=road)
if __name__=='__main__':
    with open('work/growth.csv','w',newline='') as f:
        for a in (72,48,36):
            for seed in range(1,9):
                row=run(a,seed)
                if f.tell()==0:
                    writer=csv.DictWriter(f,list(row),lineterminator='\n')
                    writer.writeheader()
                writer.writerow(row);f.flush()
                print(a,seed,row['maxAbsError'],row['pieces'],flush=True)
