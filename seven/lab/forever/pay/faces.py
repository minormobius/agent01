"""The other half of the argument near a lone pleat: the triangle rule that gives d < 1/4 (FACE-CERT.md, Paper 11), with raw weights speed^s, for powers s from 1/4 to 1.
Add up the rule over all triangles. At ordinary corners everything cancels. At a pleat corner v it does not, and the pleat owes
    L_v = 2 |v|^s (angle of the flat triangle at v, seen along the velocity)  -  sum over its two shut edges of K (T + T').
The question is whether the triangles round the pleat have enough to spare. The shape repeats every three steps, the motion is free over N turns. A search, not a proof.
    python faces.py <seed> <secs> <N, even> <s> <1: triangles at the pleat | 2: also those at ring one>  [rule 0..2]"""
import sys; A1=sys.argv[:]; sys.argv=[A1[0],'1','1',A1[3],'1']
from free_motion import *
s=float(A1[4]); near=int(A1[5]); rule=int(A1[6]) if len(A1)>6 else (2 if s<.27 else 1 if s<.37 else 0); H2=H
FR=[lambda x,o:.862*x*o-.29*x**1.5+.975*x**2-.921*x**3*o+.312*x**6, lambda x,o:.91*x*o+.732*x**3-x**3*o+.594*x**4-.352*x**6, lambda x,o:1.013*x*o+.1*x**3-1.107*x**3*o+1.557*x**4-.705*x**6][rule]
def corner(p,U,Nn,i):   # p,U: list of three arrays (...,3); Nn unit normal with N.U >= 0. Returns the value G_i, K and the inclinations at the edges to j=i+1, k=i+2, and the longitude
    j,k=(i+1)%3,(i+2)%3; r=[np.maximum(nrm(U[q]),1e-200) for q in range(3)]; x=dot(p[j]-p[i],U[i]); y=dot(p[k]-p[i],U[i]); a=np.clip(x/r[i],-1,1); b=np.clip(y/r[i],-1,1); L=np.maximum(dot(Nn,U[i]),0)/r[i]*H
    ph=np.arctan2(L,.5-a*b); T=np.arctan2(b-a/2,L); W=np.arctan2(a-b/2,L)
    def K(z,q): m=np.minimum(r[i],r[q]); return np.sign(z)*m**s*FR(np.minimum(np.abs(z)/m,1),m/np.maximum(r[i],r[q]))
    kj,kk=K(x,j),K(y,k); return r[i]**s*(ph-2*np.pi/7)-kj*T-kk*W,kj,T,kk,W,ph
PICK=A1[7] if len(A1)>7 else ''
CF=[t for t in FACES if near==2 and any(x<9 for x in t) or any(x<3 for x in t)]
def tally(X):
    P,Q,sp,ok=full(X); Q=Q/sp[:,:,:9].max((1,2))[:,None,None,None]; n=len(X); C=np.zeros((n,N))
    at=lambda x,k:np.roll(Q[:,:,x],-k,1); pos=lambda x:np.repeat(P[:,None,x],N,1)
    for t in CF:
        p=[pos(x) for x in t]; U=[at(t[0],0),at(t[1],d[t[0],t[1]]),at(t[2],d[t[0],t[2]])]; Nn=np.cross(p[1]-p[0],p[2]-p[0])/H
        for i in range(3): g=corner(p,U,Nn,i); C+=g[0]
    owe=np.zeros((n,N)); up=np.zeros((n,N,1,3))[:,:,0]+[0,0,1.]
    for c in range(3):          # flat triangle V_i V_(i+1) V_(i+2) with i of label c
        a,ka=ZIG[c][0]; b,kb=ZIG[a][0]; kb+=ka; p=[pos(c),pos(a),pos(b)]; U=[at(c,0),at(a,ka),at(b,kb)]
        g=[corner(p,U,up,i) for i in range(3)]; C+=sum(x[0] for x in g)
        # V_(i+1) is the middle corner: its longitude counts twice. Shut edges: V_i V_(i+1) and V_(i+1) V_(i+2); each shut edge lies in two flat triangles and is met once here, as V_i V_(i+1), from both ends
        r=nrm(U[1])**s; owe+=2*r*g[1][5]; owe-=2*g[0][1]*g[0][2]+2*g[1][3]*g[1][4]
    f=(nrm(Q[:,:,:3]))**s; return C.sum(1),owe.sum(1),f.sum((1,2)),ok,P,Q
def ident(X):   # what the cancelling rests on: longitudes add to 2 pi (at a pleat corner with the flat triangle once), folds and K agree from both ends
    P,Q,sp,ok=full(X); Q=Q/sp[:,:,:9].max((1,2))[:,None,None,None]; at=lambda x,k:np.roll(Q[:,:,x],-k,1); pos=lambda x:np.repeat(P[:,None,x],N,1); A={}; E={}; KK={}; sh=lambda t,i:0 if i==0 else d[t[0],t[i]]
    for t in FACES+[(0,1,2)]:
        flat=set(t)=={0,1,2}; p=[pos(x) for x in t]; Nn=np.cross(p[1]-p[0],p[2]-p[0])/H; Nn=Nn*0+[0,0,1.] if flat else Nn
        for i in range(3):
            U=[at(t[q],sh(t,q)) for q in range(3)] if not flat else [at(t[i],0)]*3; g=corner(p,U,Nn,i); b=(lambda z:z) if flat else (lambda z:np.roll(z,sh(t,i),1)); A[t[i]]=A.get(t[i],0)+b(g[5])
            if flat: continue
            for q,k,T in ((1,g[1],g[2]),(2,g[3],g[4])): e=(t[i],t[(i+q)%3]); E[e]=E.get(e,0)+b(T); KK[e]=b(k)
    m1=max(np.abs(A[v]-2*np.pi)[ok].max() for v in range(9)); m2=m3=0
    for v in range(3,9):
        for x in ST[v]:
            if 2<x<9: m2=max(m2,np.abs(E[v,x]-np.roll(E[x,v],-d[v,x],1))[ok].max())
            if x<9: m3=max(m3,np.abs(KK[v,x]+np.roll(KK[x,v],-d[v,x],1))[ok].max())
    return m1,m2,m3
def score(X): C,o,f,ok,_,_=tally(X); y=(C-o)/f; return np.where(ok&np.isfinite(y),y,1e3),C/f,o/f
if __name__=='__main__':
    r=np.random.default_rng(int(A1[1])); secs=float(A1[2]); t0=time.time(); np.set_printoptions(precision=2,suppress=True,linewidth=200)
    X=np.array([lift(x) for x in map(params,ALL) if x is not None]); y=score(X)[0]; X=X[y<1e3]; print('s %g rule %d: sheets %d, least at the start %.3f, errors: turns %.0e, folds %.0e, K %.0e'%((s,rule,len(X),y.min())+ident(X))); X=X[r.integers(len(X),size=32)]; y=score(X)[0]; m=50; a=np.arange(32); gen=0; D0=X.shape[1]
    while time.time()-t0<secs:
        fr=(time.time()-t0)/secs; T_=.2*max(0,1-1.6*fr); Z=np.repeat(X,m,0); M=r.random(Z.shape)<r.choice([.02,.06,.2],(len(Z),1)); D=r.normal(size=Z.shape)*(.6*(1-fr)+.02)*np.exp(r.uniform(-5,0,(len(Z),1))); D[:,nf+3:-nr]*=4; D[:,-nr:]=0; Z=Z+M*D; q=r.random(len(Z))<.03; Z[q,D0-nr+r.integers(nr,size=q.sum())]*=-1
        w=score(Z)[0].reshape(-1,m); j=(w-T_*r.gumbel(size=w.shape)).argmin(1); wj=w[a,j]; b=(wj<y)|((wj<1e3)&(wj-y<T_*r.exponential(size=32))); X[b]=Z.reshape(-1,m,D0)[a,j][b]; y[b]=wj[b]; gen+=1
        if gen%20==0 and T_<.08: o=np.argsort(y); X[o[-6:]]=X[o[:6]]; y[o[-6:]]=y[o[:6]]
    k=y.argmin(); z,C,o=score(X[k:k+1]); _,Q,sp,_=full(X[k:k+1]); u=sp[0,:,:3]; print('s %g near %d gens %d: least %.3f = triangles %.3f - pleat owes %.3f | speeds'%(s,near,gen,y[k],C[0],o[0]),(u/sp[0,:,:9].max()).ravel(),flush=True)
