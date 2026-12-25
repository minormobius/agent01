# How big would a box proof of the `line` rule be, powers up to 1/4? A star shape has 6 numbers; its seven neighbours' velocities then have one free number per face (a spin), and each neighbour sees two spins.
# So for a fixed star the least value is a closed chain of seven steps. This samples random stars, computes that least value on a grid of spins (an estimate, not a bound) and its slopes, and adds up first-order box counts.
#   python3 box_size.py <rule.npz> <seed> <seconds>
import sys,time,numpy as np; import walk as w; w.TOP=.25
h=np.sqrt(3)/2; c=np.load(sys.argv[1]); c=c['c'] if 'c' in c else c['line']; rng=np.random.default_rng(int(sys.argv[2])); R5=c[126]*(np.sqrt(5)-7)
def star(X,side):
    """X (n,6): t0, T0..T4 -> t, Tout, Tin (n,7), ok"""
    n=len(X); C=np.sqrt(1-X[:,0]**2); b=np.zeros((n,7,3)); b[:,0]=np.stack([C,0*C,X[:,0]],1); U=np.array([0,0,1.])
    def fr(b): t=b[:,2]; C=np.sqrt(np.maximum(1-t*t,1e-12))[:,None]; e=(U-t[:,None]*b)/C; k=np.cross(U,b)/C; return e,k
    for j in range(5): e,k=fr(b[:,j]); T=X[:,1+j,None]; b[:,j+1]=b[:,j]/2+h*(np.cos(T)*k+np.sin(T)*e)
    p,q=b[:,5],b[:,0]; cc=(p*q).sum(1); W=np.cross(p,q); kk=1/(2*(1+cc)); r2=1-2*kk*kk*(1+cc); ok=r2>1e-9; b[:,6]=kk[:,None]*(p+q)+(side*np.sqrt(np.maximum(r2,0))/(np.linalg.norm(W,axis=1)+1e-12))[:,None]*W
    To=np.empty((n,7)); Ti=np.empty((n,7)); ph=np.zeros(n)
    for j in range(7):
        i=(j+1)%7; e,k=fr(b[:,j]); d=(b[:,i]-b[:,j]/2)/h; To[:,j]=np.arctan2((d*e).sum(1),(d*k).sum(1)); e2,k2=fr(b[:,i]); f=(b[:,j]-b[:,i]/2)/h; Ti[:,i]=np.arctan2((f*e2).sum(1),-(f*k2).sum(1)); ok&=(np.cross(b[:,j],b[:,i])[:,2]>=0); a=b[:,j]; ph+=np.arctan2(a[:,0]*b[:,i,1]-a[:,1]*b[:,i,0],a[:,0]*b[:,i,0]+a[:,1]*b[:,i,1])
    return b[:,:,2],To,Ti,ok&(np.abs(ph-2*np.pi)<1e-6)
LG=np.linspace(0,1,36)**1.5
def indep(t,th):
    lo=np.log(np.maximum(np.abs(t),1e-6)); r=lo[...,None]+(np.maximum(4,-lo+4)[...,None])*LG; g=np.exp(r); P,Q=w.coef(np.repeat(t[...,None],36,-1),g,c); x=P+th[...,None]*Q; return np.minimum(x,np.minimum(1,g)**w.TOP*x).min(-1).sum(1)+R5
SP=np.sinh(np.linspace(-7,7,41))
def chain(t,To,Ti):
    """spins s_j on a grid. In the plane square to b_j (coordinates k,e): V.(dout) = U.dout + s_j, V.(din) = U.din - s_(j-1); din = -(cos Ti k - sin Ti e)"""
    n=len(t); K=len(SP); C=np.sqrt(1-t*t); M=None
    for j in range(7):
        o,i=To[:,j],Ti[:,j]; do=np.stack([np.cos(o),np.sin(o)],1); di=np.stack([-np.cos(i),np.sin(i)],1); Ao=C[:,j]*do[:,1]; Ai=C[:,j]*di[:,1]; det=do[:,0]*di[:,1]-do[:,1]*di[:,0]; det=np.where(np.abs(det)<1e-9,1e-9,det)
        x=(Ao[:,None]+SP)[:,None,:]; y=(Ai[:,None]-SP)[:,:,None]; q=(x*di[:,1,None,None]-y*do[:,1,None,None])/det[:,None,None]; p=(y*do[:,0,None,None]-x*di[:,0,None,None])/det[:,None,None]   # V = q k + p e; axes [s_(j-1), s_j]
        okk=(p*np.cos(o)[:,None,None]-q*np.sin(o)[:,None,None]>=-1e-9)&(p*np.cos(i)[:,None,None]+q*np.sin(i)[:,None,None]>=-1e-9); g=np.sqrt(p*p+q*q+(t[:,j]**2)[:,None,None]); P,Q=w.coef(np.broadcast_to(t[:,j,None,None],g.shape),np.maximum(g,1e-12),c); X=P+(o+i)[:,None,None]*Q; v=np.where(okk,np.minimum(X,np.minimum(1,g)**w.TOP*X),1e3); M=v if M is None else np.stack([(M[a][:,:,None]+v[a][None]).min(1) for a in range(n)])
    return np.array([np.diagonal(M[a]).min() for a in range(n)])+R5
if __name__=='__main__':
    t0=time.time(); lim=float(sys.argv[3]); V=[];D=[];T=[];tot=0
    f=lambda X,s:(lambda a:np.where(a[3],chain(*a[:3]),np.nan))(star(X,s))
    while time.time()-t0<lim:
        X=np.column_stack([rng.uniform(-1,1,60),rng.uniform(-np.pi/2,np.pi/2,(60,5))]); s=rng.choice([-1.,1.],60); a=star(X,s); tot+=60; X,s=X[a[3]],s[a[3]]
        if not len(X): continue
        v=f(X,s); G=[]
        for i in range(6): Y=X.copy(); d=1e-4*np.where(X[:,i]>0,-1,1); Y[:,i]+=d; G.append(np.abs(np.nan_to_num(f(Y,s)-v,nan=1e-3))/1e-4)
        V.append(v); D.append(np.stack(G,1)); T.append(np.abs(star(X,s)[0]).max(1))
    V=np.concatenate(V); D=np.concatenate(D); T=np.concatenate(T); cnt=(6*np.maximum(D,.3)/(2*np.maximum(V,.02)[:,None])).clip(1).prod(1)*4*np.pi**5/tot
    print('stars %d | least value %.2f, quantiles 1%% 10%% 50%%: %s | slopes median %s'%(len(V),V.min(),np.quantile(V,[.01,.1,.5]).round(2),np.median(D,0).round(1)))
    print('  boxes %.1e, of which the worst 1%% of stars %.1e; without them %.1e | tallest ray in the worst 1%%: median %.3f (all: %.3f)'%(cnt.sum(),np.sort(cnt)[-max(1,len(cnt)//100):].sum(),np.sort(cnt)[:-max(1,len(cnt)//100)].sum(),np.median(T[np.argsort(cnt)[-max(1,len(cnt)//100):]]),np.median(T)))
