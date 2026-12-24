# One corner: is there a rule  sum_j J_j > 0  at every corner of seven unit triangles with a one-sided velocity?  J_j = m^s K(theta_j, b_j.U, g_j) changes sign from end to end
# of an edge, so its mean is 0 around the typical corners of an endless sheet (OUTWARD.md). theta signed fold, b unit edge, |U| = 1 at the corner, g the neighbour's speed, m = min(1,g).
# Cutting planes: the best K in a basis on the corners so far, then walkers and gradient descents look for a corner that breaks it, again and again. What survives is evidence, not a bound.
#   python3 corner.py <s> <minutes> <seed> [big|face]
# 13 numbers: 4 folds (the seventh ray closes the fan, two ways), 2 for U, 7 for the neighbours' velocities U_j = U + w_j x b_j with w_j - w_{j-1} along b_j. n.U >= 0 at every corner of the
# seven triangles. Starts from random corners and from the patches combine.py kept (sheets/hard_patches.npz, and combine/*.npz under $SEVEN_DATA or tmp/). Values are per sum of |coefficients| = 1.
import glob, os
import sys,time,numpy as np; from scipy.optimize import linprog, minimize
s=float(sys.argv[1]); mins=float(sys.argv[2]); seed=int(sys.argv[3]); big=len(sys.argv)>4 and sys.argv[4] in ('big','face'); FACE=sys.argv[4:]==['face']; LAST=[None]*3
h=np.sqrt(3)/2; rng=np.random.default_rng(seed); end=time.time()+60*mins
def rot(v,k,a): c,q=np.cos(a)[:,None],np.sin(a)[:,None]; return v*c+np.cross(k,v)*q+k*(k*v).sum(-1,keepdims=True)*(1-c)
def star(f,side,u):
    """f (n,4) folds at b2..b5; returns ok, theta (n,7), t (n,7)"""
    n=len(f); b=np.zeros((n,7,3)); b[:,0,0]=1; b[:,1,0]=.5; b[:,1,1]=h
    for j in range(1,5):
        flat=b[:,j]-b[:,j-1]                                          # the next ray if the fan stayed flat: b_j - b_{j-1}
        b[:,j+1]=rot(flat,b[:,j],f[:,j-1])
    p,q=b[:,5],b[:,0]; c=(p*q).sum(1); w=np.cross(p,q); k=1/(2*(1+c)); r2=1-2*k*k*(1+c); ok=(r2>1e-9)&(np.abs(1+c)>1e-9); nw=np.linalg.norm(w,axis=1)+1e-12
    b[:,6]=k[:,None]*(p+q)+(side*np.sqrt(np.maximum(r2,0))/nw)[:,None]*w
    N=np.cross(b,np.roll(b,-1,1))/h; Np=np.roll(N,1,1); th=np.arctan2((np.cross(Np,N)*b).sum(2),(Np*N).sum(2)); t=(b*u[:,None]).sum(2); mg=(N*u[:,None]).sum(2)
    a=b-t[:,:,None]*u[:,None]; d=np.roll(a,-1,1); ang=np.arctan2((np.cross(a,d)*u[:,None]).sum(2),(a*d).sum(2)); ok&=(mg.min(1)>=0)&(np.abs(ang.sum(1)-2*np.pi)<1e-6)
    return ok,th,t
def rays(f,side):
    n=len(f); b=np.zeros((n,7,3)); b[:,0,0]=1; b[:,1,0]=.5; b[:,1,1]=h
    for j in range(1,5): b[:,j+1]=rot(b[:,j]-b[:,j-1],b[:,j],f[:,j-1])
    p,q=b[:,5],b[:,0]; c=(p*q).sum(1); w=np.cross(p,q); k=1/(2*(1+c)); r2=1-2*k*k*(1+c); ok=(r2>1e-9)&(np.abs(1+c)>1e-9); b[:,6]=k[:,None]*(p+q)+(side*np.sqrt(np.maximum(r2,0))/(np.linalg.norm(w,axis=1)+1e-12))[:,None]*w; return ok,b
def state(f,side,u,w,al):
    ok,b=rays(f,side); N=np.cross(b,np.roll(b,-1,1))/h; Np=np.roll(N,1,1); th=np.arctan2((np.cross(Np,N)*b).sum(2),(Np*N).sum(2)); t=(b*u[:,None]).sum(2)
    a=b-t[:,:,None]*u[:,None]; d=np.roll(a,-1,1); ang=np.arctan2((np.cross(a,d)*u[:,None]).sum(2),(a*d).sum(2)); ok&=((N*u[:,None]).sum(2).min(1)>=0)&(np.abs(ang.sum(1)-2*np.pi)<1e-6)
    B=b.transpose(0,2,1); al=al-(np.linalg.pinv(B)@(B@al[:,:,None]))[:,:,0]                      # onto sum a_j b_j = 0
    W=w[:,None]+np.cumsum(al[:,:,None]*b,1); V=u[:,None]+np.cross(W,b); r=np.linalg.norm(V,axis=2); LAST[:]=[b,u,V]; ok&=((N*V).sum(2)>=-1e-9*r).all(1)&((Np*V).sum(2)>=-1e-9*r).all(1); return ok,th,t,np.maximum(r,1e-14),al
def basis(th,t,g):
    rho=np.log(g); m=np.minimum(1,g); z=m**s; tau=np.clip(t/m,-1,1); at=np.abs(tau); sg=np.sign(tau); out=[]
    for q in (1.,19/12,2.5,4.): out.append(-th*np.sign(t)*np.abs(t)**q*g**((s-q)/2))
    for q in (1.,3.): out.append(-th*sg*at**q*z)
    for c in (.5,1.,3.):
        w=np.tanh(c*rho)*z; out+=[w,w*np.abs(th),-w*th,w*th**2]
    if big:
        T=th/np.pi
        for a in range(4):
            for q in (.5,1.,2.):
                for ev in (1.,1/np.cosh(rho),1/np.cosh(rho/4)): out.append(T**a*sg*at**q*ev*z)
            for c in (.25,1.,3.):
                for q in (1.,2.): out.append(T**a*np.tanh(c*rho)*at**q*z)
    if FACE: out+=moves(*LAST)
    return np.stack(out,-1).sum(1)
def moves(b,u,V):
    """`face`: surplus may also move between the three corners of a triangle (mean 0 as well, Codex's Paper 7). What corner o gets from corner j of one face is m^s times something that changes
    sign when o and j are swapped: a difference of a corner's own quantity, or tanh(log speed ratio) times something symmetric. One column per rule term, summed over both other corners."""
    b2=np.roll(b,-1,1); V2=np.roll(V,-1,1); d=lambda x,y:(x*y).sum(-1); n=np.cross(b,b2)/h; g=np.maximum(np.linalg.norm(V,axis=2),1e-14); g2=np.roll(g,-1,1); U=np.repeat(u[:,None],7,1); X=V/g[:,:,None]; X2=V2/g2[:,:,None]
    def own(W,e,f): x=d(W,e); y=d(W,f); L=np.maximum(d(W,n),0)*h; p=np.arctan2(L,.5-x*y); T=np.arctan2(y-x/2,L); O=np.arctan2(x-y/2,L); return [p,p*p,L,x*y,x*x+y*y,T*T+O*O,T*O,np.abs(x)*T*np.sign(x)+np.abs(y)*O*np.sign(y)]
    q=[own(U,b,b2),own(X,b2-b,-b),own(X2,-b2,b-b2)]; r=[np.ones_like(g),g,g2]; out=[0]*200; k=0
    to=[(1,2,d(U,b)),(2,1,d(U,b2))]
    def add(f):
        nonlocal k
        out[k]=sum(f(j,o,t) for j,o,t in to); k+=1
    lo={j:np.log(r[j]) for j in (1,2)}; m={j:np.minimum(1,r[j]) for j in (1,2)}; z={j:m[j]**s for j in (1,2)}; ta={j:np.tanh(lo[j]) for j in (1,2)}; ts={j:np.tanh(lo[j]/4) for j in (1,2)}; ch={j:1/np.cosh(lo[j]/2) for j in (1,2)}
    third={(1,2):None}; th3={j:np.tanh(np.log(r[3-j]/np.sqrt(r[j]))/3) for j in (1,2)}                      # the third corner's speed against the geometric mean of the two
    for i in range(8):
        add(lambda j,o,t:z[j]*(q[0][i]-q[j][i])); add(lambda j,o,t:z[j]*ch[j]*(q[0][i]-q[j][i])); add(lambda j,o,t:z[j]*th3[j]*(q[0][i]-q[j][i])); add(lambda j,o,t:z[j]*ts[j]*(q[0][i]+q[j][i])); add(lambda j,o,t:z[j]*ta[j]*q[o][i])
    for w in (ta,ts): add(lambda j,o,t:z[j]*w[j]); add(lambda j,o,t:z[j]*w[j]*th3[j]); add(lambda j,o,t:z[j]*w[j]*np.minimum(1,np.abs(t)/m[j])); add(lambda j,o,t:z[j]*w[j]*q[0][0]*q[j][0])
    return out[:k]
def draw(k):
    z=[]
    while sum(map(len,z))<k:
        f=np.column_stack([rng.uniform(-2.9,2.9,(300000,4)),rng.choice([-1.,1.],300000),rng.normal(size=(300000,3))]); f[:,5:]/=np.linalg.norm(f[:,5:],axis=1)[:,None]; ok=star(f[:,:4],f[:,4],f[:,5:])[0]; z.append(f[ok])
    return np.concatenate(z)[:k]
Q=np.hstack([draw(6000),np.zeros((6000,10))])                                      # f 0:4, side 4, u 5:8, w 8:11, alpha 11:18
def feats(Q): ok,th,t,g,al=state(Q[:,:4],Q[:,4],Q[:,5:8],Q[:,8:11],Q[:,11:]); Q=Q.copy(); Q[:,11:]=al; return ok,basis(th,t,g),Q
def walk(Q,c,steps):
    ok,F,Q=feats(Q); v=np.where(ok,F@c,np.inf); sz=np.full(len(Q),.2)
    for _ in range(steps):
        R=Q.copy(); on=rng.random((len(Q),3))<.6; R[:,:4]+=(sz*on[:,0])[:,None]*rng.normal(size=(len(Q),4)); R[:,5:8]+=(sz*on[:,1])[:,None]*rng.normal(size=(len(Q),3)); R[:,5:8]/=np.linalg.norm(R[:,5:8],axis=1)[:,None]
        big_=(sz*on[:,2]*(.3+np.linalg.norm(R[:,8:],axis=1)))[:,None]; R[:,8:11]+=big_*rng.normal(size=(len(Q),3)); R[:,11:]+=big_*rng.normal(size=(len(Q),7)); ok,F2,R=feats(R); w=np.where(ok,F2@c,np.inf); g=w<v-1e-12; Q[g]=R[g]; F[g]=F2[g]; v[g]=w[g]; sz=np.clip(np.where(g,sz*1.3,sz*.9),1e-4,1.5)
    return Q,F,v
for _ in range(6): Q=walk(Q,rng.normal(size=feats(Q[:1])[1].shape[1])*(.2),12)[0] if _%2 else Q
def convert(X,U):
    """a two-ring patch of combine.py as one of ours"""
    T=np.array(DT); nxt={}                                               # order the seven spokes by the oriented triangles
    for t in T[:200].tolist():
        for j in range(3):
            if t[j]==0: nxt[t[(j+1)%3]]=t[(j+2)%3]
    o=[1]
    while len(o)<7: o.append(nxt[o[-1]])
    x=X[o]-X[0]; x/=np.linalg.norm(x,axis=1)[:,None]; k=np.linalg.norm(U[0]); V=U[o]/k; u=U[0]/k; e1=x[0]; e3=np.cross(x[0],x[1]); e3/=np.linalg.norm(e3); R=np.array([e1,np.cross(e3,e1),e3]); x=x@R.T; V=V@R.T; u=R@u
    N=np.cross(x,np.roll(x,-1,0))/h; Np=np.roll(N,1,0); th=np.arctan2((np.cross(Np,N)*x).sum(1),(Np*N).sum(1)); W=np.zeros((7,3)); sk=lambda b:np.array([[0,b[2],-b[1]],[-b[2],0,b[0]],[b[1],-b[0],0]])
    for j in range(7): W[j]=np.linalg.lstsq(np.vstack([sk(x[j]),sk(x[(j+1)%7])]),np.r_[V[j]-u,V[(j+1)%7]-u],rcond=None)[0]
    al=((W-np.roll(W,1,0))*x).sum(1); row=[np.r_[th[1:5],sd,u,W[6],al] for sd in (-1.,1.)]; err=[np.abs(rays(r[None,:4],r[4:5])[1][0]-x).max() for r in row]; return row[int(np.argmin(err))],min(err)
from side import ROOT
from disk import disk; DT=disk(2)[1]; E=[]
for fn in sorted([os.path.join(os.path.dirname(os.path.abspath(__file__)),'sheets/hard_patches.npz')]+glob.glob(ROOT+'/combine/*.npz')):
    k=np.load(fn)
    for X,U in zip(k['X'][-900:],k['U'][-900:]):
        r=np.linalg.norm(U[1:8],axis=1)/np.linalg.norm(U[0])
        if r.min()>1e-7 and r.max()<1e7: E.append(convert(X,U))
if not E: E=[(np.r_[Q[0]],0.)]
R_=np.array([e[0] for e in E]); R_=R_[np.array([e[1] for e in E])<1e-6]; ok,F_,R_=feats(R_)
print('s',s,'patches of combine.py: %d converted, %d pass our own constraints'%(len(R_),ok.sum()),flush=True); Q=np.vstack([Q,np.repeat(R_[ok],2,0)]); 
def sharp(q,c,room=1e-5):
    """one descent with gradients (SLSQP) from the corner q, every margin kept at `room` or more. Walkers miss narrow valleys that this finds"""
    side=q[4:5]
    def full(x):
        u=x[:,4:7]/np.linalg.norm(x[:,4:7],axis=1)[:,None]; b=rays(x[:,:4],np.repeat(side,len(x)))[1]; N=np.cross(b,np.roll(b,-1,1))/h; Np=np.roll(N,1,1); th=np.arctan2((np.cross(Np,N)*b).sum(2),(Np*N).sum(2)); al=x[:,10:]; Bt=b.transpose(0,2,1)
        al=al-(np.linalg.pinv(Bt)@(Bt@al[:,:,None]))[:,:,0]; V=u[:,None]+np.cross(x[:,None,7:10]+np.cumsum(al[:,:,None]*b,1),b); r=np.maximum(np.linalg.norm(V,axis=2),1e-13); LAST[:]=[b,u,V]
        return np.column_stack([basis(th,(b*u[:,None]).sum(2),r)@c,(N*u[:,None]).sum(2)-room,(N*V).sum(2)/r-room,(Np*V).sum(2)/r-room])
    def grad(x): e=1e-7*np.maximum(1,np.abs(x)); D=np.diag(e); return ((full(x+D)-full(x-D))/(2*e[:,None])).T
    memo={}
    def at(x,what):
        k=(what,x.tobytes())
        if k not in memo:
            if len(memo)>8: memo.clear()
            memo[k]=full(x[None])[0] if what=='f' else grad(x)
        return memo[k]
    x0=np.r_[q[:4],q[5:18]]
    try: x=minimize(lambda x:at(x,'f')[0],x0,jac=lambda x:at(x,'g')[0],constraints=dict(type='ineq',fun=lambda x:at(x,'f')[1:],jac=lambda x:at(x,'g')[1:]),method='SLSQP',options=dict(maxiter=80,ftol=1e-7)).x
    except Exception: return None
    x[4:7]/=np.linalg.norm(x[4:7]); return np.r_[x[:4],side,x[4:]] if np.isfinite(x).all() else None
base=np.vstack([Q[:3000],np.repeat(R_[ok],4,0)]); n=feats(Q[:1])[1].shape[1]; A=np.vstack([feats(Q)[1][:2000],F_[ok]]); it=0; best=-9; bc=None; hard=Q[:0]
while time.time()<end:
    z=linprog(np.r_[np.zeros(2*n),-1],A_ub=np.hstack([-A,A,np.ones((len(A),1))]),b_ub=np.zeros(len(A)),A_eq=[np.r_[np.ones(2*n),0]],b_eq=[1],bounds=[(0,None)]*(2*n)+[(None,None)],method='highs'); c=z.x[:n]-z.x[n:2*n]; mu=z.x[-1]; it+=1
    if mu<1e-7: print('s %g: NO RULE in %d terms, after %d rounds and %d corners'%(s,n,it,len(A)),flush=True); break
    S=np.vstack([base[rng.integers(len(base),size=700)],hard[-700:],hard[rng.integers(len(hard),size=600)] if len(hard) else hard]); R,F,v=walk(S,c,60 if it%4 else 250); o=np.argsort(v)
    if it%3==0:                                                         # some from the lowest, some from anywhere
        G=[g for g in (sharp(R[k],c) for k in np.r_[o[:200:20],rng.integers(len(R),size=15)]) if g is not None]
        if G:
            ok,F2,G=feats(np.array(G)); G,F2=G[ok],F2[ok]; R=np.vstack([R,G]); F=np.vstack([F,F2]); v=np.r_[v,F2@c]; A=np.vstack([A,F2])
    low=v.min()
    if low>best: best,bc=low,c
    if it%15==1: print('s %g round %d: best on %d corners %.4f, attacked to %.4f'%(s,it,len(A),mu,low),flush=True)
    o=np.argsort(v)[:200]; A=np.vstack([A,F[o]]); hard=np.vstack([hard,R[o]])
print('END s %g terms %d rounds %d: ceiling %.4f, best rule under attack %.4f'%(s,n,it,mu,best)); os.makedirs(ROOT+'/corner',exist_ok=True); np.savez(ROOT+'/corner/corner_%g_%d_%d.npz'%(s,n,seed),c=c,bc=c if bc is None else bc,hard=hard[-5000:])
