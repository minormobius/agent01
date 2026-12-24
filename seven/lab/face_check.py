# Checks a rule found by face.py: that its terms cancel on real corners, and a separate attack from other samples with L-BFGS.
#   python3 face_check.py <s> <rule.npz> <seconds> <seed> <flat|small|mid|big>
# (1) on real corners: do the seven faces' G at the shared corner add up to  c0*(sum phi - 2pi) + sum_j J_j, with J_j built from the edge alone, and J_j(o,j) = -J(j,o)?   (2) separate attack: SLSQP/L-BFGS from own samples built from raw vectors
import sys,time,os,numpy as np; S,fn,lim,sd,size=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; sys.argv=['x',S,'1',str(sd),size]; t0=time.time()
from face import *; from disk import disk; from scipy.optimize import minimize
c=np.load(fn)['bc']; na=len(edge(np.zeros(1),np.ones(1))[0]); nb=len(edge(np.zeros(1),np.ones(1))[1]); cA=c[1:1+na]; cB=c[1+na:1+na+nb]; cH=c[1+na+nb:]
z=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sheets/hard_patches.npz')); nxt={}
for f in np.array(disk(2)[1]).tolist():
    for j in range(3):
        if f[j]==0: nxt[f[(j+1)%3]]=f[(j+2)%3]
o=[1]
while len(o)<7: o.append(nxt[o[-1]])
X=z['X'][:,o]-z['X'][:,:1]; U0=z['U'][:,0]; r0=np.linalg.norm(U0,axis=1); u=U0/r0[:,None]; V=z['U'][:,o]/r0[:,None,None]; g=np.linalg.norm(V,axis=2); N=np.cross(X,np.roll(X,-1,1))/h; Np=np.roll(N,1,1)
th=np.arctan2((np.cross(Np,N)*X).sum(2),(Np*N).sum(2)); t=(X*u[:,None]).sum(2); ed=lambda t,g:edge(t.ravel(),g.ravel()); comb=lambda M,k:sum(m*q for m,q in zip(M,k)).reshape(t.shape)
A,B=ed(t,g); J=-th*comb(A,cA)+comb(B,cB)
# from the other end: velocity there V, |V|=g; ray reversed; our speed over theirs 1/g; same fold; J has degree s
A2,B2=ed(-t/g,1/g); J2=g**s*(-th*comb(A2,cA)+comb(B2,cB)); print('edge from both ends: worst |J(o,j)+J(j,o)| %.1e of size %.1e'%(np.abs(J+J2).max(),np.abs(J).max()))
tot=0
for j in range(7):
    k=(j+1)%7; a,b=t[:,j],t[:,k]; L=np.maximum((N[:,j]*u).sum(1),0)*h; phi=np.arctan2(L,.5-a*b); T=np.arctan2(b-a/2,L); O=np.arctan2(a-b/2,L); Aa,Ba=edge(a,g[:,j]); Ab,Bb=edge(b,g[:,k]); Ha=ray(a,V[:,j],u,X[:,j],g[:,j]); Hb=ray(b,V[:,k],u,X[:,k],g[:,k])
    tot=tot+c[0]*(phi-2*np.pi/7)+sum(q*-(p*T+w*O) for q,p,w in zip(cA,Aa,Ab))+sum(q*(p+w)/2 for q,p,w in zip(cB,Ba,Bb))+sum(q*(p-w) for q,p,w in zip(cH,Ha,Hb))
print('seven faces against edges alone, %d real corners: median gap %.1e, 99%% %.1e, worst %.1e; mean size %.2e; c0 %.3g'%(len(t),*np.quantile(np.abs(tot-J.sum(1)),[.5,.99,1]),np.abs(J.sum(1)).mean(),c[0]))
# (2)
R=np.random.default_rng(77+sd); 
def mine(n):
    V=R.normal(size=(n,3))*10**R.uniform(-9,0,(n,3)); e=np.where(R.random((n,3))<.45,0,10**R.uniform(-12,6,(n,3))); k=R.integers(3,size=n); q=np.column_stack([V,e])
    i=R.integers(3,size=n); D=PT[i]-CEN; ex=10**R.uniform(-11,0,(n,1)); fix=np.column_stack([q[:,2]*D[:,1],-q[:,2]*D[:,0]]); q[k==0,:2]=(fix*(1+ex*R.normal(size=(n,2))))[k==0]      # nearly turning about a corner
    ang=R.integers(12,size=n)*np.pi/6+R.normal(size=n)*ex[:,0]; q[k==1,:2]=np.column_stack([np.cos(ang),np.sin(ang)])[k==1]; q[k==1,2]=(R.normal(size=n)*10**R.uniform(-11,1,n))[k==1]; return np.arcsinh(q/K0)
least=9; seeds=[]; tot=0
while time.time()-t0<lim*.5:
    y=mine(60000); v=feats(y)@c; tot+=len(y); assert np.isfinite(v).all(); k=np.argsort(v)[:40]; seeds.append(y[k]); least=min(least,v.min())
seeds=np.vstack(seeds+[mine(500)]); v=feats(seeds)@c; E=np.eye(6)*1e-6; f=lambda y:feats(np.atleast_2d(y))@c; low=9; n=0; arg=None
for k in np.r_[np.argsort(v)[:300:3],R.permutation(len(seeds))]:
    if time.time()-t0>lim: break
    q=minimize(lambda y:f(y)[0],seeds[k],jac=lambda y:(f(y+E)-f(y-E))/2e-6,method='L-BFGS-B',bounds=[(-34,34)]*3+[(0,34)]*3,options=dict(maxiter=80)); n+=1
    if q.fun<low: low,arg=q.fun,q.x
Vv,rr=vel(arg[None]); print('ATTACK s %s %s: %d samples least %.5f; %d descents least %.5f at speeds %s'%(S,size,tot,least,n,low,rr[0].round(6).tolist()))
