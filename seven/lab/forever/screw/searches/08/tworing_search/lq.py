import sys,time,os,pickle; from rule import *; from one import un,eq,iq,ge,gi,U
from scipy.optimize import linprog,minimize
from multiprocessing import get_context
s=float(sys.argv[1]); LIM=float(sys.argv[2]); NP=int(sys.argv[3]); tag=sys.argv[4]; CB=20.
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
if __name__=='__main__':
    fn=f'lq_{tag}.pkl'; T=time.time(); st=pickle.load(open(fn,'rb')) if os.path.exists(fn) else None
    X=st['X'] if st else np.concatenate([np.load(p)[:,1:] for p in('one1.npy','one2.npy','one3.npy','cs_0.0.npy','cs_0.1.npy','cs_0.2.npy','cs_0.25.npy')])
    if not st:
        import glob
        X=np.concatenate([X]+[pickle.load(open(p,'rb'))['X'][:: 3] for p in glob.glob('lp_a*.pkl')+glob.glob('lq_*.pkl')])
    import glob as _g
    ex=[np.load(p) for p in _g.glob('extra_*.npy')]
    if ex: X=np.r_[X,np.concatenate(ex)]
    Y=np.array(FB(X)); pool=get_context('spawn').Pool(NP); k=0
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
