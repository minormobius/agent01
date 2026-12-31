"""The contest behind tworing.md. Needs numpy, scipy and jax. Floating point.
    SPHI=0.05 python3 contest.py EXPONENT SECONDS PROCESSES TAG
A linear program picks coefficients (at most 20) for all 328 terms. Attackers bend exact patches of 29 corners against it, in four ways: crossing
allowed or not, from hard patches or after a walk with random goals. State in contest_TAG.pkl; the same TAG continues.
The reported run started from 84,158 patches of earlier contests; this file starts from the hard ones in tworing.npz."""
import sys,time,os,pickle,glob
S0=float(sys.argv[1]); LIM=float(sys.argv[2]); NP=int(sys.argv[3]); tag=sys.argv[4]; KEEP=(LIM,NP,tag); sys.argv=['x',str(S0),'0','1','x']
from strict import OUT
import lq; from lq import *; import two; from two import NB,N,un as un2,info,ej,ge as ge2,ij,gi as gi2,tj,feas,rnd
jn=J
_t=[(v,q[i],q[i+1],n) for n,(v,q) in enumerate(OUT) for i in range(len(q)-1)]; _v,_a,_b,_n=[J.array(z) for z in zip(*_t)]
def slack(x):                          # what is left of the one turn at each of the 21 outer corners, as a share of a turn
    P,V=un2(x); d=V[_v]/J.sqrt((V[_v]**2).sum(1)+1e-30)[:,None]; p,q=P[_a]-P[_v],P[_b]-P[_v]
    A=J.arctan2(J.maximum((J.cross(p,q)*d).sum(1),0)+1e-12,(p*q).sum(1)-(p*d).sum(1)*(q*d).sum(1)); return 1-J.zeros(len(OUT)).at[_n].add(A)/(2*J.pi)
_iq=two.iq; _new=lambda x:J.concatenate([_iq(x),slack(x)]); ij=two.ij=jax.jit(_new); gi2=two.gi=jax.jit(jax.jacobian(_new))
LIM,NP,tag=KEEP; FAIR='f' in tag[:1]; SP=float(os.environ.get('SPHI',S0))
import json; HERE=os.path.dirname(os.path.abspath(__file__)); RJ=json.load(open(os.path.join(HERE,'..','rule.json'))); C0=J.array(RJ['rules'][0]['c'])
nrm=lambda v:v/J.maximum(J.sqrt((v*v).sum(-1)+1e-30),1e-12)[...,None]
def edgef(b,V,U):                      # lq's 112 antisymmetric terms, per edge (112,7)
    t,g,phi,th=star(b,V,U); g=J.maximum(g,1e-9); f0=feats(t,g,th)
    sp=J.sqrt((U*U).sum()+1e-30); e,f,_=extra(b,V,U/sp,t,g,th); m=J.minimum(g,1.); a=J.minimum(J.abs(t)/m,1.); r=J.minimum(g,1/g); sl=J.where(g>1,1.,-1.); D=-J.sign(t)*th*sl
    q=J.where(g>1,e,f); Q=J.where(g>1,f,e); s2,f2,sf=q*q,Q*Q,q*Q; G=[]
    for l in (L(r**.25),L(r),L(r**4)):
        for y in (1.,a,a*a): G+=[l*y*s2,l*y*f2,l*y*sf]
    for y in (1.,a,a*a,S(r)*a,S(r)): G+=[y*(s2-f2)]
    G+=[y*(s2*s2-f2*f2) for y in (1.,a)]
    for y in (a,a*a,S(r)*a): G+=[D*y*(s2+f2),D*y*sf,D*y*L(r)*(s2-f2),D*y*L(r)*(s2+f2)]
    return J.concatenate([f0,sl*J.stack(G)]),(t,g,th,a,r,sl,D)
def phis(E,I,b,V,U,s):                 # bounded functions of a whole star
    t,g,th,a,r,sl,D=I; m=J.minimum(g,1.); M=J.minimum(1/g,1.); h=th/J.pi; c=nrm(V)@nrm(U)
    return J.array([(m**.25).mean(),(M**.25).mean(),(m**.05).mean(),(M**.05).mean(),(t*t).mean(),t.mean(),(t*h).mean(),(t*h)@(t*h)/7,(a*h*h).mean(),c.mean(),(c*c).mean(),J.tanh((E*(m**s)).sum(1)@C0/3)])
def terms(x,s=S0):
    P,V=un2(x); n=NB; Es=[];Ph=[]
    def one(v):
        b,W=P[n[v]]-P[v],V[n[v]]; E,I=edgef(b,W,V[v]); return E,I,phis(E,I,b,W,V[v],SP)
    E,I,ph=jax.vmap(lambda bv,Wv,Uv:(lambda EI:(EI[0],EI[1],phis(EI[0],EI[1],bv,Wv,Uv,SP)))(edgef(bv,Wv,Uv)))(P[n]-P[J.arange(8)][:,None],V[n],V[:8])
    E0=E[0]; t,g,th,a,r,sl,D=[q[0] for q in I]; z=J.minimum(1.,g)**s; po=ph[0]; pj=ph[1:]          # neighbour i is vertex 1+i
    c=nrm(V[1:8])@nrm(V[0]); A=[sl*L(r**.05),sl*L(r**.25),sl*L(r),sl*a*L(r**.25),sl*a*L(r),sl*c*L(r**.25),sl*a*D,sl*S(r)*a*D,sl*L(r)*a*D*D/4,sl*a*a*D]
    M=[r*0+1,r**.25,r,a,c]
    f=[E0@z]+[J.stack([(q*(po[k]+pj[:,k])*z).sum() for k in range(12)]) for q in A]+[J.stack([(q*(po[k]-pj[:,k])*z).sum() for k in range(12)]) for q in M]
    f+=[J.stack([(q*z).sum() for q in(sl*c*L(r**.25),sl*c*L(r),sl*c*c*L(r**.25),sl*L(r**.05))]),J.stack([((po[k]**2-pj[:,k]**2)*z).sum() for k in range(12)])]
    B=P[8:]-P[0]; vo=nrm(V[0]); vk=nrm(V[8:]); G=J.sqrt((V[8:]**2).sum(1)+1e-30)/J.sqrt((V[0]**2).sum()+1e-30); G=J.maximum(G,1e-9); R=J.minimum(G,1/G); SL=J.where(G>1,1.,-1.); Z=J.minimum(1.,G)**s
    d2=(B*B).sum(1); to=B@vo; tk=-(B*vk).sum(1); cc=vk@vo; ls=[L(R**p) for p in(.05,.25,1.)]
    f+=[J.stack([(q*Z).sum() for q in [SL*l*y for l in ls for y in(1.,d2/2,cc,to*tk/2)]+[(to-tk)/2,(to-tk)*cc/2,(to**2-tk**2)/2,(J.abs(to)-J.abs(tk))/2,(to-tk)*S(R)/2,(to**2-tk**2)*S(R)/2,J.sign(G-1)*S(R)*(to**2+tk**2)/2,(to-tk)*d2/4]])]
    return J.concatenate(f)
T1=jax.jit(terms); TB=jax.jit(jax.vmap(terms)); HV=jax.jit(jax.value_and_grad(lambda x,c:terms(x)@c)); NA=112
from strict import strict
NBN=np.array(NB)
def offpole(x):                 # an exact pole needs the half split, which the jax formulas do not do; come near it instead
    P=x[:87].reshape(29,3); V=x[87:].reshape(29,3); d=V[:8]/np.linalg.norm(V[:8],axis=1)[:,None]; return (1-abs(np.einsum('vik,vk->vi',P[NBN]-P[:8][:,None],d))).min()>1e-9
def ok(x):
    with np.errstate(all='ignore'): return bool(np.isfinite(x).all() and np.linalg.norm(x[87:].reshape(29,3),axis=1).min()>1e-12 and strict(np.asarray(x)[None])[0].max()<1e-6 and offpole(np.asarray(x)))
def attack(a):
    seed,cs,X,stars,T=a; rng=np.random.default_rng(seed); t0=time.time(); out=[]; k=0
    while time.time()-t0<T:
        c=cs[rng.integers(len(cs))]; q=rng.random() if not os.environ.get('WARM') else .9; k+=1
        if q<.35 and len(stars): x=rnd(rng,stars[rng.integers(len(stars))],rng.uniform(.1,.6))
        elif q<.6 or not len(X): x=rnd(rng,None,rng.uniform(.2,.6)); x[3*N:]*=np.repeat(np.exp(rng.normal(0,rng.uniform(.1,2.),N)),3)
        else:
            x=X[rng.integers(len(X))].copy(); x+=rng.normal(0,10**rng.uniform(-3,-.7),174)*np.r_[np.ones(87),np.repeat(np.linalg.norm(x[87:].reshape(29,3),axis=1),3)]
        try:
            x=feas(x,60,0.)
            if x is None: continue
            o=minimize(lambda y:float(HV(y,c)[0]),x,jac=lambda y:np.array(HV(y,c)[1]),method='SLSQP',constraints=[dict(type='eq',fun=lambda y:np.array(ej(y)),jac=lambda y:np.array(ge2(y))),dict(type='ineq',fun=lambda y:np.array(ij(y)),jac=lambda y:np.array(gi2(y)))],options=dict(maxiter=70,ftol=1e-7))
            for y in (feas(o.x,25,0.) if np.isfinite(o.x).all() and abs(o.x).max()<1e7 else None,x):
                if y is not None and ok(y): out.append((float(HV(y,c)[0]),int(len(cs)>1 and c is cs[1]),y))
        except Exception as e: continue
    return k,out
PL=None
def attackf(a):
    global PL
    from cross import pairs,crossings,Planes
    if PL is None: PL=(Planes(two.FA),pairs(two.FA))
    nc=lambda y:crossings(y[:87].reshape(1,29,3),PL[1])[0]==0
    seed,cs,X,stars,T=a; rng=np.random.default_rng(seed); t0=time.time(); out=[]; k=0; WARM=os.environ.get('WARM')
    while time.time()-t0<T:
        c=cs[rng.integers(len(cs))]; q=rng.random() if not WARM else .9; k+=1
        if q<.2 and len(stars): x=rnd(rng,stars[rng.integers(len(stars))],rng.uniform(.1,.6))
        elif q<.4 or not len(X): x=rnd(rng,None,rng.uniform(.2,.6)); x[3*N:]*=np.repeat(np.exp(rng.normal(0,rng.uniform(.1,2.),N)),3)
        else:
            x=X[rng.integers(len(X))].copy(); x+=rng.normal(0,10**rng.uniform(-4,-1),174)*np.r_[np.ones(87),np.repeat(np.linalg.norm(x[87:].reshape(29,3),axis=1),3)]
        try:
            x=feas(x,60,0.)
            if x is None or not nc(x): continue
            v=float(HV(x,c)[0])
            for st in range(5):
                M,b,bad=PL[0].rows(x[:87].reshape(29,3))
                if bad: break
                C=[dict(type='eq',fun=lambda y:np.array(ej(y)),jac=lambda y:np.array(ge2(y))),dict(type='ineq',fun=lambda y:np.r_[np.array(ij(y)),M@y-b],jac=lambda y:np.r_[np.array(gi2(y)),M])]
                o=minimize(lambda y:float(HV(y,c)[0]),x,jac=lambda y:np.array(HV(y,c)[1]),method='SLSQP',constraints=C,options=dict(maxiter=25,ftol=1e-7))
                if not np.isfinite(o.x).all() or abs(o.x).max()>1e7: break
                y=o.x; got=None
                for h in (1.,.5,.2):
                    y=feas(x+h*(o.x-x),25,0.)
                    if y is not None and ok(y) and nc(y) and float(HV(y,c)[0])<v: got=y; break
                if got is None: break
                w=float(HV(got,c)[0]); x=got; dv=v-w; v=w
                if dv<1e-3*max(1,abs(v)): break
            if ok(x) and nc(x): out.append((v,0,x))
        except Exception as e: continue
    return k,out
def mixed(a):
    if a[0]%4: return attackf(a)
    seed,cs,X,stars,T=a; rng=np.random.default_rng(seed); t0=time.time(); out=[]; k=0; os.environ['WARM']='1'; sc=np.percentile(abs(np.array(TB(X))),90,axis=0)+1e-6
    try:
        while time.time()-t0<T:
            x=X[rng.integers(len(X))]; k+=1
            for _ in range(rng.integers(1,4)):
                c=rng.normal(0,1,len(sc))/sc*(rng.random(len(sc))<.1); _,o=attackf((int(rng.integers(1<<31)),[c],[x],[],.6)); out+=o[-1:]
                if o: x=o[-1][2]
            _,o=attackf((int(rng.integers(1<<31)),cs,[x],[],1.5)); out+=o
    finally: os.environ.pop('WARM',None)
    return k,out
def wanderc(a):
    """as the wander half of mixed, but patches may cross"""
    seed,cs,X,stars,T=a; rng=np.random.default_rng(seed); t0=time.time(); out=[]; k=0; os.environ['WARM']='1'; sc=np.percentile(abs(np.array(TB(X))),90,axis=0)+1e-6
    try:
        while time.time()-t0<T:
            x=X[rng.integers(len(X))]; k+=1
            for _ in range(rng.integers(1,4)):
                c=rng.normal(0,1,len(sc))/sc*(rng.random(len(sc))<.1); _,o=attack((int(rng.integers(1<<31)),[c],[x],[],.6)); out+=o[-1:]
                if o: x=o[-1][2]
            _,o=attack((int(rng.integers(1<<31)),cs,[x],[],1.5)); out+=o
    finally: os.environ.pop('WARM',None)
    return k,out
def fairwander(a): return mixed((a[0]//4*4,)+tuple(a[1:]))
def fairnear(a): return attackf(a)
def crossnear(a): return attack(a)
KIND=[crossnear,wanderc,fairwander,fairnear]
def anyattack(a):
    i,b=a; k,o=KIND[i%4](b); return k,[(float(HV(q[2],b[1][0])[0]),i%4,q[2]) for q in o]
def lpfit(Y,c,cap):
    nf=Y.shape[1]; act=np.argsort(Y@c)[:1200] if c is not None else np.arange(min(len(Y),1500))
    for _ in range(200):
        R=linprog(np.r_[np.zeros(nf),-1],A_ub=np.c_[-Y[act],np.ones(len(act))],b_ub=np.zeros(len(act)),bounds=[(-20,20)]*nf+[(None,cap)],method='highs'); c=R.x[:nf]; mu=R.x[-1]; v=Y@c
        bad=np.argsort(v)[:500]; bad=bad[v[bad]<mu-1e-6]
        if not len(bad): break
        act=np.union1d(act[v[act]<mu+4],bad)
    else: print('NOT CONVERGED',mu,v.min(),flush=True)
    return c,min(mu,v.min())
if __name__=='__main__':
    fn=f'contest_{tag}.pkl'; T=time.time(); pool=get_context('spawn').Pool(NP); st=pickle.load(open(fn,'rb')) if os.path.exists(fn) else None; X=st['X'] if st else np.array([x for x in np.load(os.path.join(HERE,'..','tworing.npz'))['hard'] if ok(x)]); cB=st['cB'] if st else None; k=0
    Y=np.concatenate([np.array(TB(X[i:i+4000])) for i in range(0,len(X),4000)]); print(tag,'s',S0,'phi',SP,'start patches',len(X),flush=True)
    stars=np.concatenate([np.array(e['stars']) for e in RJ['balanced']])
    while time.time()-T<LIM:
        k+=1; cB,mB=lpfit(Y,cB,1e4); r=np.random.default_rng([k,int(time.time())]); near=np.r_[X[r.choice(len(X),150)],X[np.argsort(Y@cB)[:200]],X[-150:]]; far=X[r.choice(len(X),600)]
        pickle.dump(dict(X=X,cB=cB,mB=mB,s=S0),open(fn,'wb'))
        if mB<1e-6: print('balanced'); break
        W=pool.map(anyattack,[(i,(int(r.integers(1<<31)),[cB],far if i%4 in(1,2) else near,stars,60.)) for i in range(NP)],chunksize=1); n=[w[0] for w in W]; W=[o for w in W for o in w[1]]
        new=np.array([w[2] for w in W]); kd=np.array([w[1] for w in W]); yn=np.array(TB(new)); v=yn@cB
        print(tag,'round',k,'%ds'%(time.time()-T),'patches',len(X),'margin %.3f'%mB,'kept',len(new),'lowest by kind',*['%s %.1f'%(m,v[kd==j].min(initial=99)) for j,m in enumerate(('cross','cross-wander','wander','near'))],flush=True)
        X=np.r_[X,new]; Y=np.r_[Y,yn]
