"""Random descents for the corner inequality: resting rays, rays moving along themselves, huge spins, one ray straight up. python3 corner_attack.py <rule file> <seed> <seconds>"""
# least true value over spins at stars with one ray exactly up: rays 1 and 6 at height 1/2, four free heights, the fold at the pole from the angle sum. Direct minimisation over spins, random restarts.
import sys,numpy as np,time; sys.path.insert(0,'.'); import walk as w; w.TOP=.25; h=np.sqrt(3)/2; 
def T(a,b): return np.arcsin(np.clip((b-a/2)/h/np.sqrt(1-a*a),-1,1))
def phi(a,b): return np.arccos(np.clip((.5-a*b)/np.sqrt((1-a*a)*(1-b*b)),-1,1))
def geo(H,z,th,leg):
    m=(H+np.roll(H,-1,1))/(4*h); G=np.zeros(H.shape)
    for j in range(7):
        x=m[:,j]+z[:,j]; y=m[:,j-1]-z[:,j-1]; q=th[:,j]; sn=np.where(np.abs(np.sin(q))<1e-9,1e-9,np.sin(q)); No=(y+x*np.cos(q))/sn; Ni=(x+y*np.cos(q))/sn; leg=leg&(No>=-1e-12)&(Ni>=-1e-12); G[:,j]=np.sqrt(H[:,j]**2+x*x+No*No)
    return G,leg
def polestar(t):
    """t (n,4): rays 2..5; z (n,7) spins"""
    n=len(t); H=np.concatenate([np.full((n,1),1.),np.full((n,1),.5),t,np.full((n,1),.5)],1); leg=np.ones(n,bool); s=0
    for j in range(1,6): a,b=H[:,j],H[:,j+1]; leg&=.75-a*a-b*b+a*b>=0; s=s+phi(a,b)
    th=np.zeros((n,7)); th[:,0]=np.pi-s
    for j in range(1,7): th[:,j]=(np.pi/2 if j==6 else T(H[:,j],H[:,(j+1)%7]))+(np.pi/2 if j==1 else T(H[:,j],H[:,j-1]))
    leg&=(np.abs(th[:,0])<=np.pi); return H,th,leg
def full(X):
    """X (n,13): rays 0..5 heights, side choice in X[:,6], spins"""
    H=np.empty((len(X),7)); H[:,:6]=X[:,:6]; leg=(np.abs(H[:,:6])<1).all(1); H[:,:6]=np.clip(H[:,:6],-1+1e-12,1-1e-12); s=0
    for j in range(5): a,b=H[:,j],H[:,j+1]; leg&=.75-a*a-b*b+a*b>=0; s=s+phi(a,b)
    # ray 6 from the two unit-distance conditions: b5.b6 = b6.b0 = 1/2
    A,B=H[:,5],H[:,0]; Ca,Cb=np.sqrt(1-A*A),np.sqrt(1-B*B); d=2*np.pi-s; leg&=(d>0)&(d<2*np.pi); p=np.stack([Ca,0*Ca,A],1); q=np.stack([Cb*np.cos(d),Cb*np.sin(d),B],1); cc=(p*q).sum(1); W=np.cross(p,q); k=1/(2*(1+cc)); r2=1-2*k*k*(1+cc); leg&=r2>1e-12; e=k[:,None]*(p+q)+(np.where(X[:,6]>0,1,-1)*np.sqrt(np.maximum(r2,0))/(np.linalg.norm(W,axis=1)+1e-12))[:,None]*W; H[:,6]=np.clip(e[:,2],-1,1); f1=np.arctan2(e[:,1],e[:,0])%(2*np.pi); leg&=(f1<=d)&(f1<=np.pi)&(d-f1<=np.pi); th=np.zeros((len(X),7))
    for j in range(7): th[:,j]=T(H[:,j],H[:,(j+1)%7])+T(H[:,j],H[:,j-1])
    return H,th,leg
def cols(H,G,th,ix):
    """value columns: K = 1 + sum c_i B_i"""
    out=[]
    for i in ix: c=np.zeros(127); c[i]=1; P,Q=w.coef(H,np.maximum(G,1e-300),c); out.append(P+th*Q)
    return np.stack(out,-1)
def value(c,H,G,th):
    P,Q=w.coef(H,np.maximum(G,1e-300),c); K=P+th*Q; return c[126]*(np.sqrt(5)-7)+np.minimum(K,np.minimum(1,G)**.25*K).sum(1)
TAU=np.linspace(-1,1,33)
def closes(H): return np.abs(sum(phi(H[:,j],H[:,(j+1)%7]) for j in range(7))-2*np.pi)<2e-3
def resting(c,H,G,th,mask):
    """rays of height 0 at speed 0: only height/speed = tau matters in the limit. The worst tau for each, written as height tau*1e-9, speed 1e-9"""
    P,Q=w.coef(TAU*1e-9,np.full(33,1e-9),c); i,j=np.nonzero(mask)
    if len(i): K=P[None]+th[i,j][:,None]*Q[None]; k=K.argmin(1); H[i,j]=TAU[k]*1e-9; G[i,j]=1e-9
    return H,G
def attack(c,rng,secs,kind,keep=200):
    """walks downhill; kind 0: ray 0 exactly up, 1: any corner. Some neighbours may be exactly at rest (height 0, both spins fixed), some spins huge"""
    t0=time.time(); out=[]; nd=4 if kind==0 else 7; first=2 if kind==0 else 0; nf=4 if kind==0 else 6
    def ev(X,M,A):
        X=X.copy(); X[:,:nf][M]=0; H,th,leg=polestar(X[:,:4]) if kind==0 else full(X); m=(H+np.roll(H,-1,1))/(4*h); z=X[:,nd:].copy()
        for k in range(nf): j=k+first; r=M[:,k]; z[r,j]=-m[r,j]; z[r,j-1]=m[r,j-1]
        for j in range(7): q=A[:,j]; z[q,j]=-m[q,j]; z[q,j-1]=m[q,j-1]     # rays that move straight along themselves: r = 0, speed |height|
        G,leg=geo(H,z,th,leg); mk=np.zeros(G.shape,bool); mk[:,first:first+nf]=M; H,G=resting(c,H,G,th,mk); leg=leg&(closes(H) if kind else True); v=value(c,H,G,th); return np.where(leg,v,99.),H,G,th
    while time.time()-t0<secs:
        n=80000; X=np.concatenate([rng.uniform(-.95,.95,(n,nd))*rng.choice([.15,.5,1],(n,1)),rng.normal(size=(n,7))*rng.choice([.05,.2,1,1,30,1e3],(n,7))],1); M=rng.random((n,nf))<rng.choice([0,.3,.6],(n,1)); A=rng.random((n,7))<rng.choice([0,.15,.3],(n,1)); A&=~np.roll(A,1,1); mm=np.zeros((n,7),bool); mm[:,first:first+nf]=M; A&=~(mm|np.roll(mm,1,1)|np.roll(mm,-1,1))
        if kind: k=rng.random(n)<.4; X[k,0]=1-10.**rng.uniform(-5,-.5,k.sum()); X[k,1]=.5+rng.normal(size=k.sum())*np.sqrt(1-X[k,0]); M[k,:2]=False
        v=ev(X,M,A)[0]; o=np.argsort(v)[:900]; k=v[o]<90; o=o[k]; X,M,A,v=X[o],M[o],A[o],v[o]
        if not len(X): continue
        sz=np.full(len(X),.1)
        for i in range(400):
            Y=X+sz[:,None]*rng.normal(size=X.shape)*(rng.random(X.shape)<rng.choice([.2,.5,1]))*np.concatenate([np.ones((len(X),nd)),1+np.abs(X[:,nd:])],1)
            if kind and i%50==0: Y[:,6]=-X[:,6]
            u=ev(Y,M,A)[0]; b=u<v; X[b]=Y[b]; v[b]=u[b]; sz=np.clip(np.where(b,sz*1.4,sz*.93),1e-6,1)
            if time.time()-t0>secs*1.6: break
            if i==120: o=np.argsort(v)[:len(v)//2]; X,M,A,v,sz=X[o],M[o],A[o],v[o],sz[o]
        # the lowest of every pattern of resting neighbours
        key=M@(1<<np.arange(nf))+1000*(A@(1<<np.arange(7))); o=np.argsort(v); o=np.concatenate([o[:keep//4]]+[o[key[o]==q][:3] for q in np.unique(key)]); o=np.unique(o); out.append(ev(X[o],M[o],A[o]))
    return [np.concatenate(q) for q in zip(*out)]
if __name__=='__main__':
    c=np.zeros(127); c[126]=1
    for l in open(sys.argv[1]): i,v=l.split(); c[int(i)]=float(v)
    for kind in (0,1): v,H,G,th=attack(c,np.random.default_rng(int(sys.argv[2])),float(sys.argv[3]),kind); j=v.argmin(); print('%s kind %d least %.4f heights'%(sys.argv[1].split('/')[-1],kind,v[j]),H[j].round(3),'speeds',G[j].round(3),'folds',np.degrees(th[j]).round(0))
