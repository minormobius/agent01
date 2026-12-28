"""The lone pleat when its shape repeats every three steps and its motion does not.
Turn s of the pleat has corners V_(3s), V_(3s+1), V_(3s+2) and everything beyond them; the N turns share one shape and have their own motions. Turn N is turn 0 again.
    python free_motion.py <seed> <secs> <N, even> <share of ring one> [tied | uneven]
    tied: the motions stay equal for the first half of the time, then are released. uneven: for the first 40% of the time only make the speeds along the pleat as different as they will go."""
import warnings; warnings.filterwarnings('ignore')
import sys; ARG=sys.argv[:]; sys.argv=['att.py']
from att import *
sys.argv=ARG; N=int(ARG[3]); share=float(ARG[4])
# d[a,b]: how many turns further the neighbour b of a lies
d={(0,2):0,(2,1):1,(1,0):1}; d.update({(b,a):-k for (a,b),k in list(d.items())}); order=[]
import collections
FACES=[t for t in T if set(t)!={0,1,2}]
def fill():
    go=True
    while go:
        go=False
        for t in FACES:
            for k in range(3):
                a,b,c=t[k],t[(k+1)%3],t[(k+2)%3]
                if (a,b) in d and (b,c) in d and (a,c) not in d: d[a,c]=d[a,b]+d[b,c]; d[c,a]=-d[a,c]; go=True
fill()
for v in range(3,24):
    if not any((v,x) in d for x in nb[v]): a=nb[v][0] if v not in F else F[v][0]; d[a,v]=0; d[v,a]=0; fill()
for t in FACES: assert sum(d[t[k],t[(k+1)%3]] for k in range(3))==0
assert d[0,2]+d[2,1]+d[1,0]==2
ZIG=[((1,0),(2,-1)),((2,0),(0,0)),((0,1),(1,0))]   # V_(i+1) and V_(i-1), as (corner, turns further)
DM=6+0; nA=nf; DIMN=nf+3+3*N+nf*N+nr    # angles, planar motion, heights, lifts, signs
def shape(X): Z=np.zeros((len(X),DIM)); Z[:,6:6+nf]=X[:,:nf]; Z[:,6+2*nf:]=X[:,-nr:]; Z[:,3:6]=0; Z[:,6+nf:6+2*nf]=0; P,_,_,_=build(Z); return P
def full(X):
    n=len(X); P=shape(X); pm=X[:,nf:nf+3]; ht=X[:,nf+3:nf+3+3*N].reshape(n,N,3); lm=X[:,nf+3+3*N:-nr].reshape(n,N,nf); Q=np.zeros((n,N,24,3)); e=lambda x:np.where(x<-14,0,np.exp(np.minimum(x,20)))
    for i in range(3): Q[:,:,i,0]=(pm[:,0]-pm[:,2]*(C[i,1]-CEN[1]))[:,None]; Q[:,:,i,1]=(pm[:,1]+pm[:,2]*(C[i,0]-CEN[0]))[:,None]; Q[:,:,i,2]=e(ht[:,:,i])
    fi=0; at=lambda v,x:np.roll(Q[:,:,x],-d[v,x],1).reshape(-1,3); rep=lambda y:np.repeat(y,N,0)
    for v in range(3,24):
        if v in F: a,b=F[v]; pa,pb,p=P[:,a],P[:,b],P[:,v]; Nn=np.cross(pb-pa,p-pa)/H; q=solve3(rep(np.stack([p-pa,p-pb,Nn],1)),np.stack([dot(rep(p-pa),at(v,a)),dot(rep(p-pb),at(v,b)),e(lm[:,:,fi]).ravel()],1)); fi+=1
        else: a,b,c=nb[v]; p=P[:,v]; q=solve3(rep(np.stack([p-P[:,x] for x in (a,b,c)],1)),np.stack([dot(rep(p-P[:,x]),at(v,x)) for x in (a,b,c)],1))
        Q[:,:,v]=q.reshape(n,N,3)
    Nf=np.cross(P[:,TA[:,1]]-P[:,TA[:,0]],P[:,TA[:,2]]-P[:,TA[:,0]])/H; sp=np.linalg.norm(Q,axis=3); ok=np.isfinite(sp).all((1,2))
    for j in range(3): ok&=((Nf[:,None]*Q[:,:,TA[:,j]]).sum(3)>=-1e-9*(1+sp[:,:,TA[:,j]])).all((1,2))
    return P,Q,sp,ok
def value(X,share=share):
    P,Q,sp,ok=full(X); n=len(X); top=sp.max((1,2))[:,None]; num=np.zeros((2,n)); den=np.zeros((2,n)); vals={}
    for v in range(9):
        r=ST[v]; R=P[:,r]-P[:,v:v+1]; D=Q[:,:,v]/sp[:,:,v,None]; t=np.einsum('nkj,nsj->nsk',R,D); tn=np.roll(t,-1,2); h=np.einsum('nkj,nsj->nsk',np.cross(R,np.roll(R,-1,1)),D); ok&=(np.abs(np.arctan2(np.maximum(h,0),.5-t*tn).sum(2)-2*np.pi)<1e-3).all(1); th=Tq(t,tn)+Tq(t,np.roll(t,1,2)); gs=np.stack([np.roll(sp[:,:,x],-(d[v,x] if (v,x) in d else 0),1) for x in r],2)/sp[:,:,v,None]; w=worst(t,th,gs); f=sp[:,:,v]**S
        if v<3:
            val=5**.5-7+sum(w[:,:,j] for j in range(5) if r[j]>2)+sum(np.minimum(1,gs[:,:,j])**S for j in range(5) if r[j]<3)
            for x,k in ZIG[v]: val=val+np.minimum(1,np.roll(sp[:,:,x],-k,1)/sp[:,:,v])**S
        else: val=5**.5-7+w.sum(2)
        k=int(v>2); num[k]+=(f*val).sum(1); den[k]+=f.sum(1); vals[v]=val
    y=(num[0]+share*num[1])/(den[0]+share*den[1]); return np.where(ok&np.isfinite(y),y,1e3),num/den,vals,sp
def lift(x): return np.r_[x[6:6+nf],x[:3],np.tile(x[3:6],N),np.tile(x[6+nf:6+2*nf],N),x[6+2*nf:]]
if __name__=='__main__':
    r=np.random.default_rng(int(ARG[1])); secs=float(ARG[2]); t0=time.time(); np.set_printoptions(precision=2,suppress=True,linewidth=200)
    X0=np.array([x for x in map(params,ALL) if x is not None]); y0=total(X0,share)[0]; X=np.array([lift(x) for x in X0]); y=value(X)[0]; b=y<1e3; print('N',N,'sheets',b.sum(),'repeating motion gives the same value: largest difference %.1e'%np.abs(y-y0)[b&(y0<1e3)].max()); X=X[b]; X=X[r.integers(len(X),size=40)]; y=value(X)[0]; how=ARG[5] if len(ARG)>5 else ''
    m=60; stretched=False; a=np.arange(len(X)); gen=0
    while time.time()-t0<secs:
        fr=(time.time()-t0)/secs; T_=.15*max(0,1-1.6*fr) if how!='tied' else .15*max(0,1-2.5*fr); Z=np.repeat(X,m,0); M=r.random(Z.shape)<r.choice([.02,.06,.2],(len(Z),1)); D=r.normal(size=Z.shape)*(.6*(1-fr)+.02)*np.exp(r.uniform(-5,0,(len(Z),1))); D[:,nf+3:-nr]*=4; D[:,-nr:]=0; Z=Z+M*D
        if how=='tied' and fr<.5:
            h=D[:,nf+3:nf+3+3*N].reshape(-1,N,3); h[:]=h[:,:1]; M[:,nf+3:nf+3+3*N].reshape(-1,N,3)[:]=M[:,nf+3:nf+6][:,None]; g=slice(nf+3+3*N,DIMN-nr); D[:,g]=np.tile(D[:,g][:,:nf],N); M[:,g]=np.tile(M[:,g][:,:nf],N); Z=np.repeat(X,m,0)+M*D
        k=r.random(len(Z))<.03; Z[k,DIMN-nr+r.integers(nr,size=k.sum())]*=-1
        w,_,_,sp=value(Z); w=w.reshape(-1,m)
        if how=='uneven':
            if fr<.4: q=np.log(sp[:,:,:3]); w=np.where(w<1e3,-(q.max((1,2))-q.min((1,2))).reshape(-1,m),1e3); y=np.full(len(X),1e3) if gen==0 else y; T_=0
            elif not stretched: stretched=True; print('stretched: fastest over slowest corner of the pleat up to %.3g'%np.exp(-y.min())); y=value(X)[0]; gen+=1; continue
        j=(w-T_*r.gumbel(size=w.shape)).argmin(1); wj=w[a,j]; b=(wj<y)|((wj<1e3)&(wj-y<T_*r.exponential(size=len(X)))); X[b]=Z.reshape(-1,m,DIMN)[a,j][b]; y[b]=wj[b]; gen+=1
        if gen%20==0 and T_<.06: o=np.argsort(y); X[o[-8:]]=X[o[:8]]; y[o[-8:]]=y[o[:8]]
    k=y.argmin(); _,mm,v,sp=value(X[k:k+1]); u=sp[0,:,:3]; print('N %d share %g gens %d least %.3f | pleat mean %.2f ring one mean %.2f | speeds along the pleat'%(N,share,gen,y[k],*mm[:,0]),u.ravel()/u.max(),'balances',np.array([v[i][0] for i in range(3)]).T.ravel(),flush=True)
