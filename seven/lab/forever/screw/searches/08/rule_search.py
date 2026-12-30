"""Search behind rule.md. Needs numpy, scipy and jax. Floating point throughout.

    python3 rule_search.py S SECONDS PROCESSES FILE [plain]

Finds an antisymmetric edge payment k for which every admissible seven-star scores at least mu at exponent S. Alternates a
linear program for the coefficients with an adversary (SLSQP over exact stars with one-sided first-order motions) that
looks for the worst star. Restarting with the same FILE continues. 'plain' uses the 66 terms in speed ratio, height and
fold; the default adds 46 terms in how each fold splits into two leans.

At an exact pole atan2(0, 0) = 0 is not the right split of the jump. rule_check.py has the correct one."""
import os, pickle, sys, time
import jax, jax.numpy as J, numpy as np
from multiprocessing import get_context
from scipy.optimize import linprog, minimize
jax.config.update('jax_enable_x64', True)
RICH = os.environ.get('RICH', '1') == '1'
s = float(os.environ.get('EXPONENT', '.1')); CB = 20.
def L(x): return (x-1)/(1+x)
def S(x): return 2*x/(1+x*x)
U = J.array([0, 0, 1.])
def un(x): return x[:21].reshape(7, 3), x[21:].reshape(7, 3)
def star(b,V,U):
    u=J.sqrt(U@U); d=U/u; t=b@d; n=J.roll(t,-1); Jn=J.cross(b,J.roll(b,-1,0))@d; p=J.roll(t,1); Jp=J.roll(Jn,1)
    return t,J.sqrt((V*V).sum(-1)+1e-30)/u,J.arctan2(Jn,.5-t*n),J.arctan2(n-t/2,Jn)+J.arctan2(p-t/2,Jp)
@jax.jit
def eq(x):
    b,V=un(x); c=J.roll(b,-1,0); W=J.roll(V,-1,0)
    return J.concatenate([(b*b).sum(1)-1,(b*c).sum(1)-.5,(V*b).sum(1)-b@U,((W-V)*(c-b)).sum(1)])
@jax.jit
def iq(x):
    b,V=un(x); N=J.cross(b,J.roll(b,-1,0)); return J.concatenate([N@U,(N*V).sum(1),(N*J.roll(V,-1,0)).sum(1)])
ge,gi=jax.jit(jax.jacobian(eq)),jax.jit(jax.jacobian(iq))
PW=(.25,.5,1.,2.,6.)
def feats(t,g,th):
    """antisymmetric edge features, valued at the root end; slow end gets +phi, fast end -phi"""
    g=J.maximum(g,1e-9); m=J.minimum(g,1.); a=J.minimum(J.abs(t)/m,1.); r=J.minimum(g,1/g); sl=J.where(g>1,1.,-1.); D=-J.sign(t)*th*sl
    A=[r*0+1,a,a*a,a**4]; L_=[L(r**p) for p in PW]; S_=[r*0+1]+[S(r**p) for p in(.25,1.,4.)]
    w=a*J.sqrt(r)
    f=[l*x*d for l in L_ for x in A for d in(1.,D*D/4)]+[q*x*d for q in S_ for x in A[1:] for d in(D,D**3/6)]+[J.maximum(w,1e-12)**p*D for p in(1.5,3.)]
    return sl*J.stack(f)            # (nf,7)
def extra(b,V,U,t,g,th):
    n=J.roll(b,-1,0); p=J.roll(b,1,0); d=U; N=J.cross(b,n); M=J.cross(p,b)
    v=V/J.maximum(J.sqrt((V*V).sum(1)+1e-30),1e-12)[:,None]
    aR=J.arctan2((n@d)-t/2,N@d); aL=J.arctan2((p@d)-t/2,M@d)
    tf=-(v*b).sum(1); bR=J.arctan2(((n-b)*v).sum(1)-tf/2,(N*v).sum(1)); bL=J.arctan2(((p-b)*v).sum(1)-tf/2,(M*v).sum(1))
    return (aR-aL)/2,(bR-bL)/2,bR+bL
def fsum(x):
    b,V=un(x); t,g,phi,th=star(b,V,U); g=J.maximum(g,1e-9); z=J.minimum(1.,g)**s; f0=feats(t,g,th)
    if not RICH: return f0@z
    e,f,_=extra(b,V,U,t,g,th); m=J.minimum(g,1.); a=J.minimum(J.abs(t)/m,1.); r=J.minimum(g,1/g); sl=J.where(g>1,1.,-1.); D=-J.sign(t)*th*sl
    q=J.where(g>1,e,f); Q=J.where(g>1,f,e)      # half lean differences at the slow and the fast end
    s2,f2,sf=q*q,Q*Q,q*Q; G=[]
    for l in (L(r**.25),L(r),L(r**4)):
        for y in (1.,a,a*a):
            G+=[l*y*s2,l*y*f2,l*y*sf]
    for y in (1.,a,a*a,S(r)*a,S(r)): G+=[y*(s2-f2)]
    G+=[y*(s2*s2-f2*f2) for y in (1.,a)]
    for y in (a,a*a,S(r)*a): G+=[D*y*(s2+f2),D*y*sf,D*y*L(r)*(s2-f2),D*y*L(r)*(s2+f2)]
    return J.concatenate([f0,sl*J.stack(G)])@z
FS=jax.jit(fsum); H=jax.jit(jax.value_and_grad(lambda x,c:fsum(x)@c)); FB=jax.jit(jax.vmap(fsum))
NF=len(FS(jax.numpy.ones(42)))
def fix(x):
    for _ in range(40):
        q=np.array(iq(x)); r=np.concatenate([eq(x),np.minimum(q-1e-6,0)])
        if abs(r).max()<1e-9: return x if abs(float(star(*un(x),U)[2].sum())/(2*np.pi)-1)<1e-3 else None
        A=np.vstack([ge(x),np.array(gi(x))*(q<1e-6)[:,None]]); d=np.linalg.lstsq(A.T@A+1e-9*np.eye(42),-A.T@r,rcond=None)[0]; x=x+d*min(1,.5/max(np.linalg.norm(d),1e-12))
def worst(a):
    seed,c,X,T=a; rng=np.random.default_rng(seed); t0=time.time(); out=[]
    while time.time()-t0<T:
        q=rng.random()
        if q<.55 or not len(X):
            an=np.arange(7)*2*np.pi/7; b=np.c_[np.cos(an),np.sin(an),rng.normal(0,rng.uniform(.2,1.5),7)]; b/=np.linalg.norm(b,axis=1)[:,None]; x=np.r_[b.ravel(),((np.array([0,0,1.])+rng.normal(0,.8,(7,3)))*np.exp(rng.normal(0,rng.uniform(.2,3.5),(7,1)))).ravel()]
        else: x=X[rng.integers(len(X))]+rng.normal(0,10**rng.uniform(-3,-.5),42)
        x=fix(x)
        if x is None: continue
        try: o=minimize(lambda y:float(H(y,c)[0]),x,jac=lambda y:np.array(H(y,c)[1]),method='SLSQP',constraints=[dict(type='eq',fun=lambda y:np.array(eq(y)),jac=lambda y:np.array(ge(y))),dict(type='ineq',fun=lambda y:np.array(iq(y)),jac=lambda y:np.array(gi(y)))],options=dict(maxiter=60,ftol=1e-7))
        except Exception: continue
        if not np.isfinite(o.x).all() or np.linalg.norm(o.x)>1e6: continue
        y=fix(o.x)
        if y is not None: out.append((float(H(y,c)[0]),y))
    out.sort(key=lambda o:o[0]); return out[:60]
if __name__ == '__main__':
    if 'EXPONENT' not in os.environ:
        os.environ.update(EXPONENT=sys.argv[1], RICH='0' if 'plain' in sys.argv else '1'); os.execv(sys.executable, [sys.executable, '-B']+sys.argv)
    LIM=float(sys.argv[2]); NP=int(sys.argv[3]); fn=tag=sys.argv[4]; T=time.time(); st=pickle.load(open(fn,'rb')) if os.path.exists(fn) else None
    pool=get_context('spawn').Pool(NP); k=0
    if st: X=st['X']
    else: X=np.array([o[1] for w in pool.map(worst,[(i,np.zeros(NF),np.zeros((0,42)),14.) for i in range(NP)]) for o in w])
    Y=np.array(FB(X))
    while time.time()-T<LIM:
        k+=1
        act=np.arange(len(Y)) if 'c' not in dir() and st is None else np.argsort(Y@(c if 'c' in dir() else st['c']))[:1500]
        if len(act)>3000: act=np.random.default_rng(0).choice(act,1500,replace=False)
        for _ in range(12):
            R=linprog(np.r_[np.zeros(NF),-1],A_ub=np.c_[-Y[act],np.ones(len(act))],b_ub=np.zeros(len(act)),bounds=[(-CB,CB)]*NF+[(None,2)],method='highs'); c=R.x[:NF]; mu=R.x[-1]; v=Y@c
            bad=np.argsort(v)[:600]; bad=bad[v[bad]<mu-1e-6]
            if not len(bad): break
            sl=v[act]; act=np.union1d(act[sl<mu+3],bad)
        near=np.r_[X[np.argsort(Y@c)[:300]],X[-200:]]
        W=[w for o in pool.map(worst,[(int(time.time()*10)+i*7919,c,near,14.) for i in range(NP)]) for w in o]
        lo=min(w[0] for w in W); print(tag,'round',k,'states',len(Y),'active',len(act),'LP margin %.4f'%mu,'worst star found %.4f'%lo,flush=True)
        new=np.array([w[1] for w in W if w[0]<mu-1e-4])
        if len(new): X=np.r_[X,new]; Y=np.r_[Y,np.array(FB(new))]
        if mu<1e-6: print('no rule: balanced stars'); break
        pickle.dump(dict(X=X,c=c,mu=mu,lo=lo,s=s),open(fn,'wb'))
