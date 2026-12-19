# Unzipping: the never-rejoining sheet lies on a forever surface S in many coincident copies.
# 1. give the copies a stacking order that is consistent everywhere (a flat connection on S whose
#    transition maps x -> a x + b are increasing; a copy's height is 0 carried along the sheet)
# 2. ask whether a first-order motion that keeps every edge length (a flex) lifts each copy off the
#    one below it, at every place they coincide  (a linear programme)
import numpy as np, collections, sys, json, time
import scipy.sparse as sp
from scipy.sparse.linalg import lsqr
from scipy.optimize import linprog
from surf import Surface, icosa, lattice, develop

def connection(S, sigma, seed):
    """affine maps on the dual edges of S with trivial holonomy round every full vertex"""
    rng=np.random.default_rng(seed)
    eid={}; 
    for e,ts in S.edge.items():
        if len(ts)==2: eid[(ts[0],ts[1])]=(len(eid)//2,1); eid[(ts[1],ts[0])]=(len(eid)//2,-1)
    m=len(eid)//2; full=[v for v in range(len(S.P)) if S.full(v)]
    cyc={v:S.ring(v)[1] for v in full}
    rows=[];cols=[];vals=[]
    for r,v in enumerate(full):
        c=cyc[v]
        for k in range(7):
            j,sg=eid[(c[k],c[(k+1)%7])]; rows.append(r);cols.append(j);vals.append(sg)
    C=sp.csr_matrix((vals,(rows,cols)),shape=(len(full),m))
    s0=rng.normal(size=m)*sigma
    s=s0-C.T@lsqr(C.T,s0,atol=1e-13,btol=1e-13,iter_lim=20000)[0] if sigma>0 else np.zeros(m)
    # translations: round v, x -> A7(...(A1 x + b1)...) + b7 must have zero constant term
    rows=[];cols=[];vals=[]
    for r,v in enumerate(full):
        c=cyc[v]; coef={}
        for k in range(7):
            j,sg=eid[(c[k],c[(k+1)%7])]; a=np.exp(sg*s[j])
            for q in coef: coef[q]*=a
            coef[j]=coef.get(j,0)+(1.0 if sg>0 else -a)        # forward: +b ; reverse: x -> (x-b)/A
        for q,x in coef.items(): rows.append(r);cols.append(q);vals.append(x)
    M=sp.csr_matrix((vals,(rows,cols)),shape=(len(full),m))
    b0=rng.normal(size=m); b=b0-M.T@lsqr(M.T,b0,atol=1e-13,btol=1e-13,iter_lim=20000)[0]
    def step(x,t1,t2):
        j,sg=eid[(t1,t2)]; return np.exp(s[j])*x+b[j] if sg>0 else (x-b[j])*np.exp(-s[j])
    # check
    worst=0
    for v in full[:400]:
        c=cyc[v]
        for x0 in (0.0,1.0):
            x=x0
            for k in range(7): x=step(x,c[k],c[(k+1)%7])
            worst=max(worst,abs(x-x0))
    return step,cyc,worst

def stack(S,n,sigma=0.3,seed=1,x0=0.137):
    V,tris,ringno,img,timg=develop(S,n)
    step,cyc,worst=connection(S,sigma,seed)
    adj=collections.defaultdict(list); aedge=collections.defaultdict(list)
    for ti,t in enumerate(tris):
        for i in range(3): aedge[frozenset((t[i],t[(i+1)%3]))].append(ti)
    for e,ts in aedge.items():
        if len(ts)==2: adj[ts[0]].append(ts[1]); adj[ts[1]].append(ts[0])
    h={0:x0}; q=[0]
    while q:
        t=q.pop()
        for u in adj[t]:
            if u not in h: h[u]=step(h[t],timg[t],timg[u]); q.append(u)
    # a corner's height, read in the frame of the first triangle of S round its point
    H={}
    at=collections.defaultdict(list)
    for ti,t in enumerate(tris):
        for v in t: at[v].append(ti)
    for v in range(V):
        c=cyc[img[v]]; t=at[v][0]; k=c.index(timg[t]); x=h[t]
        while k!=0: x=step(x,c[k],c[(k+1)%7]); k=(k+1)%7
        H[v]=x
    over=collections.defaultdict(list)
    for v in range(V): over[img[v]].append(v)
    pairs=[]; mingap=np.inf; spread=0
    for sv,vs in over.items():
        if len(vs)<2: continue
        vs.sort(key=lambda v:H[v]); hs=[H[v] for v in vs]; spread=max(spread,hs[-1]-hs[0])
        for a,b in zip(vs,vs[1:]): pairs.append((a,b,sv)); mingap=min(mingap,H[b]-H[a])
    return dict(V=V,tris=tris,ring=ringno,img=img,timg=timg,pairs=pairs,cyc=cyc,H=H,mingap=mingap,spread=spread,holonomy=worst)

def first_order(S,st):
    V=st['V']; tris=st['tris']; img=st['img']; P=S.P
    edges=sorted({tuple(sorted((t[i],t[(i+1)%3]))) for t in tris for i in range(3)})
    rows=[];cols=[];vals=[]
    for r,(i,j) in enumerate(edges):
        d=P[img[i]]-P[img[j]]
        for k in range(3): rows+=[r,r]; cols+=[3*i+k,3*j+k]; vals+=[d[k],-d[k]]
    R=sp.csr_matrix((vals,(rows,cols)),shape=(len(edges),3*V+1))
    rows=[];cols=[];vals=[]; r=0
    for lo,hi,sv in st['pairs']:
        for ti in st['cyc'][sv]:
            nrm=S.N[ti]
            for k in range(3): rows+=[r,r]; cols+=[3*hi+k,3*lo+k]; vals+=[-nrm[k],nrm[k]]
            rows.append(r); cols.append(3*V); vals.append(1.0); r+=1          #  t - n.(u_hi-u_lo) <= 0
    G=sp.csr_matrix((vals,(rows,cols)),shape=(r,3*V+1))
    c=np.zeros(3*V+1); c[-1]=-1
    res=linprog(c,A_ub=G,b_ub=np.zeros(r),A_eq=R,b_eq=np.zeros(len(edges)),bounds=[(-1,1)]*(3*V)+[(None,1)],method='highs')
    return res, edges, R

if __name__=='__main__':
    name=sys.argv[1]; ns=[int(x) for x in sys.argv[2].split(',')]; sigma=float(sys.argv[3]) if len(sys.argv)>3 else 0.3
    S=Surface(*(icosa(2) if name=='icosa' else lattice(name)))
    # can copies of one corner be lifted off each other at all? the seven face normals must share a side
    worst=1
    for v in range(len(S.P)):
        if not S.full(v): continue
        Nk=S.N[S.ring(v)[1]]; d=Nk.mean(0); d/=np.linalg.norm(d)
        res=linprog([0,0,0,-1],A_ub=np.hstack([-Nk,np.ones((7,1))]),b_ub=np.zeros(7),bounds=[(-1,1)]*3+[(None,None)],method='highs')
        worst=min(worst,-res.fun)
        if worst<1e-9: break
    print(name,'| every corner can be lifted straight off a copy of itself:',worst>1e-9,'(margin %.3f)'%worst,flush=True)
    for n in ns:
        for seed in (1,2):
            t0=time.time(); st=stack(S,n,sigma,seed)
            res,edges,R=first_order(S,st)
            print(f'  layers {n} seed {seed}: corners {st["V"]} edges {len(edges)} coincident pairs to separate {len(st["pairs"])} | order: min height gap {st["mingap"]:.2e} spread {st["spread"]:.2f} holonomy err {st["holonomy"]:.1e} | LP: {res.message[:40]} best lift t = {(-res.fun if res.status==0 else float("nan")):.4f}  ({time.time()-t0:.1f}s)',flush=True)
            if res.status==0 and -res.fun>1e-7: np.save(f'flex_{name}_{n}_{seed}.npy',res.x[:-1])
