# corner.py's question again, with the corners its walkers cannot reach: neighbours that stand still (b_j.U = 0 exactly) and neighbours up to a million times faster.
# As s -> 0 a still neighbour's weight min(1,g)^s can be anything from 0 to 1 (g = exp(-1/s)), so s = 0 here is the honest limit problem: weight 1 for every moving neighbour, 0 or 1 for a still one.
# `grow` adds one more column, sqrt5 - sum_j (1 - z_j): the {3,7} graph has edge expansion sqrt5, so there is a flow through its edges with |flow| <= 1 and sqrt5 leaving every corner, and the
# mean of that column is <= 0 wherever Codex's Paper 12 applies (folds away from pi, and its symmetry condition). Without `grow` only the mean-0 terms of corner.py are used.
# `cap`: Paper 12's masses are capped, so the weight of a neighbour is min(1, k min(1,g)^s) with one k >= 1 shared by all seven. The rule is affine in k between k = 1 and k = 1/a_j, so those (at most eight) are all tried: Codex's cap.py.
# `all`: one rule for every power in [0, s] and every cap. The value is linear in each neighbour's weight, and all those cases only put the weights in [min(1,g)^s, 1]; so take the worst
# end for each neighbour by itself. The columns then contain no power at all.
# Cutting planes: best rule on the corners so far (sum |coefficients| = 1), then walks downhill from new corners, unit lengths and signs kept exactly. A search, not a proof.
#   python3 still_fit.py <s> <minutes> <seed> <workers> [grow] [cap]      or      <s> <minutes> <seed> <workers> grow all
import sys,os,time; os.environ.setdefault("OPENBLAS_NUM_THREADS","1")
import numpy as np, multiprocessing as mp
from scipy.optimize import linprog
s=float(sys.argv[1]); mins=float(sys.argv[2]); seed=int(sys.argv[3]); nw=int(sys.argv[4]); GROW='grow' in sys.argv; CAP='cap' in sys.argv; ALL='all' in sys.argv; TOP=s; HERE=os.path.dirname(os.path.abspath(__file__)); EPS=1e-10; FOLD=float(os.environ.get('FOLD','3.14159'))
src=open(HERE+'/corner.py').read(); h=np.sqrt(3)/2; LAST=[None]*3; big=FACE=True; ZW=[None]; rng=np.random.default_rng(seed)
code=src[src.index('def rot('):src.index('def draw(')]
for a,b in (("m=np.minimum(1,g); z=m**s;","m=np.minimum(1,g); z=ZW[0];"),("z={j:m[j]**s for j in (1,2)}","z={1:ZW[0],2:np.roll(ZW[0],-1,1)}"),("np.abs(t)**q*g**((s-q)/2))","np.abs(t)**q*g**(-q/2)*np.exp(s*np.abs(rho)/2)*z)")): assert code.count(a)==1; code=code.replace(a,b)
exec(code)
if ALL: s=0.                                                        # the columns themselves then carry no power; TOP enters only through the range of the weights
def rand():
    while True:
        f=np.column_stack([rng.uniform(-3.1415,3.1415,(50000,4)),rng.choice([-1.,1.],50000),rng.normal(size=(50000,3))]); f[:,5:]/=np.linalg.norm(f[:,5:],axis=1)[:,None]; ok,th,t=star(f[:,:4],f[:,4],f[:,5:]); f=f[ok]; t=np.sort(np.abs(t[ok]),1)
        yield from f[:150]; yield from f[np.argsort(t[:,3])[:40]]                                  # and some that are nearly square to U on four rays
def g0(X,side,S): b=rays(X[:,:4],np.full(len(X),side))[1]; return np.column_stack([(b[:,S]*X[:,None,4:]).sum(2),(X[:,4:]**2).sum(1)-1])
def proj(q,S):
    """nearest star with b_S square to U"""
    x=np.r_[q[:4],q[5:]]; I=np.eye(7)*1e-6
    for _ in range(9):
        r=g0(np.vstack([x[None],x+I,x-I]),q[4],S)
        if np.abs(r[0]).max()<1e-13: return np.r_[x[:4],q[4],x[4:]]
        x=x-np.linalg.lstsq((r[1:8]-r[8:]).T/2e-6,r[0],rcond=1e-9)[0]
    return None
def full(q,V,S,zs,c):
    """(features, V) with V moved onto the edge equations, or None if the corner is not allowed. Still neighbours move at EPS in a free direction."""
    if np.abs(q[:4]).max()>FOLD: return None
    ok,th,t=star(q[None,:4],q[4:5],q[None,5:])
    if not ok[0] or np.abs(th).max()>FOLD: return None
    b_=rays(q[None,:4],q[4:5])[1][0]; u=q[5:]; N=np.cross(b_,np.roll(b_,-1,0))/h; Np=np.roll(N,1,0); V=V.copy(); A=np.zeros((14,21)); y=np.zeros(14); fr=[3*j+i for j in range(7) if j not in S for i in range(3)]
    for j in S: e=max(np.linalg.norm(V[j]),1e-300); V[j]*=min(max(e,EPS/100),EPS*100)/e      # still neighbours need not be equally slow
    for j in range(7): i=(j+1)%7; e=b_[i]-b_[j]; A[j,3*j:3*j+3]=b_[j]; y[j]=b_[j]@u; A[7+j,3*i:3*i+3]=e; A[7+j,3*j:3*j+3]=-e
    v=V.reshape(-1); w=np.maximum(np.linalg.norm(V,axis=1),1e-6).repeat(3)[fr]; B=np.linalg.pinv(A[:,fr]*w,rcond=1e-10)
    for _ in range(3): v[fr]-=w*(B@(A@v-y))
    if np.abs(A@v-y).max()>1e-8*(1+np.abs(v).max()): return None
    V=v.reshape(7,3); r=np.linalg.norm(V,axis=1)
    if ((N*V).sum(1)<-1e-9*r).any() or ((Np*V).sum(1)<-1e-9*r).any(): return None
    g=np.maximum(r,1e-14); t=t.copy(); z=np.minimum(1,g)**TOP
    for i,j in enumerate(S): t[0,j]=V[j]@b_[j]; z[j]=zs[i]
    if any(g[j]<1e-7 for j in range(7) if j not in S): return None
    if ALL:                                                             # each neighbour's weight on its own anywhere in [min(1,g)^TOP, 1]: every power up to TOP and every cap at once
        LAST[:]=[np.repeat(b_[None],7,0),np.repeat(u[None],7,0),np.repeat(V[None],7,0)]; ZW[0]=np.eye(7); F=basis(np.repeat(th,7,0),np.repeat(t,7,0),np.repeat(g[None],7,0)); F=np.column_stack([F,np.ones(7)])
        for j in S: z[j]=0
        w=np.where(F@c>0,z,1.); f=w@F; f[-1]+=np.sqrt(5)-7; return f,V
    Z=np.array([np.minimum(1,k*z) for k in sorted({1.}|{1/x for x in z if 0<x<1})]) if CAP else z[None]; m=len(Z)          # the rule is affine in k between these values
    LAST[:]=[np.repeat(b_[None],m,0),np.repeat(u[None],m,0),np.repeat(V[None],m,0)]; ZW[0]=Z; F=basis(np.repeat(th,m,0),np.repeat(t,m,0),np.repeat(g[None],m,0))
    if GROW: F=np.column_stack([F,np.sqrt(5)-(1-Z).sum(1)])
    return F[int(np.argmin(F@c))],V
def start(gen,c):
    """an allowed corner with its velocities, drawn at random"""
    while True:
        q=next(gen); t=star(q[None,:4],q[4:5],q[None,5:])[2][0]; k=int(rng.integers(0,6)); S=[int(i) for i in np.argsort(np.abs(t))[:k]]
        if k: q=proj(q,S)
        if q is None or np.abs(q[:4]).max()>FOLD or not star(q[None,:4],q[4:5],q[None,5:])[0][0]: continue
        b_=rays(q[None,:4],q[4:5])[1][0]; u=q[5:]; N=np.cross(b_,np.roll(b_,-1,0))/h; Np=np.roll(N,1,0); G=np.zeros((14,21)); A=np.zeros((14,21)); y=np.zeros(14); zs=rng.integers(0,2,k).astype(float) if rng.random()<.6 else np.zeros(k)
        for j in range(7): i=(j+1)%7; e=b_[i]-b_[j]; A[j,3*j:3*j+3]=b_[j]; y[j]=b_[j]@u; A[7+j,3*i:3*i+3]=e; A[7+j,3*j:3*j+3]=-e; G[2*j,3*j:3*j+3]=-N[j]; G[2*j+1,3*j:3*j+3]=-Np[j]
        out=[]
        for _ in range(3):
            R=10**rng.choice([0.1,.3,.7,1.5,3,6]); z=linprog(rng.normal(size=21),A_ub=G,b_ub=np.zeros(14),A_eq=A,b_eq=y,bounds=[(0,0) if (i//3) in S else (-R,R) for i in range(21)],method='highs')
            if z.status!=0: break
            V=z.x.reshape(7,3)
            for j in S: V[j]=(N[j]+Np[j]+.3*rng.normal(size=3))*EPS*10**rng.uniform(-2,2)
            r=full(q,V,S,zs,c)
            if r: out.append((q,r[1],S,zs,r[0]))
        if out: return out
def walk(x,c,steps,cut):
    q,V,S,zs,F=x; v=F@c; sz=.1
    for it in range(steps):
        p=q.copy(); m=rng.integers(3)
        if m!=1:
            p[:4]+=sz*rng.normal(size=4)*(rng.random(4)<.6); p[5:]+=sz*rng.normal(size=3)*(rng.random()<.7); p[5:]/=np.linalg.norm(p[5:]); p=proj(p,S) if S else p
            if p is None: sz*=.8; continue
        W=V+(sz*np.linalg.norm(V,axis=1)[:,None]*rng.normal(size=(7,3))*(rng.random((7,1))<.6) if m else 0); W=W*np.exp(sz*rng.normal()) if m==2 else W; r=full(p,W,S,zs,c)
        if r and r[0]@c<v: F,V=r; v=F@c; q=p; sz=min(sz*1.5,1)
        else: sz=max(sz*.93,1e-5)
        if it==120 and v>cut: break
    return q,V,S,zs,F
def work(a):
    global rng
    sd,c,old,sec,cut=a; rng=np.random.default_rng(sd); gen=rand(); out=[]; t0=time.time()
    for x in old: out.append(walk(x,c,200,1e9))
    while time.time()-t0<sec: z=start(gen,c); x=min(z,key=lambda r:r[4]@c); out.append(walk(x,c,400,cut)); out+=[z[0]]
    return out
if __name__=='__main__':
    t0=time.time(); OUT=os.path.join(os.environ.get('SEVEN_DATA',HERE+'/../../tmp'),'still'); os.makedirs(OUT,exist_ok=True); P=mp.Pool(nw); X=[]; it=0; hist=[]
    c=None; n=127 if GROW else 126
    while time.time()-t0<60*mins:
        cc=c if c is not None else rng.normal(size=n)*.01; o=[X[i] for i in np.argsort([x[4]@cc for x in X])[:6*nw]] if X else []; sec=6 if it<20 else 25; it+=1
        new=sum(P.map(work,[(int(rng.integers(1<<60)),cc,o[k::nw],sec,(mu if c is not None else 0)+.1) for k in range(nw)]),[]); w=min(x[4]@cc for x in new); hist.append(w); X+=new
        if len(X)>14000: v=np.array([x[4]@cc for x in X]); X=[X[i] for i in np.argsort(v)[:9000]]
        A=np.array([x[4] for x in X]); m=len(A); z=linprog(np.r_[np.zeros(2*n),-1],A_ub=np.vstack([np.hstack([-A,A,np.ones((m,1))]),np.r_[np.ones(2*n),0][None]]),b_ub=np.r_[np.zeros(m),1],bounds=[(0,None)]*(2*n-1)+[(0,0 if GROW else None),(None,None)],method='highs')
        c=z.x[:n]-z.x[n:2*n]; mu=z.x[-1]
        if it%10==1 or time.time()-t0>60*mins: print('s %g%s round %d: %d corners, ceiling %.5f, last rule attacked to %.5f (%.0fs)%s'%(TOP,' grow'*GROW+' cap'*CAP+' all'*ALL,it,m,mu,w,time.time()-t0,'  growth coefficient %.3f'%c[-1] if GROW else ''),flush=True); k=np.argsort(A@c)[:2000]; np.savez(OUT+'/still_%g_%d_%d.npz'%(TOP,GROW+2*CAP+4*ALL,seed),c=c,q=np.array([X[i][0] for i in k]),V=np.array([X[i][1] for i in k]),S=np.array([sum(1<<j for j in X[i][2]) for i in k]),F=A[k])
        if mu<1e-6: break
    print('END s %g%s rounds %d: ceiling %.5f, last attacks %s'%(TOP,' grow'*GROW+' cap'*CAP+' all'*ALL,it,mu,np.round(hist[-5:],5)),flush=True)
