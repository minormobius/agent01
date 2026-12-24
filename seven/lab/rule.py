# Tests the short face rules of OUTWARD.md from raw vectors, sharing no code with face.py: random faces, then L-BFGS descents. At an exact pole the longitude is free in [0, pi] and the worse end counts.
#   python3 rule.py <one|two|five> <seconds> <seed>
import sys,time,numpy as np; from scipy.optimize import minimize
NORM=1; mode,lim,sd=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); R=np.random.default_rng(500+sd); h=np.sqrt(3)/2; Pt=np.array([[0,0,0],[1,0,0],[.5,h,0]]); t0=time.time()
if mode=='one': F=lambda x,o:.947*x**1.5; S=(.5,.55,.6,.7,.8,.9,1.)
elif mode=='five': F=lambda x,o:.862*x*o-.29*x**1.5+.975*x**2-.921*x**3*o+.312*x**6; S=(.35,.4,.45,.5,.6,.8,1.)
else: F=lambda x,o:.575*x+.403*x**6; S=(.4,.45,.5,.6,.8,1.)
def val(V,s):
    if NORM: V=V/np.maximum(np.abs(V).max((1,2)),1e-300)[:,None,None]
    r=np.maximum(np.linalg.norm(V,axis=2),1e-200); tot=0
    for i in range(3):
        j,k=(i+1)%3,(i+2)%3; x=V[:,i]@(Pt[j]-Pt[i]); y=V[:,i]@(Pt[k]-Pt[i]); a,b=np.clip(x/r[:,i],-1,1),np.clip(y/r[:,i],-1,1); L=V[:,i,2]/r[:,i]*h; ph=np.arctan2(L,.5-a*b); T=np.arctan2(b-a/2,L); U=np.arctan2(a-b/2,L)
        K=lambda x,q:np.sign(x)*(m:=np.minimum(r[:,i],r[:,q]))**s*F(np.minimum(np.abs(x)/m,1),m/np.maximum(r[:,i],r[:,q])); G=r[:,i]**s*(ph-2*np.pi/7)-K(x,j)*T-K(y,k)*U
        for side in (0,1):                                                    # at a pole the longitude is free in [0, pi]; linear in it, so take the worse end
            c,o=(a,b) if side==0 else (b,a); w=(np.abs(c)>1-1e-7)&(np.hypot(L,.5-a*b)<1e-4)
            if w.any():
                sg=np.sign(c); kc,ko=(K(x,j),K(y,k)) if side==0 else (K(y,k),K(x,j)); G=np.where(w,np.minimum(*[r[:,i]**s*(f-2*np.pi/7)-kc*sg*(f-np.pi/2)-ko*sg*np.pi/2 for f in (0.,np.pi)]),G)
        tot=tot+G
    return tot/(r**s).sum(1)
def make(q):
    V=np.zeros((len(q),3,3)); 
    for i in range(3): V[:,i,0]=q[:,0]-q[:,2]*(Pt[i,1]-h/3); V[:,i,1]=q[:,1]+q[:,2]*(Pt[i,0]-.5)
    V[:,:,2]=np.abs(q[:,3:]); return V
def draw(n):
    q=np.column_stack([R.normal(size=(n,3))*10**R.uniform(-8,1,(n,3)),np.where(R.random((n,3))<.45,0,10**R.uniform(-11,4,(n,3)))]); i=R.integers(3,size=n); k=R.integers(3,size=n)==0; e=10**R.uniform(-9,0,(n,2))*R.normal(size=(n,2))
    q[k,0]=(q[:,2]*(Pt[i,1]-h/3)*(1+e[:,0]))[k]; q[k,1]=(-q[:,2]*(Pt[i,0]-.5)*(1+e[:,1]))[k]; return q
low={s:9 for s in S}; seeds={s:[] for s in S}; n=0
while time.time()-t0<lim*.45:
    q=draw(40000); V=make(q); n+=len(q)
    for s in S: v=val(V,s); o=np.argsort(v)[:15]; seeds[s].append(q[o]); low[s]=min(low[s],v[o[0]])
res={s:9 for s in S}; cnt=0; tk=lambda y:np.sinh(y)*1e-4; per=lim*.5/len(S)
for s in S:
    Q=np.vstack(seeds[s]+[draw(200)]); Q=Q[np.argsort(val(make(Q),s))]; t1=time.time(); E=np.eye(6)*1e-6; f=lambda y:val(make(tk(np.atleast_2d(y))),s)
    for q in np.vstack([Q[:200:5],Q[R.permutation(len(Q))]]):
        if time.time()-t1>per: break
        z=minimize(lambda y:f(y)[0],np.arcsinh(q/1e-4),jac=lambda y:(f(y+E)-f(y-E))/2e-6,method='L-BFGS-B',bounds=[(-40,40)]*6 if NORM else None,options=dict(maxiter=60)); cnt+=1; res[s]=min(res[s],z.fun)
print('%s: %d samples, %d descents; least (samples / descents):'%(mode,n,cnt),'  '.join('s=%g %.4f/%.4f'%(s,low[s],res[s]) for s in S))

# continuity at the pole: translation along side 0->1, approached from random directions
e=10**R.uniform(-14,-2,(200000,1)); q=np.zeros((200000,6)); q[:,0]=1; q[:,1:]=R.normal(size=(200000,5))*e; print('  near the exact pole, s=.5: least %.4f; at it %.4f'%(val(make(q),.5).min(),val(make(np.array([[1.,0,0,0,0,0]])),.5)[0]))
