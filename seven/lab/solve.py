# Unzip, directly.  Start with the copies fanned apart in their stacking order (a real embedded
# surface whose edges are slightly off unit length), then repair the lengths, then open the gap,
# never letting two triangles cross.
import numpy as np, sys, time, json, collections
import scipy.sparse as sp
from scipy.optimize import linprog
from surf import Surface, icosa, lattice
from unzip import stack
from geom import Mesh

def fanned(S,st,eps,mode='lp'):
    V=st['V']; img=st['img']; H=st['H']
    over=collections.defaultdict(list)
    for v in range(V): over[img[v]].append(v)
    h=np.zeros(V)
    for sv,vs in over.items():
        vs.sort(key=lambda v:H[v])
        for r,v in enumerate(vs): h[v]=r-(len(vs)-1)/2
    m={}
    for sv in over:
        Nk=S.N[st['cyc'][sv]] if sv in st['cyc'] else S.N[S.at[sv]]
        res=linprog([0,0,0,-1],A_ub=np.hstack([-Nk,np.ones((len(Nk),1))]),b_ub=np.zeros(len(Nk)),bounds=[(-1,1)]*3+[(None,None)],method='highs')
        m[sv]=res.x[:3]/np.linalg.norm(res.x[:3])
    if mode=='lp':
        E=sorted({tuple(sorted((t[i],t[(i+1)%3]))) for t in st['tris'] for i in range(3)}); nE=len(E)
        rows=[];cols=[];vals=[]
        for r,(a,b) in enumerate(E):
            e=S.P[img[a]]-S.P[img[b]]; rows+=[r,r]; cols+=[a,b]; vals+=[e@m[img[a]],-(e@m[img[b]])]
        A=sp.csr_matrix((vals,(rows,cols)),shape=(nE,V))
        pr=[]
        for sv,vs in over.items(): pr+=list(zip(vs,vs[1:]))
        G=sp.csr_matrix(([1.0]*len(pr)+[-1.0]*len(pr),(list(range(len(pr)))*2,[a for a,b in pr]+[b for a,b in pr])),shape=(len(pr),V))
        res=linprog(np.concatenate([np.zeros(V),np.ones(2*nE)]),A_ub=sp.hstack([G,sp.csr_matrix((len(pr),2*nE))]).tocsr(),b_ub=-np.ones(len(pr)),
                    A_eq=sp.hstack([A,sp.eye(nE),-sp.eye(nE)]).tocsr(),b_eq=np.zeros(nE),bounds=[(-60,60)]*V+[(0,None)]*(2*nE),method='highs')
        if res.status==0: h=res.x[:V]
    x=np.array([S.P[img[v]]+eps*h[v]*m[img[v]] for v in range(V)])
    return x,h

def lp_step(M,x,rho,mode,reach,floor=0.0,mu=1e3,grow=2.0,stretch=0.15,tcap=None):
    """one linearised move.  'repair': widen the smallest gap (at most `grow`-fold, never letting the total
    edge error rise), then shrink the edge error.  'open': keep the lengths, widen the smallest gap."""
    V=M.V; E=M.E; nE=len(E)
    L=getattr(M,'L',None); L=np.ones(nE) if L is None else L
    d=x[E[:,0]]-x[E[:,1]]; r=((d*d).sum(1)-L*L)/2
    rows=np.repeat(np.arange(nE),6); cols=np.concatenate([3*E[:,[0]]+np.arange(3),3*E[:,[1]]+np.arange(3)],1).ravel()
    R=sp.csr_matrix((np.concatenate([d,-d],1).ravel(),(rows,cols)),shape=(nE,3*V))
    I,W,dist,g=M.contacts(x,reach)
    nC=len(dist); dmin=dist.min() if nC else reach
    room=np.full(V,reach); np.minimum.at(room,I.ravel(),np.repeat(dist,4))
    cap=0.03 if mode!='repair' else min(0.03,max(1.5*np.abs(np.sqrt((d*d).sum(1))-L).max(),1e-12))
    if mode=='repair' and dmin<floor: cap=max(cap,min(0.03,floor))
    cap=min(cap,reach/4)                    # so that parts further apart than `reach` cannot meet in one move
    box=np.minimum(rho*room,cap)
    lmin=np.full(V,np.inf); np.minimum.at(lmin,E.ravel(),np.repeat(L,2)); box=np.minimum(box,0.15*lmin); bnd=np.repeat(box,3)
    if nC:
        # leave out contacts that cannot matter: an edge pair whose closest points are at an end (a corner-triangle
        # pair covers it), sheets beyond the nearest ones, and any that could not come down to the best gap in reach
        ends=(W[:,0]!=1)&(np.abs(W)<1e-9).any(1)
        swing=3**.5*(np.abs(W)*box[I]).sum(1); tmax=(dist+swing).min()
        keep=(~ends)&(dist<=3*room[I].min(1))&(dist-swing<=tmax)
        I=I[keep]; W=W[keep]; dist=dist[keep]; g=g[keep]; nC=len(dist)
    nrm=g/dist[:,None]
    rows=np.repeat(np.arange(nC),12); cols=(3*I[:,:,None]+np.arange(3)).reshape(nC,12).ravel()
    J=sp.csr_matrix(((W[:,:,None]*nrm[:,None,:]).reshape(nC,12).ravel(),(rows,cols)),shape=(nC,3*V))
    if mode=='repair':
        # variables: s, e+, e-, t.   R s + e+ - e- = -r,  d + J s >= t,  minimise sum(e) - mu t,
        # t between the smallest gap now and the floor: gaps may come down to the floor, no further
        A_eq=sp.hstack([R,sp.eye(nE),-sp.eye(nE),sp.csr_matrix((nE,1))]).tocsr()
        A_ub=sp.hstack([-J,sp.csr_matrix((nC,2*nE)),sp.csr_matrix(np.ones((nC,1)))]).tocsr()
        c=np.concatenate([np.zeros(3*V),np.ones(2*nE),[-mu]])
        bounds=[(-b,b) for b in bnd]+[(0,None)]*(2*nE)+[(min(dmin,floor),floor)]
        res=linprog(c,A_ub=A_ub,b_ub=dist,A_eq=A_eq,b_eq=-r,bounds=bounds,method='highs-ipm')
    elif mode=='inflate':
        # variables: s, t.   d + J s >= t,  every edge stays within `stretch` of unit,  maximise t (at most grow-fold)
        lim=((1+stretch)**2-1)/2; lo=((1-stretch)**2-1)/2
        A_ub=sp.vstack([sp.hstack([-J,sp.csr_matrix(np.ones((nC,1)))]),sp.hstack([R,sp.csr_matrix((nE,1))]),sp.hstack([-R,sp.csr_matrix((nE,1))])]).tocsr()
        b_ub=np.concatenate([dist,np.maximum(lim-r,0),np.maximum(r-lo,0)])
        c=np.concatenate([np.zeros(3*V),[-1.0]])
        bounds=[(-b,b) for b in bnd]+[(dmin,grow*dmin)]
        res=linprog(c,A_ub=A_ub,b_ub=b_ub,bounds=bounds,method='highs-ipm')
    else:
        A_ub=sp.hstack([-J,sp.csr_matrix(np.ones((nC,1)))]).tocsr()
        c=np.concatenate([np.zeros(3*V),[-1.0]])
        bounds=[(-b,b) for b in bnd]+[(None,tcap)]
        res=linprog(c,A_ub=A_ub,b_ub=dist,A_eq=sp.hstack([R,sp.csr_matrix((nE,1))]).tocsr(),b_eq=-r,bounds=bounds,method='highs-ipm')
    if res.status!=0: return None,dmin,nC
    return res.x[:3*V].reshape(V,3),dmin,nC

def polish(M,x,its=6):
    """Newton on the lengths alone (least-norm correction); moves corners by about the length error"""
    E=M.E; V=M.V; nE=len(E)
    for _ in range(its):
        d=x[E[:,0]]-x[E[:,1]]; r=((d*d).sum(1)-1)/2
        if np.abs(r).max()<1e-15: break
        rows=np.repeat(np.arange(nE),6); cols=np.concatenate([3*E[:,[0]]+np.arange(3),3*E[:,[1]]+np.arange(3)],1).ravel()
        R=sp.csr_matrix((np.concatenate([d,-d],1).ravel(),(rows,cols)),shape=(nE,3*V))
        from scipy.sparse.linalg import lsqr
        s=lsqr(R,-r,atol=1e-15,btol=1e-15,iter_lim=20000)[0]; x=x+s.reshape(V,3)
    return x

def run(name,n,eps=0.01,seed=1,sigma=0.3,iters=400,log=print,target=0.2,stretch=0.15):
    S=Surface(*(icosa(2) if name=='icosa' else lattice(name)))
    st=stack(S,n,sigma,seed); M=Mesh(st['tris'],st['V'])
    x,h=fanned(S,st,eps,'rank')
    err=np.abs(M.lengths(x)-1).max()
    log(f'{name} {n} layers: {M.V} corners, {len(M.T)} triangles, {len(M.E)} edges; fanned apart by {eps}: crossings {M.crossings(x)}, smallest gap {M.gap(x):.2e}, worst edge error {err:.2e}')
    rho=0.5; mode='inflate'; best=None; t0=time.time(); hist=[]; floor=target; stall=0
    for it in range(iters):
        s,dmin,nC=lp_step(M,x,rho,mode,reach=min(0.69,max(0.02,4*M.gap(x))),floor=floor,stretch=stretch)
        if s is None: log('  LP failed'); break
        a=1.0; ok=False
        while a>1e-3:
            y=x+a*s
            if M.crossings(y)==0 and M.gap(y)>0.8*min(dmin,M.gap(x)): ok=True; break
            a/=2
        if not ok: rho/=2; log(f'  it {it}: step refused, room fraction -> {rho:.3f}'); 
        else:
            x=y; rho=min(rho*(1.5 if a==1 else 0.7),8.0)
        err=np.abs(M.lengths(x)-1).max(); gap=M.gap(x)
        hist.append((mode,err,gap))
        if it%10==0 or it<5: log(f'  it {it:3d} {mode:6s} edge error {err:.2e} gap {gap:.3e} contacts {nC} step {a:.2f} room {rho:.2f}  ({time.time()-t0:.0f}s)',flush=True)
        if mode=='inflate':
            stall=stall+1 if len(hist)>1 and gap<hist[-2][2]*1.01 else 0
            if gap>=target or stall>=8 or rho<1e-3:
                floor=0.5*gap; mode='repair'; rho=0.5; log(f'  inflated at it {it}: gap {gap:.3e}, worst edge error {err:.2e}; now pulling the edges back to unit with gaps kept above {floor:.3e}',flush=True)
        if mode=='repair' and err<1e-9:
            y=polish(M,x)
            if M.crossings(y)==0: x=y
            log(f'  lengths repaired at it {it}: edge error {np.abs(M.lengths(x)-1).max():.1e}, gap {M.gap(x):.3e}, crossings {M.crossings(x)}'); mode='open'; rho=0.5
            np.save(f'x_{name}_{n}_repaired.npy',x)
        if mode=='open':
            y=polish(M,x)
            if M.crossings(y)==0 and np.abs(M.lengths(y)-1).max()<1e-12:
                g=M.gap(y)
                if best is None or g>best[0]: best=(g,y.copy())
            if len(hist)>30 and hist[-1][2]<hist[-25][2]*1.002 and hist[-25][0]=='open': break
        if rho<1e-4: log('  stuck'); break
    if best is not None:
        g,y=best; np.save(f'x_{name}_{n}.npy',y)
        json.dump(dict(P=y.tolist(),T=M.T.tolist()),open(f'x_{name}_{n}.json','w'))
        log(f'RESULT {name} {n} layers: embedded, edge error {np.abs(M.lengths(y)-1).max():.1e}, crossings {M.crossings(y)}, smallest gap {g:.5f}, moved at most {np.linalg.norm(y-np.array([S.P[st["img"][v]] for v in range(M.V)]),axis=1).max():.3f} from the surface')
    else: log(f'RESULT {name} {n} layers: no embedded unit surface reached; last edge error {err:.2e}')
    return best

if __name__=='__main__':
    run(sys.argv[1],int(sys.argv[2]),eps=float(sys.argv[3]) if len(sys.argv)>3 else 0.01,iters=int(sys.argv[4]) if len(sys.argv)>4 else 400,stretch=float(sys.argv[5]) if len(sys.argv)>5 else 0.15,target=float(sys.argv[6]) if len(sys.argv)>6 else 0.2)
