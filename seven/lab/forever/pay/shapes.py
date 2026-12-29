# python shapes.py <seed> <n> <out>, for scan.py: tiny boxes round legal corners; heights random, at multiples of 1/2 or 1/4, on the edge where a face stands upright (so that a fold can shut), or where the fold before is flat; one height solved so that the longitudes add to 2 pi
import sys,numpy as np; r=np.random.default_rng(int(sys.argv[1])); n=int(sys.argv[2]); out=[]; tot=0
def ph(a,b): J2=.75-a*a-b*b+a*b; return np.where(J2>=-1e-13,np.arctan2(np.sqrt(np.maximum(J2,0)),.5-a*b),np.nan)
while tot<n:
    N=200000; P=np.zeros((N,7)); e=r.uniform(0,1,(N,1)); mode=r.random((N,7))
    for j in range(7):
        prev=P[:,j-1] if j else np.zeros(N); b=prev/2+r.choice([-1,1],N)*np.sqrt(.75*np.maximum(0,1-prev**2)); u=r.uniform(-1,1,N); h=r.integers(-2,3,N)/2; q=r.integers(-4,5,N)/4; near=h+r.choice([-1,1],N)*np.exp(r.uniform(-9,-2,N)); m=mode[:,j]; w=e[:,0]
        fl=prev-P[:,j-2] if j>1 else h; fl=np.where(np.abs(fl)<=1,fl,h); b=b+np.where(r.random(N)<.15,r.choice([-1,1],N)*np.exp(r.uniform(-12,-3,N)),0); P[:,j]=np.where(m<w*.3,h,np.where(m<w*.55,b,np.where(m<w*.8,fl,np.where(m<w*.88,near,np.where(m<w*.91,q,u))))).clip(-1,1)
    i=np.arange(N); G=np.linspace(-1,1,81); s0=0; fix=[ph(P[:,j],P[:,(j+1)%7]) for j in range(5)]; base=sum(fix); ok=np.isfinite(base); P=P[ok]; base=base[ok]   # height 6 is solved for
    F=np.stack([base+ph(P[:,5],g)+ph(np.full(len(P),g),P[:,0]) for g in G],1)-2*np.pi; c=np.isfinite(F[:,1:])&np.isfinite(F[:,:-1])&(F[:,1:]*F[:,:-1]<=0); a,k=np.where(c); lo=G[k]; hi=G[k+1]; Q=P[a]; bb=base[a]; f=lambda g: bb+ph(Q[:,5],g)+ph(g,Q[:,0])-2*np.pi; fl=f(lo)
    for _ in range(50): m=(lo+hi)/2; fm=f(m); t=fm*fl>0; lo=np.where(t,m,lo); fl=np.where(t,fm,fl); hi=np.where(t,hi,m)
    Q[:,6]=(lo+hi)/2; Q=Q[np.abs(f(Q[:,6]))<1e-7]; pol=P[(np.abs(P[:,:6])==1).any(1)]; pol=pol[:len(pol)//3].copy(); pol[:,6]=r.choice([-1,-.5,0,.5,1],len(pol)); g=np.isfinite(ph(pol[:,5],pol[:,6])+ph(pol[:,6],pol[:,0])); Q=np.vstack([Q,pol[g]]); Q=np.take_along_axis(Q,(np.arange(7)+r.integers(0,7,len(Q))[:,None])%7,1); fl=r.random(len(Q))<.5; Q[fl]=Q[fl][:,::-1]; Q[r.random(len(Q))<.5]*=-1; out.append(Q); tot+=len(Q)
Q=np.vstack(out)[:n]; w=1e-6; open(sys.argv[3],'w').write('\n'.join(' '.join('%.17g %.17g'%(max(-1,x-w),min(1,x+w)) for x in p) for p in Q)+'\n'); print(len(Q),'shapes, with an upright ray',(np.abs(Q)==1).any(1).mean())
