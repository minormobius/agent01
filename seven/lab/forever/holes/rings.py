"""How many rings of unit triangles can be completed in a hole of the flat grid, or round one corner?  A local search, see rings.md.
Exact edges, an outward motion at every face and no crossing are rows of one linear programme. What it does not find may still exist.
   python3 rings.py hole <side> <seed> <seconds> [up]        side 1, 2, 3 of a hexagonal hole; with "up" the motion is straight up
   python3 rings.py disk <seed> <seconds>                    rings round one corner          (numpy, scipy; at the end: ring, tries, successes, least leftover)"""
import itertools, sys, time
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog

def rims(T):
    h = {(t[i], t[(i + 1) % 3]) for t in T for i in range(3)}; nx = {b: a for a, b in h if (b, a) not in h}; out = []; left = set(nx)
    while left:
        c = [min(left)]
        while nx[c[-1]] != c[0]: c.append(nx[c[-1]])
        left -= set(c); out.append(c)
    return out


def fill(n,T,holes):
    T=list(T); cnt=np.bincount(np.array(T).ravel(),minlength=n); new=[]
    for c in holes:
        L=len(c); sh=[n+i for i in range(L)]; n+=L; new+=[(c[i],c[(i+1)%L]) for i in range(L)]
        for i in range(L): T.append((c[i],c[(i+1)%L],sh[i]))
        for i in range(L):
            g=7-cnt[c[i]]; own=list(range(n,n+g-3)); n+=g-3; new+=[(c[i],)]*(g-3); fan=[sh[i]]+own+[sh[i-1]]
            for x,y in zip(fan,fan[1:]): T.append((c[i],x,y))
    return n,T,new


class Prob:
    def __init__(s,n,T): s.n=n; s.T=np.array(T); s.E=np.array(sorted({tuple(sorted(e)) for t in T for e in itertools.combinations(t,2)})); s.m=len(s.E); s.F=len(T)
    def eqs(s,X,V):
        E,n,m=s.E,s.n,s.m; d=X[E[:,0]]-X[E[:,1]]; w=V[E[:,0]]-V[E[:,1]]; o=3*n; I=np.repeat(np.arange(m),3); J0=(3*E[:,[0]]+np.arange(3)).ravel(); J1=(3*E[:,[1]]+np.arange(3)).ravel()
        A=sp.csr_matrix((np.r_[d.ravel(),-d.ravel(),w.ravel(),-w.ravel(),d.ravel(),-d.ravel()],(np.r_[I,I,I+m,I+m,I+m,I+m],np.r_[J0,J1,J0,J1,J0+o,J1+o])),(2*m,2*o)); return np.r_[((d*d).sum(1)-1)/2,(d*w).sum(1)],A
    def marg(s,X,V):
        T,n,F=s.T,s.n,s.F; P=X[T]; N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); L=np.linalg.norm(N,axis=1); N=N/L[:,None]; vn=np.linalg.norm(V,axis=1); u=V/vn[:,None]; g=(N[:,None,:]*u[T]).sum(2); ro,co,va=[],[],[]
        for f in range(F):
            a,b,c=T[f]; M=np.eye(3)-np.outer(N[f],N[f])
            for k in range(3):
                v=T[f,k]; h=3*f+k; y=M@u[v]/L[f]; gb=np.cross(P[f,2]-P[f,0],y); gc=np.cross(y,P[f,1]-P[f,0])
                for x,gx in ((b,gb),(c,gc),(a,-gb-gc)): ro+=[h]*3; co+=[3*x,3*x+1,3*x+2]; va+=list(gx)
                ro+=[h]*3; co+=[3*n+3*v+j for j in range(3)]; va+=list((N[f]-g[f,k]*u[v])/vn[v])
        return g.ravel(),sp.csr_matrix((va,(ro,co)),(3*F,6*n))


def hexhole(s):
    """flat grid with a hexagonal hole of side s and one collar; seven at each rim corner is still to be done"""
    D=[(1,0),(0,1),(-1,1),(-1,0),(0,-1),(1,-1)]; dist=lambda p:max(abs(p[0]),abs(p[1]),abs(p[0]+p[1])); pts=[(i,j) for i in range(-s-1,s+2) for j in range(-s-1,s+2) if s<=dist((i,j))<=s+1]; ix={p:k for k,p in enumerate(pts)}; T=[]
    for p in pts:
        for k in (0,1):
            a=(p[0]+D[k][0],p[1]+D[k][1]); b=(p[0]+D[k+1][0],p[1]+D[k+1][1])
            if a in ix and b in ix: T.append((ix[p],ix[a],ix[b]))
    return np.array([[p[0]+p[1]/2,p[1]*3**.5/2,0] for p in pts]),T,{ix[p] for p in pts if dist(p)==s}
un=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)

class Fit(Prob):
    def __init__(s,n,T):
        super().__init__(n,T); F=[set(t) for t in T]; s.p0,s.p1,s.p2=[],[],[]
        for i,j in itertools.combinations(range(len(T)),2):
            c=F[i]&F[j]; a=[x for x in T[i] if x not in c]; b=[x for x in T[j] if x not in c]
            if not c: s.p0.append((i,j))
            elif len(c)==1: s.p1.append((*c,*a,*b))
            else: s.p2.append((a[0],b[0]))
        s.p0,s.p1,s.p2=np.array(s.p0,int).reshape(-1,2),np.array(s.p1,int).reshape(-1,5),np.array(s.p2,int).reshape(-1,2)
    def seps(s,X,reach):
        """three lists (value, corners, coefficients): apart pairs, pairs at a corner, folds"""
        out=[]; P=X[s.T]; lo,hi=P.min(1),P.max(1); i,j=s.p0[:,0],s.p0[:,1]; near=((lo[i]<hi[j]+reach)&(lo[j]<hi[i]+reach)).all(1); i,j=i[near],j[near]; A,B=P[i],P[j]
        if len(i):
            a,b=np.roll(A,-1,1)-A,np.roll(B,-1,1)-B; na,nb=np.cross(a[:,0],a[:,1]),np.cross(b[:,0],b[:,1]); C=np.stack([na,nb]+[np.cross(a[:,x],b[:,y]) for x in range(3) for y in range(3)]+[np.cross(na,a[:,x]) for x in range(3)]+[np.cross(nb,b[:,x]) for x in range(3)]+[B.mean(1)-A.mean(1)],1); l=np.linalg.norm(C,axis=2); u=C/np.maximum(l,1e-12)[...,None]; pa,pb=np.einsum('nci,nki->nck',u,A),np.einsum('nci,nki->nck',u,B); g1,g2=pb.min(2)-pa.max(2),pa.min(2)-pb.max(2); u=np.where((g2>g1)[...,None],-u,u); g=np.where(l>1e-6,np.maximum(g1,g2),-9); k=g.argmax(1); r=np.arange(len(i)); g,u=g[r,k],u[r,k]; keep=g<reach; T=s.T
            for x in range(3):
                for y in range(3):
                    v=((B[:,y]-A[:,x])*u).sum(1); w=keep&(v<reach); out.append((v[w],np.c_[T[i[w],x],T[j[w],y]],np.stack([-u[w],u[w]],1),0))
        c=s.p1; o=X[c[:,0]]; Q=np.stack([o-X[c[:,1]],o-X[c[:,2]],X[c[:,3]]-o,X[c[:,4]]-o],1); Cn=[Q[:,x] for x in range(4)]
        for x,y in itertools.combinations(range(4),2): p,q=Q[:,x],Q[:,y]; d=q-p; t=-(p*d).sum(1)/np.maximum((d*d).sum(1),1e-12); Cn.append(p+t[:,None]*d)
        for x,y,z in itertools.combinations(range(4),3): m=np.cross(Q[:,y]-Q[:,x],Q[:,z]-Q[:,x]); Cn+=[m,-m]
        u=un(np.stack(Cn,1)); v=np.einsum('nci,nki->nck',u,Q); k=v.min(2).argmax(1); r=np.arange(len(c)); u,v=u[r,k],v[r,k]
        for x in range(4):
            sg=1 if x<2 else -1; w=v[:,x]<.5; out.append((v[w,x],np.c_[c[w,0],c[w,1+x]],np.stack([sg*u[w],-sg*u[w]],1),1))
        a,b=s.p2[:,0],s.p2[:,1]; d=X[b]-X[a]; l=np.linalg.norm(d,axis=1); u=un(d); out.append((l,np.c_[a,b],np.stack([-u,u],1),2)); return out
    def cross(s,X):
        o=s.seps(X,.02); m=[9,9,9]
        for v,_,_,k in o:
            if len(v): m[k]=min(m[k],v.min())
        return m
    def fit(s,X,V,end,lo=.03,gap=(.02,.03,.15),its=80,rho=.15,up=False,wc=6.):
        n,F=s.n,s.F; m=s.m; G3=np.array(gap)
        def sh(X): return sum(np.maximum(0,G3[k]-v).sum() for v,_,_,k in s.seps(X,.02))
        def mer(X,V): r=s.eqs(X,V)[0]; return np.abs(r).sum()+20*np.maximum(0,lo-s.marg(X,V)[0]).sum()+wc*sh(X)
        cur=mer(X,V)
        for it in range(its):
            r,A=s.eqs(X,V); g,G=s.marg(X,V); S=s.seps(X,2*rho+.03); val=np.concatenate([v-G3[k] for v,_,_,k in S]); I=np.concatenate([c for _,c,_,_ in S]); K=np.concatenate([k for _,_,k,_ in S]); N=len(val); R=np.repeat(np.arange(N),6); Cc=(3*I[:,:,None]+np.arange(3)).reshape(-1); H=sp.csr_matrix((K.reshape(-1),(R,Cc)),(N,6*n)); q=2*m
            Aeq=sp.hstack([A,-sp.identity(q),sp.identity(q),sp.csr_matrix((q,3*F+N))]).tocsr(); Aub=sp.vstack([sp.hstack([-G,sp.csr_matrix((3*F,2*q)),-sp.identity(3*F),sp.csr_matrix((3*F,N))]),sp.hstack([-H,sp.csr_matrix((N,2*q+3*F)),-sp.identity(N)])]).tocsr()
            c=np.r_[np.zeros(6*n),np.ones(2*q),20*np.ones(3*F),wc*np.ones(N)]; bd=[(-rho,rho)]*(3*n)+[(0,0) if up else (-rho,rho)]*(3*n)+[(0,None)]*(2*q+3*F+N); z=linprog(c,Aub,np.r_[g-lo,val],Aeq,-r,bounds=bd,method='highs')
            if z.status: rho/=2; continue
            y=z.x[:6*n].reshape(-1,3); X1,V1=X+y[:n],V+y[n:]
            if not up: V1=V1/np.mean(np.linalg.norm(V1,axis=1))
            mm=mer(X1,V1)
            if mm<cur-1e-9: X,V,cur=X1,V1,mm; rho=min(.3,rho*1.5)
            else: rho/=2.5
            if cur<1e-7 or rho<1e-5 or time.time()>end: break
        return X,V,cur
    def polish(s,X,V,up=False):
        for _ in range(12):
            r,A=s.eqs(X,V)
            if np.abs(r).max()<1e-14: break
            B=A[:s.m,:3*s.n] if up else A; y=-np.linalg.lstsq(B.toarray(),r[:s.m] if up else r,rcond=1e-9)[0].reshape(-1,3); X=X+y[:s.n]; V=V if up else V+y[s.n:]
        return X,V,np.abs(s.eqs(X,V)[0]).max()
def more(X,V,T,rim,rng,up,sp_=.25,tilt=1.):
    n=len(X); n2,T2,new=fill(n,T,[rim]); Y=np.zeros((n2,3)); W=np.zeros((n2,3)); Y[:n]=X; W[:n]=V; c=X[rim].mean(0); amp=rng.choice([.3,.6,.9])
    for i,p in enumerate(new):
        b=X[list(p)].mean(0); w=V[list(p)].mean(0); t=c-b; t=t-(t@un(w))*un(w); s=rng.choice([-1,1]); Y[n+i]=b+sp_*t+rng.normal(size=3)*.15+un(w)*amp*rng.normal(); W[n+i]=w*(1 if up else rng.choice([1,.7,.4]))
    return Y,W,n2,T2

def go(X, V, T, rim, first, end, rng, up, lo, gap, spread):
    k = first; stats = {}
    while time.time() < end:
        done = False
        for _ in range(3 if k > first else 1):
            Y, W, n2, T2 = more(X, V, T, rim, rng, up, sp_=spread); Q = Fit(n2, T2); Y, W, c = Q.fit(Y, W, end, lo=lo, gap=gap, up=up); s = stats.setdefault(k + 1, [0, 0, 99.]); s[0] += 1; s[2] = min(s[2], round(float(c), 3))
            if c < 2e-3:
                Y, W, e = Q.polish(Y, W, up); g = Q.marg(Y, W)[0].min(); m = Q.cross(Y); done = e < 1e-12 and g > 0 and min(m) > 0
            if done or time.time() > end: break
        if not done: break
        s[1] += 1; n0 = len(X); X, V, T, k = Y, W, T2, k + 1; rim = next(r for r in rims(T) if min(r) >= n0); print('ring %d complete: %d corners, next rim %d, edges right to %.0e, least outward part %.3f, least gaps %s' % (k, len(X), len(rim), e, g, np.round(m, 3).tolist()), flush=True)
    return stats


if __name__ == '__main__':
    kind = sys.argv[1]; side, seed, sec = (int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4])) if kind == 'hole' else (0, int(sys.argv[2]), float(sys.argv[3])); up = sys.argv[-1] == 'up'; rng = np.random.default_rng(seed); end = time.time() + sec; total = {}
    while time.time() < end:
        if side: X, T, inner = hexhole(side); V = np.tile([0, 0, 1.], (len(X), 1)); st = go(X, V, T, next(r for r in rims(T) if set(r) <= inner), 0, end, rng, up, .02, (.02, .03, .15), .25)
        else:
            a = np.arange(7) * 2 * np.pi / 7; X = np.r_[[[0, 0, 0]], np.c_[.8 * np.cos(a), .8 * np.sin(a), rng.normal(size=7) * .5]]; V = np.tile([0, 0, 1.], (8, 1)); T = [(0, 1 + i, 1 + (i + 1) % 7) for i in range(7)]; Q = Fit(8, T); X, V, c = Q.fit(X, V, end, lo=.004, gap=(.003, .004, .1))
            if c > 2e-3: continue
            X, V, _ = Q.polish(X, V); st = go(X, V, T, rims(T)[0], 1, end, rng, up, .004, (.003, .004, .1), -.6)
        for k, (a, b, c) in st.items(): o = total.setdefault(k, [0, 0, 99.]); o[0] += a; o[1] += b; o[2] = min(o[2], c)
    print(' '.join(sys.argv[1:]), '| ring: [tries, successes, least leftover]', total)
