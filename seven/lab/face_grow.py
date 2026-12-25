# One triangle with the growth of the graph, and no power: is there a rule for every power in [0, S] and every cap that needs only a face (5 numbers)?
# Corner speeds r1 >= r2 >= r3 (r1 = 1), weights w1 = 1 >= w2 >= w3 with w2 >= r2^S and w3 >= (r3/r2)^S w2. An edge carries the smaller weight, so the value is linear in (w1,w2,w3):
#   sum_i w_i (phi_i - 2 pi/7)   -  sum over edges min(w_i,w_j) F(x,rho) (difference of the two ends' half folds, signed by the projection)
#     + c ( sqrt5/7 sum_i w_i - 1/2 sum over edges |w_i - w_j| )   >=   mu sum_i w_i,     c >= 0.
# phi longitude of the face at a corner (seven of them make 2 pi); T half fold (the two halves at an edge add to the fold); each edge lies in two faces, hence 1/2. Checked at the four extreme points of w.
#   python3 face_grow.py <S> <seconds> <seed> [nogrow]
import sys,time,numpy as np
from scipy.optimize import linprog
h=np.sqrt(3)/2; X=np.array([[0,0,0],[1,0,0],[.5,h,0]]); PAIR=[(0,1),(1,2),(2,0)]
def longs(W):
    """W (n,3,3) velocities at the corners -> phi (n,3), T (n,3 corners,2 edges: to the next corner, to the one before), t the same shape, speeds"""
    r=np.linalg.norm(W,axis=2); U=W/r[...,None]; ph=[];T=[];t=[]
    for i in range(3):
        e=X[(i+1)%3]-X[i]; f=X[(i+2)%3]-X[i]; x=U[:,i]@e; y=U[:,i]@f; L=np.maximum(U[:,i,2],0)*h; ph.append(np.arctan2(L,.5-x*y)); T.append(np.stack([np.arctan2(y-x/2,L),np.arctan2(x-y/2,L)],1)); t.append(np.stack([x,y],1)*r[:,i,None])
    return np.stack(ph,1),np.stack(T,1),np.stack(t,1),r
PX=(.5,1,1.5,2,3,5,9); NQ=4; NF=4*(7*5+3*4)+4*(4*3+4*4)
def shapes(x,rho):
    a=np.abs(rho); ev=(np.ones_like(a),1/np.cosh(a/8),1/np.cosh(a/3),1/np.cosh(a),np.exp(-3*a)); return np.stack([x**p*q for p in PX for q in ev],-1)
def edge(s1,m,rho,psi):
    """what a face takes across an edge i -> j, as columns times the smaller weight, and columns times w_i - w_j (these pass between the two faces around one corner). The face on the other side sees (t, rho) -> -(t, rho) and the same psi (difference of
    the two ends' half folds), so any P(t,rho,psi) odd in (t,rho) cancels between the two. By mirror symmetry P may be taken odd in psi."""
    x=np.clip(np.abs(s1)/m,0,1); a=np.abs(rho); q=np.stack([psi,psi**3/9,np.tanh(4*psi),np.sin(psi)],-1); A=np.sign(s1)[:,None]*shapes(x,rho); B=np.stack([np.tanh(c*rho)*x**p for c in (.1,.4,2) for p in (0,1,2,6)],-1)
    C=np.stack([e*x**p for e in (np.ones_like(a),1/np.cosh(a/3),1/np.cosh(a)) for p in (0,1,2,6)]+[np.sign(s1)*np.tanh(20*rho)*e*x**p for e in (np.ones_like(a),1/np.cosh(a/8),1/np.cosh(a/3),1/np.cosh(a)) for p in (.5,1,2,6)],-1); f=lambda M:(M[:,:,None]*q[:,None,:]).reshape(len(M),-1); return np.hstack([f(A),f(B)]),f(C)
def rows(V):
    """(n,4,K+2): columns for F, then growth, then the fixed part, per unit of sum w; at the four extreme weights"""
    ph,T,t,r=longs(V); n=len(V); o=np.argsort(-r,1,kind='stable'); rs=np.take_along_axis(r,o,1); r2=(rs[:,1]/rs[:,0])**S; r3=(rs[:,2]/rs[:,1])**S; one=np.ones(n)
    Ws=[np.stack([one,a,a*b],1) for a in (one,r2) for b in (one,r3)]; E=[]
    for i,j in PAIR:                                                     # edge i -> j: at i it is the edge to the next corner, at j the edge to the one before
        m=np.minimum(r[:,i],r[:,j]); s1=np.where(r[:,i]<r[:,j],t[:,i,0],-t[:,j,1]); E.append(edge(s1,m,np.log(r[:,i]/r[:,j]),T[:,i,0]-T[:,j,1]))
    out=[]
    for wo in Ws:
        w=np.empty((n,3)); np.put_along_axis(w,o,wo,1); tot=w.sum(1); f=np.hstack([sum(np.minimum(w[:,i],w[:,j])[:,None]*E[k][0] for k,(i,j) in enumerate(PAIR)),sum((w[:,i]-w[:,j])[:,None]*E[k][1] for k,(i,j) in enumerate(PAIR))]); g=np.sqrt(5)/7*tot-.5*sum(np.abs(w[:,i]-w[:,j]) for i,j in PAIR); out.append(np.column_stack([f,g,(w*(ph-2*np.pi/7)).sum(1)])/tot[:,None])
    return np.stack(out,1)
def vel(P): v=np.empty((len(P),3,3)); c=X.mean(0); om=P[:,3:]; [v.__setitem__((slice(None),i),P[:,:3]+np.cross(om,X[i]-c)) for i in range(3)]; return v
def good(V): return V[:,:,2].min(1)>=0
def draw(rng,n):
    """random rigid motions with n.U >= 0, many with one or two corners nearly still"""
    W=rng.normal(size=(4*n,6)); W[:,[0,1,5]]*=rng.choice([.03,.3,1,3,30],(4*n,1)); V=vel(W); V[:,:,2]=np.abs(V[:,:,2]); k=rng.integers(0,4,4*n); c=X.mean(0); P=W
    # rebuild from three heights and an in-plane motion about a chosen point, so that a corner can be slow in every direction
    z=np.abs(rng.normal(size=(4*n,3)))*10**(-rng.exponential(2.,(4*n,3))*(rng.random((4*n,3))<.6)); p=X[rng.integers(0,3,4*n)]*(rng.random((4*n,1))<.7)+rng.normal(size=(4*n,3))*np.array([1,1,0])*10**(-rng.exponential(1.5,(4*n,1))); wz=rng.normal(size=4*n)*10**(rng.normal(size=4*n)*1.5); dr=rng.normal(size=(4*n,2))*(10**(-rng.exponential(2.5,(4*n,1))))*(rng.random((4*n,1))<.7)
    Q=np.empty((4*n,3,3))
    for i in range(3): Q[:,i,0]=-wz*(X[i,1]-p[:,1])+dr[:,0]; Q[:,i,1]=wz*(X[i,0]-p[:,0])+dr[:,1]; Q[:,i,2]=z[:,i]
    r=np.linalg.norm(Q,axis=2); Q=Q[r.min(1)>1e-13*r.max(1)]; return (Q/np.linalg.norm(Q,axis=2).max(1)[:,None,None])[:n]
def mutate(rng,V,sz):
    """perturb heights in log scale and the in-plane rigid motion around its slowest corner"""
    n=len(V); Q=V.copy(); Q[:,:,2]*=np.exp(sz[:,None]*3*rng.normal(size=(n,3))*(rng.random((n,3))<.6)); j=rng.integers(0,3,n); I=np.arange(n); wz=((V[:,1]-V[:,0])*np.array([0,1,0])).sum(1)*np.exp(sz*2*rng.normal(size=n)*(rng.random(n)<.5)); a=V[I,j,:2]; m=np.linalg.norm(V[I,j],axis=1); a=a*np.exp(sz*2*rng.normal(size=n))[:,None]+sz[:,None]*m[:,None]*rng.normal(size=(n,2))
    for i in range(3): d=X[i]-X[j]; Q[:,i,0]=a[:,0]-wz*d[:,1]; Q[:,i,1]=a[:,1]+wz*d[:,0]
    Q=Q/np.linalg.norm(Q,axis=2).max(1)[:,None,None]; Q[np.linalg.norm(Q,axis=2).min(1)<1e-13]=V[np.linalg.norm(Q,axis=2).min(1)<1e-13]; return Q
SG=1.
if __name__=='__main__':
    S=float(sys.argv[1]); lim=float(sys.argv[2]); rng=np.random.default_rng(int(sys.argv[3])); NG='nogrow' in sys.argv; t0=time.time()
    # sign check: at a random corner of seven faces the halves must add up to the fold
    b0=np.array([1,0,0.]); a_=.7; b1=np.array([.5,h*np.cos(a_),h*np.sin(a_)]); b2=np.array([.5,-h,0]); u=np.array([.2,.1,1.]); u/=np.linalg.norm(u); half=lambda e,f,n:np.arctan2(u@f-(u@e)/2,(u@n)*h); n1=np.cross(b2,b0)/h; n2=np.cross(b0,b1)/h; th=np.arctan2(np.cross(n1,n2)@b0,n1@n2); s_=half(b0,b1,n2)+half(b0,b2,n1); SG=1. if abs(s_-th)<1e-9 else -1. if abs(s_+th)<1e-9 else sys.exit('halves do not add up')
    V=draw(rng,3000); mu=0; c=np.zeros(NF+1); A=rows(V[:1200]).reshape(-1,NF+2); K=A.shape[1]-1; hist=[]; it=0; hard=V[:200]
    while time.time()-t0<lim:
        z=linprog(np.r_[np.zeros(K),-1],A_ub=np.hstack([-A[:,:K],np.ones((len(A),1))]),b_ub=A[:,K],bounds=[(-20,20)]*(K-1)+[(0,0 if NG else None),(None,None)],method='highs')
        if z.status: print('lp',z.message); mu=np.nan; break
        c=z.x[:K]; mu=z.x[-1]; it+=1; val=lambda V:((lambda R:R[:,:,:K]@c+R[:,:,K])(rows(V))).min(1); W=np.vstack([draw(rng,3000),hard[-1500:]]); v=val(W); o=np.argsort(v)[:700]; W,v=W[o],v[o]; sz=np.full(len(W),.3)
        for _ in range(40 if it%5 else 150): Q=mutate(rng,W,sz); q=val(Q); b=q<v; W[b]=Q[b]; v[b]=q[b]; sz=np.clip(np.where(b,sz*1.3,sz*.9),1e-5,2)
        o=np.argsort(v)[:250]; hist.append(v.min()); hard=np.vstack([hard,W[o[:150]]]); R=rows(W[o]).reshape(-1,K+1); A=np.vstack([A,R])
        if len(A)>14000: d=A[:,:K]@c+A[:,K]; A=A[np.argsort(d)[:7000]]
        if it%10==1: print('S %g%s round %d: ceiling %.4f, attacked to %.4f, growth %.2f (%.0fs)'%(S,' nogrow' if NG else '',it,mu,hist[-1],c[-1],time.time()-t0),flush=True)
        if mu<0 and it>1: break
    print('END S %g%s rounds %d ceiling %.4f, last attacks %s, growth %.3f'%(S,' nogrow' if NG else '',it,mu,np.round(hist[-6:],4),c[-1])); i=int(v.argmin()); ph,T,t,r=longs(W[i:i+1]); print('  hardest: longitudes',np.degrees(ph[0]).round(1),'log10 speeds',np.log10(r[0]).round(2))
