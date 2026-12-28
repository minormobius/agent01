"""Least value of the growth inequality at a corner of a flat pleat, where the pair changes order.
Star (folded): p, w, e, w2, q and the pleat triangle F = (q,p). Line neighbours: v(i+2), v(i-1) at p and v(i-2), v(i+1) at q.
    python pc.py <seed> <0: free line speeds | 1: even>"""
import numpy as np,sys,os
c=np.zeros(127)
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../sheets/corner_box.rule')):
    a=l.split(); c[int(a[0])]=float(a[1])
S=.25; H=.75**.5; dot=lambda a,b:(a*b).sum(-1); nrm=lambda a:np.sqrt(np.maximum(dot(a,a),1e-300))
def K(t,th,g):
    g=np.maximum(g,1e-200); ro=np.log(g); m=np.minimum(1,g); ta=np.clip(t/m,-1,1); a=np.abs(ta); sg=np.sign(ta); ra=np.minimum(1,np.abs(t)*np.exp(-ro/2)); T=np.tanh
    Q=-sg*(c[0]*ra+c[1]*ra**(19/12)+c[2]*ra**2.5+c[3]*ra**4+c[4]*a+c[5]*a**3); P=1+c[6]*T(.5*ro)+c[10]*T(ro)+c[14]*T(3*ro)+(c[27]*a+c[28]*a*a)*T(.25*ro)+(c[29]*a+c[30]*a*a)*T(ro)+(c[31]*a+c[32]*a*a)*T(3*ro)
    s1=1/np.cosh(np.clip(ro,-600,600)); s2=1/np.cosh(np.clip(ro/4,-600,600)); Q=Q+sg/np.pi*((c[36]+c[37]*s1+c[38]*s2)*a+(c[39]+c[40]*s1+c[41]*s2)*a*a); return P+th*Q,m
def worst(t,th,g): k,m=K(t,th,g); return np.minimum(k,m**S*k)
P0=np.array([1.,0,0]); Q0=np.array([.5,-H,0]); NF=np.array([0,0,1.])   # q x p = +z
rot=lambda k,x,a:x*np.cos(a)[:,None]+np.cross(k,x)*np.sin(a)[:,None]+k*(dot(k,x)*(1-np.cos(a)))[:,None]
def solve3(A,b):
    x,y,z=A[:,0],A[:,1],A[:,2]; yz,zx,xy=np.cross(y,z),np.cross(z,x),np.cross(x,y); d=dot(x,yz)[:,None]; return (b[:,:1]*yz+b[:,1:2]*zx+b[:,2:]*xy)/np.where(np.abs(d)<1e-9,np.nan,d)
def state(X):   # X: a1,a2 (turns of w about p, w2 about q), sign, D (3), psi, log heights of the 4 line neighbours, lam1, lam2
    n=len(X); p=np.repeat(P0[None],n,0); q=np.repeat(Q0[None],n,0); w=rot(p,q,X[:,0]); w2=rot(q,p,X[:,1]); s=w+w2; cc=dot(w,w2); k=.5/(1+cc+1e-12); mid=k[:,None]*s; r=1-dot(mid,mid); ok=(cc<1-1e-9)&(r>=0)&(cc>-.5+1e-9)
    nn=np.cross(w,w2); e=mid+(np.sign(X[:,2])*np.sqrt(np.maximum(r,0))/nrm(nn))[:,None]*nn
    R=np.stack([p,w,e,w2,q],1); Rn=np.roll(R,-1,1); N=np.cross(R,Rn)/H; D=X[:,3:6]/nrm(X[:,3:6])[:,None]; t=dot(R,D[:,None]); h=dot(N,D[:,None]); ok&=(h>=-1e-12).all(1)
    lon=np.arctan2(h*H,.5-t*np.roll(t,-1,1)).sum(1); ok&=np.abs(lon-2*np.pi)<1e-6
    Tq=lambda a,b:np.arcsin(np.clip((b-a/2)/H/np.sqrt(np.maximum(1-a*a,1e-300)),-1,1)); th=Tq(t,np.roll(t,-1,1))+Tq(t,np.roll(t,1,1))
    z=np.exp(np.clip(X[:,7:11],-60,60)); flat=D*[1,1,0]; tw=lambda x:np.cross(NF,x)*X[:,6:7]; up,um,uq,uk=[flat+tw(x)+z[:,i:i+1]*NF for i,x in enumerate((p,p,q,q))]   # v(i+2), v(i-1), v(i-2), v(i+1)
    lam=np.exp(np.clip(X[:,11:13],-60,60)); fl=lambda x,y,Uy,Nf,l:solve3(np.stack([x,x-y,Nf],1),np.stack([dot(x,D),dot(x-y,Uy),l],1)); Uw=fl(w,p,up,N[:,0],lam[:,0]); Uv=fl(w2,q,uq,N[:,3],lam[:,1]); Ue=solve3(np.stack([e,e-w,e-w2],1),np.stack([dot(e,D),dot(e-w,Uw),dot(e-w2,Uv)],1))
    for U,f in ((up,0),(Uw,1),(Ue,1),(Ue,2),(Uv,2),(uq,3)): ok&=dot(U,N[:,f])>=-1e-9*(1+nrm(U))
    g=np.stack([nrm(U) for U in (Uw,Ue,Uv)],1); gl=np.stack([nrm(U) for U in (up,um,uq,uk)],1); return ok,t,th,g,gl,R,D
def value(X,mode=0):
    ok,t,th,g,gl,_,_=state(X); O=sum(worst(t[:,j+1],th[:,j+1],g[:,j]) for j in range(3)); L=(np.minimum(1,gl)**S).sum(1); v=5**.5-7+O+(L if mode==0 else 4 if mode==1 else 0); return np.where(ok&np.isfinite(v),v,1e3),O,L
def draw(r,n,same): 
    X=np.empty((n,13)); X[:,:2]=r.uniform(0,2*np.pi,(n,2)); X[:,2]=r.choice([-1,1],n); X[:,3:6]=r.normal(size=(n,3)); X[:,5]=np.abs(X[:,5])*np.exp(r.uniform(-4,1,n)); X[:,6]=r.normal(size=n)*np.exp(r.uniform(-4,1,n)); X[:,7:11]=r.uniform(-4,3,(n,4)); X[:,11:]=r.uniform(-7,2,(n,2)); return X
def hunt(r,secs,mode,fix):
    import time; t0=time.time(); X=fix(draw(r,400000,0)); v=value(X,mode)[0]; legal=(v<1e3).sum(); i=np.argsort(v)[:300]; X,v=X[i],v[i]; s=.3
    while time.time()-t0<secs:
        Z=np.repeat(X,40,0); M=r.random(Z.shape)<.35; Z=Z+M*r.normal(size=Z.shape)*s*np.exp(r.uniform(-5,0,(len(Z),1))); Z[:,2]=np.repeat(X[:,2],40); Z=fix(Z); y=value(Z,mode)[0].reshape(-1,40); j=y.argmin(1); y=y[np.arange(len(X)),j]; b=y<v; X[b]=Z.reshape(-1,40,13)[np.arange(len(X)),j][b]; v[b]=y[b]
        s=max(.02,s*.995)
    return legal,X[np.argsort(v)],np.sort(v)
if __name__=='__main__':
    r=np.random.default_rng(int(sys.argv[1])); mode=int(sys.argv[2]); np.set_printoptions(precision=3,suppress=True,linewidth=200)
    def even(X):   # a pleat that rises evenly: all four line neighbours with the corner's own height, no spin
        X=X.copy(); D=X[:,3:6]/nrm(X[:,3:6])[:,None]; X[:,7:11]=np.log(np.maximum(D[:,2:3],1e-30)); X[:,6]=0; return X
    fix=even if mode==1 else (lambda X:X)
    l,X,v=hunt(r,55,mode,fix); ok,t,th,g,gl,R,D=state(X[:4]); print('mode',mode,'legal at start',l,'least',v[:6],'| quantiles of the 300',np.quantile(v,[.1,.5,.9]))
    for k in range(3): print('  value %.4f outward %.3f line %.3f | D %s heights %s folds %s | outward speeds %s line speeds %s'%(v[k],*[a[k] for a in value(X[:4],mode)[1:]],D[k],t[k],np.degrees(th[k]).round(),g[k],gl[k]))
