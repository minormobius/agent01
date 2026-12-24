# How low can any rule K = sign(t) m^s F(x, rho) go? F is a free table: 8 nodes in x by 7 in rho, linear in between. One triangle, all three corners (FACE-CERT.md).
#   python3 face_floor.py <s> 1 <seconds> 1 <bound on the table> <seed>
import sys,time,numpy as np
from scipy.optimize import linprog
Ss=[float(x) for x in sys.argv[1].split(',')]; WT=[float(x) for x in sys.argv[2].split(',')]; lim=float(sys.argv[3]); want=int(sys.argv[4]); BD=float(sys.argv[5]); rng=np.random.default_rng(int(sys.argv[6])); FIX=sys.argv[7:]
AL=[(q,e) for q in (1,1.5,2,3,4,6) for e in (0,1,2)] if not FIX else [(float(FIX[i]),float(FIX[i+1])) for i in range(0,len(FIX),3)]; XN=np.array([0,.12,.25,.38,.5,.62,.75,.87,1.]); RN=np.array([0,.03,.1,.22,.4,.65,1.]); AL=[(i,j) for i in range(1,len(XN)) for j in range(len(RN))]
def hats(v,N): return np.stack([np.interp(v,N,np.eye(len(N))[i]) for i in range(len(N))],0)
K=len(AL); al=2*np.pi/7
def feats(p,s):
    """rows: [angle part, terms...] / (r0^s+r1^s+r2^s); infeasible -> None mask"""
    p1,p2,x01,x12,x20=p.T; r1=p1; r2=p1*p2; one=np.ones_like(p1)
    def cor(a,b):
        D=.75-a*a-b*b+a*b; ok=D>=0; L=np.sqrt(np.maximum(D,1e-300)); return ok,np.arctan2(L,.5-a*b)-al,np.arctan2(b-a/2,L),np.arctan2(a-b/2,L)
    o0,g0,T0,U0=cor(p1*x01,-r2*x20); o1,g1,T1,U1=cor(p2*x12,-x01); o2,g2,T2,U2=cor(x20,-x12); w1=r1**s; w2=r2**s; N=1+w1+w2
    # k01=w1 F(x01,p1), k12=w2 F(x12,p2), k20=w2 F(x20,p1p2); corner0: -k01 T0 + k20 U0 ; corner1: -k12 T1 + k01 U1 ; corner2: -k20 T2 + k12 U2
    A=[(g0+w1*g1+w2*g2)/N]
    H=[(hats(np.abs(x),XN),hats(r,RN),np.sign(x)*w*D/N) for x,r,w,D in ((x01,p1,w1,U1-T0),(x12,p2,w2,U2-T1),(x20,r2,w2,U0-T2))]
    for q,e in AL: A.append(sum(a[q]*b[e]*m for a,b,m in H))
    return o0&o1&o2,np.stack(A,1)
lo=np.array([1e-4,1e-4,0,-1,-1.]); hi=np.ones(5)
def draw(n):
    p=lo+(hi-lo)*rng.random((n,5)); m=rng.random(n)<.6; p[m,0]=10**(-3*rng.random(m.sum())); m=rng.random(n)<.5; p[m,1]=10**(-3*rng.random(m.sum())); m=rng.random(n)<.35; p[m,2]=1-10**(-5*rng.random(m.sum())); m=rng.random(n)<.2; p[m,0]=1.
    for j in (3,4): m=rng.random(n)<.3; p[m,j]=np.sign(p[m,j])*(1-10**(-5*rng.random(m.sum())))
    return p
def val(p,s,c): ok,A=feats(p,s); return np.where(ok,A@c,9.)
def attack(s,c,n=60000,keep=600,steps=260,seed=None):
    p=draw(n); v=val(p,s,c); o=np.argsort(v)[:keep]; p,v=p[o],v[o]
    if seed is not None and len(seed): p=np.vstack([p,seed]); v=np.r_[v,val(seed,s,c)]
    sz=np.full(len(p),.05); mom=np.zeros_like(p)
    for k in range(steps):
        z=rng.normal(size=p.shape)*(rng.random(p.shape)<.6)*np.where(rng.random(p.shape)<.3,.02,1.); st=sz[:,None]*z+(mom if k%2 else 0); q=np.clip(p+st*np.array([1,1,.5,1,1])*np.r_[1,1,1,1,1],lo,hi); u=val(q,s,c); b=u<v; mom[b]=.8*(q-p)[b]; mom[~b]*=.3; p[b]=q[b]; v[b]=u[b]; sz=np.clip(np.where(b,sz*1.4,sz*.88),1e-9,.3)
        if k in (100,180): o=np.argsort(v)[:max(150,len(v)//2)]; p,v,sz,mom=p[o],v[o],sz[o],mom[o]
    return p,v
def lp(As,cols):
    M=np.vstack([np.hstack([-A[:,cols],np.full((len(A),1),w)]) for A,w in zip(As,WT)]); z=linprog(np.r_[np.zeros(len(cols)),-1],A_ub=M,b_ub=np.zeros(len(M)),bounds=[(1,1)]+[(-BD,BD)]*(len(cols)-1)+[(None,None)],method='highs'); return z.x[:-1],z.x[-1]
if FIX:
    c=np.r_[1,[float(FIX[i+2]) for i in range(0,len(FIX),3)]]
    for s in Ss:
        best=None; t=time.time()
        while time.time()-t<lim/len(Ss):
            p,v=attack(s,c); i=v.argmin(); 
            if best is None or v[i]<best[0]: best=(v[i],p[i])
        print('s %g least %.5f at'%(s,best[0]),np.round(best[1],5),flush=True)
    sys.exit()
t0=time.time(); As=[]; Ps=[np.zeros((0,5)) for _ in Ss]
for s in Ss: p=draw(6000); ok,A=feats(p,s); As.append(A[ok])
BIG=False
def run(cols,rounds,t1):
    calm=0
    for _ in range(rounds):
        cc,mu=lp(As,cols); c=np.zeros(K+1); c[cols]=cc; los=[]
        for i,s in enumerate(Ss):
            p,v=attack(s,c,*((80000,1500,420) if BIG else (24000,500,220)),Ps[i]); o=np.argsort(v); los.append(v[o[0]]); ok,A=feats(p[o[:400]],s); As[i]=np.vstack([As[i],A[ok]]); Ps[i]=np.vstack([p[o[:25]],Ps[i][:500]])
        if min(l/w for l,w in zip(los,WT))>.96*mu: calm+=1
        else: calm=0
        if calm>=(30 if BIG else 1) or time.time()>t1 or mu<0: break
    return cc,mu,los
cols=list(range(K+1)); c,mu,los=run(cols,60,t0+lim); print('all %d: ceiling %.4f attacked %s %.0fs'%(K,mu,np.round(los,4),time.time()-t0),flush=True)
sys.exit()
while len(cols)>want+1 and mu>0 and time.time()-t0<lim:
    full=np.zeros(K+1); full[cols]=c; sub=[A[np.argsort(A@full)[:900]] for A in As]; best=max(((lp(sub,[j for j in cols if j!=i])[1],i) for i in cols[1:])); cols=[j for j in cols if j!=best[1]]; c,mu=lp(As,cols)
    c,mu,los=run(cols,2,t0+lim)
BIG=True; c,mu,los=run(cols,200,t0+lim*3); T=[(AL[j-1],round(float(x),3)) for j,x in zip(cols[1:],c[1:])]; print(' %d terms ceiling %.4f attacked %s %.0fs\n   '%(len(T),mu,np.round(los,4),time.time()-t0),' '.join('%g %g %g'%(q,e,v) for (q,e),v in T),flush=True)
