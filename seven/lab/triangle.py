# One triangle: does the rule of corner.py split? With J linear in the fold, J = -theta A + B, and theta_j = (inclination in the triangle after ray j) + (in the one before), as in Codex's
# Paper 2, the sum over a corner is a sum over its seven triangles, and any H of the ray they share cancels. The longitudes phi add to 2 pi. So a rule at the corner follows from
#   -A(a,ga) T - A(b,gb) U + (B(a,ga) + B(b,gb))/2 + H(a side) - H(b side) + c (phi - 2 pi/7) >= mu > 0     for every single triangle,
# which has five numbers: heights a, b of its two rays over the plane across the velocity (the pole), p = (ray b).U_a, and the normal parts ea, eb >= 0 of the two far velocities.
# (ray a).U_b = q = a + b - p since no edge stretches. H may depend on the whole velocity of the shared far corner, seen from the ray and the pole.
# At a pole H must not depend on the direction of approach: such corners need a limit argument, not made here. Evidence, not a bound. Values are per sum of |coefficients| = 1.
#   python3 triangle.py <s> <minutes> <seed>        s = 19/12 is Paper 2's proved case, a check on the method
import glob, os
import sys,time,numpy as np; from scipy.optimize import linprog
from side import ROOT
from disk import disk
s=float(sys.argv[1]); mins=float(sys.argv[2]); rng=np.random.default_rng(int(sys.argv[3])); end=time.time()+60*mins; EV=(0,.5,1.,2.)
def valid(a,b): return (np.abs(a)<1)&(np.abs(b)<1)&(.75-a*a-b*b+a*b>0)
def low(a,b,p): q=a+b-p; return np.sqrt(4/3*np.maximum(a*a+p*p-a*p,0)),np.sqrt(4/3*np.maximum(b*b+q*q-b*q,0))
def edge(t,g):
    g=np.maximum(g,1e-12); m=np.minimum(1,g); z=m**s; rho=np.log(g); tau=np.clip(t/m,-1,1); at=np.abs(tau); sg=np.sign(tau)
    A=[z*sg*at**q/np.cosh(e*rho) for q in (.5,1.,19/12,2.,4.) for e in EV]; B=[z*np.tanh(e*rho)*at**q for q in (0,1.,2.,4.) for e in (.25,.5,1.,3.)]
    H=[w*k for k in (t,np.abs(t),t*t,t*np.abs(t),t**3,t**4) for w in (1.,z,z*np.tanh(rho),z/np.cosh(rho))]+[z,z*np.tanh(rho),z/np.cosh(rho),z/np.cosh(2*rho)]+[z*tau,z*at**2,z*sg*at**2,z*tau*np.tanh(rho)]
    return np.stack(np.broadcast_arrays(*A),-1),np.stack(np.broadcast_arrays(*B),-1),np.stack(np.broadcast_arrays(*H),-1)
def turnterms(b,V,t,g):
    """functions of the shared corner's velocity V as seen from the ray b and the pole: H may depend on all of it"""
    w=np.sqrt(np.maximum(1-t*t,1e-14)); x=(V[:,2]-t*(V*b).sum(1))/w; y=(np.cross(b,np.array([0,0,1.]))*V).sum(1)/w; gg=np.maximum(g,1e-12); X=x/gg; Y=y/gg; m=np.minimum(1,gg); z=m**s; rho=np.log(gg)
    out=[]
    for k in (np.ones_like(t),w,t,w*t,t*t):
        for f in (Y,X,X*Y,Y*np.abs(Y),X*X,Y*Y): out+=[f*k*z,f*k*z*np.tanh(rho),f*k]
    an=np.arctan2(y,x+1e-300); out+=[np.sin(an)*w*z,np.sin(an)*w*t*z,np.sin(an)*w*w*z,np.cos(an)*w*z,np.cos(an)*w*t*z]
    # Near a pole (w -> 0) the inclinations and the longitude swing with the direction of approach, and only the angle `an` between the two velocities, seen along the edge, can follow it.
    # n.U >= 0 and n.V >= 0 in both triangles keep |an| < pi, so `an` has no cut to cross. v = share of V across the edge: where it vanishes `an` means nothing.
    v=np.minimum(1,np.hypot(X,Y))
    for k in (np.ones_like(t),t,t*t,t**3,t**8,t**9,t**32,t**33):
        for f in (an*v,np.sin(an)*v,np.cos(an)*v,an*v*v): out+=[f*k*z,f*k*z*np.tanh(rho)]
    return np.stack(out,-1)
def feats(Q):
    a,b,p,ea,eb=Q.T; la,lb=low(a,b,p); ga=np.hypot(la,ea); gb=np.hypot(lb,eb); L=np.sqrt(np.maximum(.75-a*a-b*b+a*b,0)); phi=np.arctan2(L,.5-a*b); T=np.arctan2(b-a/2,L); U=np.arctan2(a-b/2,L); q=a+b-p; o=np.zeros_like(a); ra=np.sqrt(np.maximum(1-a*a,0)); rb=np.sqrt(np.maximum(1-b*b,0))
    va=np.stack([ra,o,a],1); vb=np.stack([rb*np.cos(phi),rb*np.sin(phi),b],1); nn=np.cross(va,vb)/(np.sqrt(3)/2); com=lambda d1,d2,e:((d1-d2/2)*4/3)[:,None]*va+((d2-d1/2)*4/3)[:,None]*vb+e[:,None]*nn
    Aa,Ba,Ha=edge(a,ga); Ab,Bb,Hb=edge(b,gb); Ha=np.hstack([Ha,turnterms(va,com(a,p,ea),a,ga)]); Hb=np.hstack([Hb,turnterms(vb,com(q,b,eb),b,gb)]); return np.hstack([-(Aa*T[:,None]+Ab*U[:,None]),(Ba+Bb)/2,Ha-Hb,(phi-2*np.pi/7)[:,None]])
def draw(n):
    a,b=rng.uniform(-1,1,(2,4*n)); k=valid(a,b); a,b=a[k][:n],b[k][:n]; n=len(a); mode=rng.integers(4,size=n); p=np.where(mode==0,a/2,np.where(mode==1,a+b/2,np.where(mode==2,rng.uniform(-1,1,n),rng.normal(size=n)*10**rng.uniform(-3,4,n))))
    e=lambda: np.where(rng.random(n)<.5,0,10**rng.uniform(-7,5,n)); return np.column_stack([a,b,p,e(),e()])
K0=1e-3
def put(y):
    """a point of five plain numbers as a triangle: heights pulled back inside where the arc closes up, the rest on a scale that resolves both tiny and huge"""
    q=np.column_stack([y[:,:2],np.sinh(y[:,2])*K0,np.abs(np.sinh(y[:,3:]))*K0]); e=q[:,0]**2+q[:,1]**2-q[:,0]*q[:,1]; q[:,:2]*=np.minimum(1,.86602/np.sqrt(np.maximum(e,1e-12)))[:,None]; q[:,:2]=np.clip(q[:,:2],-1+1e-9,1-1e-9); return q
def extreme(n):
    """triangles near the edges of what is possible: a ray near a pole, the pole nearly in the triangle's plane, speeds from 1e-10 to 1e8"""
    k=rng.integers(4,size=n); a,b=rng.uniform(-1,1,(2,n)); e=10**rng.uniform(-9,-1,n); sg=rng.choice([-1,1],n); g=rng.normal(size=n)*np.sqrt(e)
    a,b=np.where(k==0,sg*(1-e),a),np.where(k==0,sg*(1-e)/2+g,b); a,b=np.where(k==1,sg*(1-e)/2+g,a),np.where(k==1,sg*(1-e),b)
    f=np.where(k==2,np.sqrt(.75*(1-e)/np.maximum(a*a+b*b-a*b,1e-12)),1); a,b=a*f,b*f
    p=np.choose(rng.integers(5,size=n),[a/2,a+b/2,a+b,rng.normal(size=n)*10**rng.uniform(-8,8,n),a/2+rng.normal(size=n)*10**rng.uniform(-9,0,n)])
    z=lambda:np.where(rng.random(n)<.4,0,10**rng.uniform(-10,8,n)); Q=np.column_stack([a,b,p,z(),z()]); return Q[valid(a,b)]
def down(Q,c,steps=70):
    """steepest descent for each triangle at once, own step sizes, now and then a random push"""
    y=np.column_stack([Q[:,:2],np.arcsinh(Q[:,2:]/K0)]); hi=np.r_[1,1,26,26,26]; m=len(y); f=lambda y:feats(put(y))@c; v=f(y); sz=np.full(m,.03); E=np.eye(5)*1e-6
    for k in range(steps):
        if k%2==0: g=np.stack([(f(y+e)-f(y-e))/2e-6 for e in E],1); g*=np.r_[1,1,9,9,9]; g/=np.linalg.norm(g,axis=1)[:,None]+1e-12
        r=rng.normal(size=(m,5)) if k%6==5 else -g; w=y+(sz[:,None]*r)*np.r_[1,1,9,9,9]; w=np.clip(w,-hi,hi); w[:,3:]=np.abs(w[:,3:]); z=f(w); b=z<v; y[b]=w[b]; v[b]=z[b]; sz=np.clip(np.where(b,sz*1.6,sz*.5),1e-6,.5)
    return put(y),v
def worst(Q,c,k):
    v=np.concatenate([feats(q)@c for q in np.array_split(Q,max(1,len(Q)//40000))]); o=np.argsort(v)[:k]; return Q[o],v[o]
def real():
    """the triangles at the centres of the patches that broke earlier rules (sheets/hard_patches.npz, and combine/*.npz under $SEVEN_DATA or tmp/)"""
    nxt={f[(j+1)%3]:f[(j+2)%3] for f in np.array(disk(2)[1]).tolist() for j in range(3) if f[j]==0}; o=[1]; out=[]
    while len(o)<7: o.append(nxt[o[-1]])
    for fn in [os.path.join(os.path.dirname(os.path.abspath(__file__)),'sheets/hard_patches.npz')]+sorted(glob.glob(ROOT+'/combine/*.npz')):
        z=np.load(fn); X,U=z['X'][-900:],z['U'][-900:]; k=np.linalg.norm(U[:,0],axis=1); u=U[:,0]/k[:,None]; b=X[:,o]-X[:,:1]; V=U[:,o]/k[:,None,None]; b2=np.roll(b,-1,1); V2=np.roll(V,-1,1); n=np.cross(b,b2)/(np.sqrt(3)/2); d=lambda x,y:(x*y).sum(-1)
        out.append(np.stack([d(b,u[:,None]),d(b2,u[:,None]),d(b2,V),d(n,V),d(n,V2)],-1).reshape(-1,5))
    q=np.concatenate(out); q[:,3:]=np.maximum(q[:,3:],0); return q[valid(q[:,0],q[:,1])&(np.abs(q).max(1)<1e6)]
pool=np.vstack([real(),draw(200000)]); m0=len(pool)-200000; F=feats(pool); n=F.shape[1]; A=F[rng.permutation(m0)[:4000]]; A=np.vstack([A,F[m0:m0+3000],feats(extreme(6000))]); print('%d real triangles to start'%m0,flush=True); it=0; best=-9; bc=None; hard=pool[:0]
while time.time()<end:
    z=linprog(np.r_[np.zeros(2*n),-1],A_ub=np.hstack([-A,A,np.ones((len(A),1))]),b_ub=np.zeros(len(A)),A_eq=[np.r_[np.ones(2*n),0]],b_eq=[1],bounds=[(0,None)]*(2*n)+[(None,None)],method='highs'); c=z.x[:n]-z.x[n:2*n]; mu=z.x[-1]; it+=1
    if mu<1e-9: print('s %g: NO per-triangle rule in %d terms (%d rounds, %d triangles)'%(s,n,it,len(A)),flush=True); break
    v0=F@c; o=np.argsort(v0)[:600]; new,vn=worst(np.vstack([draw(120000),extreme(160000)]),c,900); Q,v=down(np.vstack([new[:500],pool[o[:300]],pool[rng.integers(m0,size=300)],hard[-300:]]),c); lo=min(v.min(),v0.min(),vn.min())
    if lo>best: best,bc=lo,c
    k=np.argsort(v)[:600]; hard=np.vstack([hard,Q[k]]); A=np.vstack([A,F[o],feats(new),feats(Q[k])])
    if len(A)>40000: A=A[np.argsort(A@c)[:25000]]
    if it%10==1: print('s %g round %d: ceiling %.5f, attacked to %.5f'%(s,it,mu,lo),flush=True)
    if lo>.9*mu: print('s %g CONVERGED round %d'%(s,it)); break
print('END s %g: %d terms, ceiling %.5f, best rule under attack %.5f'%(s,n,mu,best)); os.makedirs(ROOT+'/corner',exist_ok=True); np.savez(ROOT+'/corner/triangle_%g_%s.npz'%(s,sys.argv[3]),c=c,bc=c if bc is None else bc,hard=hard[-5000:])
