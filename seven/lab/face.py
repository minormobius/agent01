# One triangle, all three corners. Codex's Paper 7 weighs the corners of a face together, so a surplus at one can pay for a deficit at another. This looks for the best rule of that kind.
#   G_i = r_i^s [ c (phi_i - 2 pi/7) + (inclination terms) + (terms of the two rays) ]   at corner i of a face, r_i = |U_i|
# sums over a corner's seven faces to something of mean <= 0: the longitudes add to at most 2 pi (c >= 0), -theta A + B changes sign from end to end of an edge, and H(ray) - H(ray) cancels at the corner.
# The mean of G_i over the marked face is also the mean of (sum over the face's corners), so  sum_i G_i >= mu sum_i r_i^s, mu > 0, on every face, would exclude local dimension s (Papers 5-7).
# A face: velocity (tx, ty, w) of a rigid triangle in its plane and normal parts e_0, e_1, e_2 >= 0, up to scale: 5 numbers.
# Cutting planes against gradient descents and extreme cases. Evidence, not a bound. mu is per sum of |coefficients| = 1, so compare it only within one basis.
#   python3 face.py <s> <minutes> <seed> [flat|small|mid|big]
import sys,time,os,numpy as np
from scipy.optimize import linprog, minimize
from side import ROOT
s=float(sys.argv[1]); mins=float(sys.argv[2]); seed=int(sys.argv[3]); size=(sys.argv[4:]+['mid'])[0]; rng=np.random.default_rng(seed); end=time.time()+60*mins
h=np.sqrt(3)/2; PT=np.array([[0,0],[1,0],[.5,h]]); CEN=PT.mean(0); K0=1e-3
def vel(y):
    """numbers -> velocities (n,3 corners,3) scaled so that the fastest corner has speed 1, and the speeds"""
    q=np.sinh(y)*K0; D=PT-CEN; V=np.empty((len(y),3,3)); V[:,:,0]=q[:,:1]-q[:,2:3]*D[:,1]; V[:,:,1]=q[:,1:2]+q[:,2:3]*D[:,0]; V[:,:,2]=np.abs(q[:,3:]); m=np.linalg.norm(V,axis=2).max(1); V/=np.maximum(m,1e-300)[:,None,None]; return V,np.maximum(np.linalg.norm(V,axis=2),1e-14)
QS={'flat':(s,),'small':(s,),'mid':(s,1,2.5),'big':(s,s/2,1,2,4)}[size]; ES={'flat':(0,),'small':(0,),'mid':(0,1.),'big':(0,.5,1.5)}[size]
def edge(t,g):
    """t = height of the ray over the plane across U, g = speed of the far corner, both per |U|. A odd in t and even under swapping ends, B even and odd, both of degree s"""
    if size=='flat': return [np.sign(t)*np.abs(t)**s],[]                 # projections only: then min over |U_i| leaves a function of one ratio per corner, and two numbers per face
    m=np.minimum(1,g); z=m**s; rho=np.log(g); tau=np.clip(t/m,-1,1); at=np.abs(tau); sg=np.sign(tau); A=[z*sg*at**q/np.cosh(e*rho) for q in QS for e in ES]; B=[z*np.tanh(e*rho)*at**q for q in (0,)+QS for e in ({'small':(1.,),'mid':(.5,2.),'big':(.25,1.,3.)}[size])]; return A,B
def ray(t,V,U,e,g):
    """H: any function of t and of the far velocity seen from the ray and U"""
    if size=='flat': at=np.abs(t); sg=np.sign(t); return [k*at**q for q in (s,2*s,1,2,3,5,9,20,60) for k in (1,sg)]
    w=np.sqrt(np.maximum(1-t*t,1e-14)); d=lambda a,b:(a*b).sum(1); X=(d(V,U)-t*t)/w/g; Y=d(np.cross(e,U),V)/w/g; m=np.minimum(1,g); z=m**s; T=np.tanh(np.log(g)); at=np.abs(t); sg=np.sign(t); v=np.minimum(1,np.hypot(X,Y)); an=np.arctan2(Y,X+1e-300)
    P=[sg*at**q for q in QS]+[at**q for q in QS]; out=[p for p in P]+[p*z for p in P]
    if size!='small': out+=[p*z*T for p in P]+[z,z*T,z*z]
    K=[1+0*t,t,at**s,sg*at**s]+([] if size=='small' else [t*t,at**8,sg*at**8]+([at**32,sg*at**32,t**3] if size=='big' else []))
    F=[an*v,np.sin(an)*v]+([] if size=='small' else [np.cos(an)*v]+([an*v*v,Y*np.abs(Y),X*np.abs(X),X*Y] if size=='big' else []))
    out+=[f*k*z for f in F for k in K]
    if size!='small': out+=[f*k*z*T for f in F for k in K]
    return out
def feats(y):
    V,r=vel(y); tot=0; W=(r**s).sum(1)
    for i in range(3):
        j,k=(i+1)%3,(i+2)%3; ri=r[:,i]; U=V[:,i]/ri[:,None]; ea=np.r_[PT[j]-PT[i],0.]; eb=np.r_[PT[k]-PT[i],0.]; a=np.clip(U@ea,-1,1); b=np.clip(U@eb,-1,1); L=U[:,2]*h; ga=np.maximum(r[:,j]/ri,1e-14); gb=np.maximum(r[:,k]/ri,1e-14)
        phi=np.arctan2(L,.5-a*b); T=np.arctan2(b-a/2,L); O=np.arctan2(a-b/2,L); Aa,Ba=edge(a,ga); Ab,Bb=edge(b,gb); Ha=ray(a,V[:,j]/ri[:,None],U,ea[None],ga); Hb=ray(b,V[:,k]/ri[:,None],U,eb[None],gb)
        M=np.stack([phi-2*np.pi/7]+[-(p*T+q*O) for p,q in zip(Aa,Ab)]+[(p+q)/2 for p,q in zip(Ba,Bb)]+[p-q for p,q in zip(Ha,Hb)],1); tot=tot+(ri**s/W)[:,None]*M
    return tot
def draw(n):
    k=rng.integers(5,size=n); S=lambda a,b,m=1:10**rng.uniform(a,b,(n,m)); C=np.where((k==0)[:,None],PT[rng.integers(3,size=n)],np.where((k==1)[:,None],PT[rng.integers(3,size=n)]*(u:=rng.random((n,1)))+PT[rng.integers(3,size=n)]*(1-u),CEN+rng.normal(size=(n,2))*S(-1,2)))
    C=C+rng.normal(size=(n,2))*S(-10,-1); w=rng.choice([-1.,1.],n); D=CEN-C; t=np.column_stack([-w*D[:,1],w*D[:,0]]); q=np.column_stack([t,w]); tr=k==4; an=np.where(rng.random(n)<.5,rng.integers(12,size=n)*np.pi/6+rng.normal(size=n)*S(-9,-1)[:,0],rng.uniform(0,2*np.pi,n))
    q[tr,:2]=np.column_stack([np.cos(an),np.sin(an)])[tr]; q[tr,2]=(rng.normal(size=n)*S(-9,0)[:,0])[tr]; e=np.where(rng.random((n,3))<.4,0,S(-10,3,3)); one=rng.random(n)<.25; e[one]=e[one,:1]; return np.arcsinh(np.column_stack([q,e])/K0)
BOX=np.r_[32,32,32,32,32,32]
def down(y,c,steps=60):
    f=lambda y:feats(y)@c; y=np.clip(y,-BOX,BOX); v=f(y); sz=np.full(len(y),.2); E=np.eye(6)*1e-6; m=len(y)
    for k in range(steps):
        if k%2==0: g=np.stack([(f(y+e)-f(y-e))/2e-6 for e in E],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-12
        w=y+sz[:,None]*(rng.normal(size=(m,6)) if k%5==4 else -g); w[:,3:]=np.abs(w[:,3:]); w=np.clip(w,-BOX,BOX); z=f(w); b=z<v; y[b]=w[b]; v[b]=z[b]; sz=np.clip(np.where(b,sz*1.6,sz*.5),1e-6,3)
    return y,v
def solve(A):
    n=A.shape[1]; z=linprog(np.r_[np.zeros(2*n),-1],A_ub=np.hstack([-A,A,np.ones((len(A),1))]),b_ub=np.zeros(len(A)),A_eq=[np.r_[np.ones(2*n),0]],b_eq=[1],bounds=[(0,None)]*n+[(0,0)]+[(0,None)]*(n-1)+[(None,None)],method='highs'); return z.x[:n]-z.x[n:2*n],z.x[-1]
if __name__=='__main__':
    A=feats(draw(3000)); n=A.shape[1]; it=0; best=-9; bc=None; hard=np.zeros((0,6)); print('s %g: %d terms'%(s,n),flush=True)
    while time.time()<end:
        c,mu=solve(A); it+=1
        if mu<1e-7: print('s %g: NO rule in %d terms (%d rounds, %d faces)'%(s,n,it,len(A))); break
        Q=np.concatenate([draw(20000) for _ in range(6)]); v=np.concatenate([feats(q)@c for q in np.array_split(Q,12)]); o=np.argsort(v)[:500]; Q1,v1=down(np.vstack([Q[o[::2]],draw(200),hard[-250:]]),c); lo=min(v1.min(),v.min())
        if lo>best: best,bc=lo,c
        k=np.argsort(v1)[:350]; hard=np.vstack([hard,Q1[k]]); A=np.vstack([A,feats(Q[o[:250]]),feats(Q1[k])])
        if len(A)>12000: A=A[np.argsort(A@c)[:9000]]
        if it%5==1: print('s %g round %d: ceiling %.5f, attacked to %.5f'%(s,it,mu,lo),flush=True)
        if lo>.9*mu: print('s %g CONVERGED round %d'%(s,it)); break
    print('END s %g %s: %d terms, ceiling %.5f, best rule under attack %.5f'%(s,size,n,mu,best)); os.makedirs(ROOT+'/face',exist_ok=True); np.savez(ROOT+'/face/face_%g_%s_%d.npz'%(s,size,seed),c=c,bc=c if bc is None else bc,hard=hard[-5000:])
