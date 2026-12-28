"""The local claim of lone.md where it is weakest: two of the three outer neighbours of a pleat corner stand still, and only one W pays (Codex, screw/two_still.md).
The still ones (W3 and E6) force the velocity of V_0 to be square to both; then everything near V_0 and W5 follows from the shape, one spin, three heights and four lifts. A search, not a proof.
Still neighbours count as weight 0 (their K never helps). Only V_0, W5 and what touches them is modelled; stars further out do not object here.
    python still_tips.py <seed> <secs> <folder with Codex's two_still.py, two_still.json> [veto: every step must extend along the pleat and ring one]"""
import sys,json,time; A0=sys.argv[:]; sys.argv=[A0[0],'1','1','2','1']
from free_motion import *
sys.path.insert(0,A0[3]); import two_still as TS
nS=nf+nr; DV=1+3+3          # spin; heights of a=V2, V_(+1), V_(-1) (logs); lifts of 8, 11, 12 (logs)
Fc=[(0,2,5),(0,5,6),(0,6,3),(1,0,3),(2,8,5),(5,8,11),(6,5,12),(5,11,15),(5,15,12)]
def pose(X):
    n=len(X); Y=np.zeros((n,DIMN)); Y[:,:nf]=X[:,:nf]; Y[:,-nr:]=X[:,nf:nS]; P=shape(Y); v=X[:,nS:]; e=lambda x:np.where(x<-30,0,np.exp(np.minimum(x,20))); Q=np.zeros((n,24,3)); ok=np.ones(n,bool)
    u=np.cross(P[:,6],P[:,3])/H; u=u*np.sign(u[:,2:3]); Q[:,0]=u; om=v[:,0]; flat=lambda q:np.stack([u[:,0]-om*q[:,1],u[:,1]+om*q[:,0],0*om],1); z=np.array([0,0,1.])
    Q[:,1]=flat(P[:,1]); r=P[:,1]-P[:,3]; hb=-dot(r,Q[:,1])/np.where(np.abs(r[:,2])<1e-9,np.nan,r[:,2]); ok&=hb>=0; Q[:,1,2]=hb; Q[:,2]=flat(P[:,2])+e(v[:,1])[:,None]*z; up=flat(P[:,1])+e(v[:,2])[:,None]*z; dn=flat(P[:,2])+e(v[:,3])[:,None]*z
    def three(i,abc): Q[:,i]=solve3(np.stack([P[:,i]-P[:,k] for k in abc],1),np.stack([dot(P[:,i]-P[:,k],Q[:,k]) for k in abc],1))
    def lift(i,a,b,l): N=np.cross(P[:,b]-P[:,a],P[:,i]-P[:,a])/H; Q[:,i]=solve3(np.stack([P[:,i]-P[:,a],P[:,i]-P[:,b],N],1),np.stack([dot(P[:,i]-P[:,a],Q[:,a]),dot(P[:,i]-P[:,b],Q[:,b]),e(l)],1))
    three(5,(0,2,6)); lift(8,5,2,v[:,4]); lift(11,5,8,v[:,5]); lift(12,6,5,v[:,6]); three(15,(5,11,12))
    for f in Fc:
        N=np.cross(P[:,f[1]]-P[:,f[0]],P[:,f[2]]-P[:,f[0]])/H
        for i in f: ok&=dot(N,Q[:,i])>=-1e-9*(1+nrm(Q[:,i]))
    return P,Q,up,dn,ok
def value(X):
    P,Q,up,dn,ok=pose(X); B=[]
    for v,still in ((0,(3,6)),(5,(6,))):
        r=ST[v]; R=P[:,r]-P[:,v:v+1]; sp=nrm(Q[:,v]); D=Q[:,v]/sp[:,None]; t=dot(R,D[:,None]); tn=np.roll(t,-1,1); h=dot(np.cross(R,np.roll(R,-1,1)),D[:,None]); ok&=(h>=-1e-9).all(1)&(np.abs(np.arctan2(np.maximum(h,0),.5-t*tn).sum(1)-2*np.pi)<1e-3); th=Tq(t,tn)+Tq(t,np.roll(t,1,1)); y=np.full(len(X),5**.5-7)
        for j,x in enumerate(r):
            if x in still: continue
            g=nrm(Q[:,x])/sp; y=y+(np.minimum(1,g)**S if v==0 and x<3 else worst(t[:,j],th[:,j],g))
        if v==0: y=y+np.minimum(1,nrm(up)/sp)**S+np.minimum(1,nrm(dn)/sp)**S
        B.append(y)
    g=nrm(Q[:,5])/nrm(Q[:,0]); z=B[0]+np.where(B[1]>0,np.minimum(1,g)**S,g**S)*B[1]/2; return np.where(ok&np.isfinite(z),z,1e3),B[0],B[1],g
def template():
    j=json.load(open(A0[3]+'/two_still.json')); fl=lambda p:np.array([[float((c.lo+c.hi)/2/TS.Q) for c in x] for x in p]); p=TS.positions(j); u=TS.stationary(p,j['rates']); P,Q=fl(p),fl(u); x=np.zeros(nS+DV)
    for i,v in enumerate(free): a,b=F[v]; k=P[b]-P[a]; c=P[third[v]]-P[a]; d_=P[v]-P[a]; c=c-k*(c@k); d_=d_-k*(d_@k); x[i]=np.arctan2(k@np.cross(c,d_),c@d_)
    for i,v in enumerate(root): a,b,c=nb[v]; x[nf+i]=np.sign(np.cross(P[b]-P[a],P[c]-P[a])@(P[v]-P[a]))
    l=lambda i,a,b:np.log(np.cross(P[b]-P[a],P[i]-P[a])/H@Q[i]); x[nS:]=[Q[1,1]-Q[0,1],np.log(Q[2,2]),np.log(Q[1,2]),np.log(Q[2,2]),l(8,5,2),l(11,5,8),l(12,6,5)]; return x,P,Q
if __name__=='__main__':
    r=np.random.default_rng(int(A0[1])); secs=float(A0[2]); np.set_printoptions(precision=3,suppress=True,linewidth=200); x,P,Q=template(); P1,Q1,_,_,_=pose(x[None]); z,b0,b5,g=value(x[None]); print('template: positions agree to %.0e, velocities to %.0e; V0 %.6f (certified -0.245782), W5 %.6f (1.410658), speed ratio %.4f, combined %.6f (0.436167)'%(np.abs(P1[0]-P).max(),np.abs((Q1[0]-Q)[[0,1,2,5,8,11,12,15]]).max(),b0[0],b5[0],g[0],z[0]))
    X=np.repeat(x[None],64,0); y=value(X)[0]; m=60; a=np.arange(64); t0=time.time(); gen=0; tested=0; VETO=len(A0)>4
    if VETO: sys.argv=['x','2','-',A0[3]]; sys.modules['still_tips']=sys.modules['__main__']; from still_extend import extend; q=extend(x,top=9,N=2); print('template passes the veto with slack %.1e'%q.x[-1])
    while time.time()-t0<secs:
        fr=(time.time()-t0)/secs; T_=.15*max(0,1-1.5*fr); Z=np.repeat(X,m,0); M=r.random(Z.shape)<r.choice([.05,.15,.5],(len(Z),1)); D=r.normal(size=Z.shape)*(.5*(1-fr)+.02)*np.exp(r.uniform(-6,0,(len(Z),1))); D[:,nS+1:]*=4; D[:,nf:nS]=0; Z=Z+M*D; q=r.random(len(Z))<.03; Z[q,nf+r.integers(nr,size=q.sum())]*=-1
        w=value(Z)[0].reshape(-1,m); j=(w-T_*r.gumbel(size=w.shape)).argmin(1); wj=w[a,j]; b=(wj<y)|((wj<1e3)&(wj-y<T_*r.exponential(size=64))); Zj=Z.reshape(-1,m,Z.shape[1])[a,j]
        if VETO:
            for i in np.flatnonzero(b):
                tested+=1; q=extend(Zj[i],top=9,N=2); b[i]=q.x is not None and q.x[-1]>-1e-7
        X[b]=Zj[b]; y[b]=wj[b]; gen+=1
        if gen%20==0 and T_<.05: o=np.argsort(y); X[o[-12:]]=X[o[:12]]; y[o[-12:]]=y[o[:12]]
    k=y.argmin(); z,b0,b5,g=value(X[k:k+1]); P,Q,up,dn,_=pose(X[k:k+1]); print('linear programmes %d, gens %d: least %.4f = own %.4f + W5 %.4f at speed ratio %.4f | pleat neighbours %s | flaps of 5, 3, 4'%(tested,gen,z[0],b0[0],b5[0],g[0],np.array([nrm(Q[:,1]),nrm(Q[:,2]),nrm(up),nrm(dn)]).T[0]),np.degrees(np.arctan2(P[0,[5,3,4],2],1)).round(1)); np.save('still_%s.npy'%A0[1],X[np.argsort(y)[:8]])
