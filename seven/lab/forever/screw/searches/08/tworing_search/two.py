import sys,time; from rule import *
from scipy.optimize import minimize
# {3,7} two-ring disc: 0 centre, 1..7 ring one, 8..28 ring two
def disc():
    nb={0:list(range(1,8))}; r2=list(range(8,29))
    # ring-one vertex i (0..6) owns ring-two vertices: shared corner c_i = 8+3i (between i-1 and i), then 2 private, then c_{i+1}
    for i in range(7):
        c=8+3*i; nb[1+i]=[0,1+(i-1)%7,c,c+1,c+2,8+3*((i+1)%7),1+(i+1)%7]
    F=set()
    for v,n in nb.items():
        for a,b in zip(n,n[1:]+n[:1]):
            f=(v,a,b); k=f.index(min(f)); F.add(f[k:]+f[:k])
    return nb,sorted(F)
nb,FC=disc()
# orient: neighbour lists clockwise/anticlockwise consistent?
import collections
cnt=collections.Counter(e for f in FC for e in zip(f,f[1:]+f[:1]))
if max(cnt.values())>1:
    for i in range(1,8): nb[i]=nb[i][::-1]
    F=set()
    for v,n in nb.items():
        for a,b in zip(n,n[1:]+n[:1]):
            f=(v,a,b); k=f.index(min(f)); F.add(f[k:]+f[:k])
    FC=sorted(F)
cnt=collections.Counter(e for f in FC for e in zip(f,f[1:]+f[:1])); assert max(cnt.values())==1 and len(FC)==35
ED=np.array(sorted({tuple(sorted(e)) for e in cnt})); assert len(ED)==63
FA=np.array(FC); NB=np.array([nb[i] for i in range(8)]); N=29
def un(x): return x[:3*N].reshape(N,3),x[3*N:].reshape(N,3)
def info(P,V,v):
    n=NB[v]; return star(P[n]-P[v],V[n],V[v])
def Bv(P,V,v,s):
    t,g,phi,th=info(P,V,v); z=J.minimum(1.,J.maximum(g,1e-9))**s
    return R5-7+(z*K(t,g,th)).sum(), z
def Bmin(P,V,v):
    t,g,phi,th=info(P,V,v); return R5-7+F(t,g,th).sum()
def score(x,c,s,mode):
    P,V=un(x)
    if mode==0: return Bmin(P,V,0)
    b0,z=Bv(P,V,0,s); bj=J.stack([Bv(P,V,j,s)[0] for j in range(1,8)])
    return b0+c*(z*(bj-b0)).sum()
def eq(x):
    P,V=un(x); e=P[ED[:,0]]-P[ED[:,1]]; w=V[ED[:,0]]-V[ED[:,1]]
    return J.concatenate([(e*e).sum(1)-1,(e*w).sum(1),P[0],J.array([V[0]@V[0]-1])])
def turns(x):
    P,V=un(x); return J.stack([info(P,V,v)[2].sum() for v in range(8)])/(2*J.pi)
tj=jax.jit(turns)
def iq(x):
    P,V=un(x); A=P[FA]; n=J.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]); return J.einsum('fk,fik->fi',n,V[FA]).ravel()
f=jax.jit(jax.value_and_grad(score),static_argnums=3); ej,ij=jax.jit(eq),jax.jit(iq); ge,gi=jax.jit(jax.jacobian(eq)),jax.jit(jax.jacobian(iq))
def feas(x,n=150,m=1e-4):
    for _ in range(n):
        q=np.array(ij(x)); r=np.concatenate([ej(x),np.minimum(q-m,0)])
        if abs(r).max()<1e-9: return x
        A=np.vstack([ge(x),np.array(gi(x))*(q<m)[:,None]]); d=np.linalg.lstsq(A.T@A+1e-7*np.eye(len(x)),-A.T@r,rcond=None)[0]; x=x+d*min(1,.6/np.linalg.norm(d))
    return None
def opt(x,c,s,mode,it=150):
    o=minimize(lambda y:float(f(y,c,s,mode)[0]),x,jac=lambda y:np.array(f(y,c,s,mode)[1]),method='SLSQP',constraints=[dict(type='eq',fun=lambda y:np.array(ej(y)),jac=lambda y:np.array(ge(y))),dict(type='ineq',fun=lambda y:np.array(ij(y)),jac=lambda y:np.array(gi(y)))],options=dict(maxiter=it,ftol=1e-8))
    if not np.isfinite(o.fun) or abs(np.array(ej(o.x))).max()>1e-6 or np.array(ij(o.x)).min()<-1e-6 or abs(np.array(tj(o.x))-1).max()>1e-3: return None
    LAST[:]=[o.nit,o.message]
    return o.fun,o.x
LAST=[]
def rnd(rng,starx=None,sg=.6):
    x=rng.normal(0,sg,(2,N,3)); P,V=x
    if starx is not None: b,W=starx[:21].reshape(7,3),starx[21:].reshape(7,3)
    else:
        a=np.arange(7)*2*np.pi/7; b=np.c_[np.cos(a),np.sin(a),rng.normal(0,.7,7)]; b/=np.linalg.norm(b,axis=1)[:,None]; W=np.array([0,0,1.])+rng.normal(0,.7,(7,3))
    P[0]=0;V[0]=[0,0,1]; P[1:8]=b; V[1:8]=W
    for i in range(1,8):
        for j in NB[i]:
            if j>7: P[j]=1.6*b[i-1]/np.linalg.norm(b[i-1])+rng.normal(0,sg,3); V[j]=W[i-1]+rng.normal(0,sg,3)
    return np.concatenate([P.ravel(),V.ravel()])
