# Grow instead of unzip: take an opened n-layer sheet, bud the next layer out of its boundary as tiny
# triangles, and enlarge them to unit size, never letting two triangles cross.
import numpy as np, sys, json, time, collections
from disk import disk
from geom import Mesh
from solve import lp_step, polish

def bud(xold,n,lam=0.04,kappa=2.0):
    """corners of layer n+1 placed within lam of the boundary of the n-layer sheet"""
    V0,T0,_=disk(n); V1,T1,ring=disk(n+1); assert len(xold)==V0
    x=np.zeros((V1,xold.shape[1])); x[:V0]=xold
    nb0=collections.defaultdict(set)
    for t in T0:
        for v in t: nb0[v].update(t)
    edge_tri=collections.defaultdict(list)
    for t in T0:
        for i in range(3): edge_tri[frozenset((t[i],t[(i+1)%3]))].append(t)
    new=T1[len(T0):]; at=collections.defaultdict(list)
    for t in new:
        for v in t: at[v].append(t)
    parents={v:[w for w in set(sum(at[v],())) if w<V0] for v in range(V0,V1)}
    unit=lambda u:u/np.linalg.norm(u)
    for v,ps in parents.items():                      # a corner over a boundary edge: a sliver standing on it
        if len(ps)==2:
            a,q=ps; z=[w for w in edge_tri[frozenset((a,q))][0] if w!=a and w!=q][0]; mid=(x[a]+x[q])/2
            x[v]=mid+0.6*lam*unit(mid-x[z])
    for a in range(V0):                               # the other new corners of a boundary corner: round the far side
        if not at[a]: continue
        link=collections.defaultdict(list)
        for t in at[a]:
            y,z=[w for w in t if w!=a]; link[y].append(z); link[z].append(y)
        ends=[w for w in link if len(link[w])==1]; assert len(ends)==2 and all(e<V0 for e in ends)
        chain=[ends[0]]; prev=None
        while chain[-1]!=ends[1]:
            nxt=[w for w in link[chain[-1]] if w!=prev][0]; prev=chain[-1]; chain.append(nxt)
        q,p=chain[0],chain[-1]; inner=chain[1:-1]; m=len(inner)
        c=unit(sum(unit(x[w]-x[a]) for w in nb0[a] if w!=a)); dq=unit(x[q]-x[a]); dp=unit(x[p]-x[a])
        for i,v in enumerate(inner):
            if len(parents[v])==2: continue
            t=i/(m-1)
            x[v]=x[a]+lam*unit((1-t)*dq+t*dp-kappa*np.sin(np.pi*t)*c)
    return x,T1,V0

def grow(xold,n,log=print,lam=0.04,floor=0.08,iters=4000):
    for lam_,kappa in ((0.3,2.0),(0.3,4.0),(0.2,2.0),(0.2,4.0),(0.12,2.0),(0.12,4.0),(0.07,2.0),(0.07,4.0),(lam,2.0),(lam/2,2.0),(lam,4.0),(lam/2,4.0),(lam/4,3.0)):
        x,T,V0=bud(xold,n,lam_,kappa); M=Mesh(T,len(x))
        cr=M.crossings(x); g=M.gap(x)
        log(f'  buds of size {lam_} (swing {kappa}): crossings {cr}, smallest gap {g:.2e}',flush=True)
        if cr==0 and g>min(0.15*lam_,2e-3): break
    else: return None
    L0=M.lengths(x); M.L=L0.copy(); tau=0.0; rho=0.5; t0=time.time(); dtau=0.02; fails=0; it=0; opened=True; tol=3e-4
    while it<iters:
        it+=1
        err=np.abs(M.lengths(x)-M.L).max(); gap=M.gap(x); reach=min(0.69,max(0.02,4*gap))
        if err>tol or (tau>=1 and err>1e-10):
            mode='repair'; s,dmin,nC=lp_step(M,x,rho,'repair',reach=reach,floor=0.5*gap)
        elif not opened and gap<floor:
            mode='open'; opened=True; s,dmin,nC=lp_step(M,x,rho,'open',reach=reach,tcap=min(floor,1.5*gap))
        elif tau<1:
            step=min(dtau,0.15*(M.L/np.maximum(1-L0,1e-9)).min()); tau=min(1.0,tau+step); M.L=(1-tau)*L0+tau; opened=False; continue
        else:
            y=polish(M,x)
            if M.crossings(y)==0: return y,T,M
            log('  polish crossed'); break
        ok=False
        if s is not None:
            a=1.0
            while a>1e-3:
                y=x+a*s
                if M.crossings(y)==0 and M.gap(y)>0.8*gap: ok=True; break
                a/=2
        if ok: x=y; rho=min(rho*(1.5 if a==1 else 0.7),8.0); fails=0
        else:
            rho/=2; fails+=1
            if fails>12: log('  stuck'); break
        if it%25==0 or it<4: log(f'  it {it:4d} grown {tau:.2f} {mode:6s} edge error {np.abs(M.lengths(x)-M.L).max():.1e} gap {M.gap(x):.3e} contacts {nC} room {rho:.2f} ({time.time()-t0:.0f}s)',flush=True)
    log(f'  ended at {tau:.2f} grown, gap {M.gap(x):.2e}')
    np.save('grow_partial.npy',x)
    return None

if __name__=='__main__':
    src=sys.argv[1]; n=int(sys.argv[2])
    m=json.load(open(src)); x=np.array(m['P'])
    out=grow(x,n)
    if out:
        y,T,M=out; M.L=None
        json.dump(dict(P=y.tolist(),T=[list(map(int,t)) for t in T]),open(f'grown_{n+1}.json','w'))
        print(f'GROWN to {n+1} layers: {len(y)} corners, {len(T)} triangles, edge error {np.abs(M.lengths(y)-1).max():.1e}, crossings {M.crossings(y)}, smallest gap {M.gap(y,1.2):.5f}')
