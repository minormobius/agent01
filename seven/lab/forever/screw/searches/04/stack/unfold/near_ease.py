"""How close to the fold can a patch be a real sheet?   near.py BASE CENTRE RADIUS SECONDS OUT SEED    env PATCH, RIM, NEST as in whole.py; RHO=".3,.1" sizes to try
Every corner stays within RHO of its folded place (each coordinate). For a layer order from the order rules, maximise the common margin t: every two triangles that touch in the fold get a
plane of their own, free to tilt, with both at distance t from it (corners they share lie on it). Sequential linear programmes, then Newton to exact edges and an all-pairs crossing check."""
src=open('whole.py').read();exec(src[:src.index("# linear programme: edges exact")])
sys.path.insert(0,os.environ.get('SEVEN_LAB','/home/user/agent01/seven/lab'))
from geom import Mesh
from scipy.sparse import csr_matrix,hstack,vstack
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
i=src.index("    def crossing(x):");j=src.index("    # nested places need");import textwrap
T=np.array([[ix[v] for v in f[:3]] for f in faces.values()]);Es=[(a,b) for a,b in Eg if a in ix and b in ix and ((a,b) in edge or (b,a) in edge)];E=np.array([[ix[a],ix[b]] for a,b in Es]);P0=P[used];ne=len(E)
exec(textwrap.dedent(src[i:j]))
mid=lambda cs:(lambda z:z/np.linalg.norm(z) if np.linalg.norm(z)>1e-6 else cs[0])(np.sum(cs,0))
fl=list(faces);PR_=[];FAR=[]
for a,b in itertools.combinations(range(len(fl)),2):
    fa,fb=over[fl[a]],over[fl[b]];sh=set(T[a])&set(T[b])
    if fa==fb: PR_.append((a,b,sh,None))
    elif fa&fb and len(sh)<2: PR_.append((a,b,sh,separators(tuple(fa),tuple(fb))[1]))
    elif len(sh)<2: FAR.append((a,b))
np_=len(PR_);RHO=[float(z) for z in os.environ.get('RHO','.3,.1').split(',')]
# incidence of the plane rows: pair k, corner v, side s; shared corners give equalities
rk=[];rv=[];rs=[];qk=[];qv=[]
for k,(a,b,sh,_) in enumerate(PR_):
    for v in T[a]: (qk,rk)[v not in sh].append(k);(qv,rv)[v not in sh].append(v);v not in sh and rs.append(1.)
    for v in T[b]:
        if v not in sh: rk.append(k);rv.append(v);rs.append(-1.)
rk,rv,rs,qk,qv=(np.array(z) for z in (rk,rv,rs,qk,qv));nv=n3+4*np_+1
def plane_rows(kk,vv,ss,N,x,tcol):
    m_=len(kk);r=np.arange(m_);R=np.concatenate([np.repeat(r,3),np.repeat(r,3),r]+([r] if tcol else []));C=np.concatenate([(3*vv[:,None]+[0,1,2]).ravel(),(n3+4*kk[:,None]+[0,1,2]).ravel(),n3+4*kk+3]+([np.full(m_,nv-1)] if tcol else []))
    D=np.concatenate([(ss[:,None]*N[kk]).ravel(),(ss[:,None]*x[vv]).ravel(),-ss]+([-np.ones(m_)] if tcol else []));return csr_matrix((D,(R,C)),shape=(m_,nv))
def newton(x):
    for _ in range(30):
        w=x[E[:,0]]-x[E[:,1]];g=(1-(w*w).sum(1))/2
        if abs(g).max()<1e-15: break
        J=csr_matrix((np.c_[w,-w].ravel(),(np.repeat(np.arange(ne),6),np.c_[3*E[:,[0]]+[0,1,2],3*E[:,[1]]+[0,1,2]].ravel())),shape=(ne,n3));x=x+(J.T@splu((J@J.T).tocsc()+1e-13*csr_matrix(np.eye(ne)).tocsc()).solve(g)).reshape(m,3)
    return x
FRZ=None;FRP=None;NEWP=None
HG_=[(k,*sorted(sh)[:2]) for k,(a,b,sh,_) in enumerate(PR_) if len(sh)>=2];HG_=np.array(HG_,int).reshape(-1,3);ON_=np.array([(k,next(iter(sh))) for k,(a,b,sh,_) in enumerate(PR_) if sh],int).reshape(-1,2)
def tidy(N,c,x):
    "planes put back exactly through what the two triangles share: turned to contain a shared edge, shifted to a shared corner. Nothing else changes"
    N,c=N.copy(),c.copy()
    if len(HG_): k,u,v=HG_.T;d=x[v]-x[u];n=N[k]-((N[k]*d).sum(1)/(d*d).sum(1))[:,None]*d;N[k]=n/np.linalg.norm(n,axis=1)[:,None]
    if len(ON_): k,u=ON_.T;c[k]=(N[k]*x[u]).sum(1)
    return N,c
def CEN(k,n,x):
    a,b,sh,_=PR_[k]
    if sh: return n@x[next(iter(sh))]
    return ((x[T[a]]@n).min()+(x[T[b]]@n).max())/2
def climb(x,N,rho,its=30,goal=None,pin=None):
    "sequential linear programmes for: worst margin (weighted) + average margin up to a cap; only pairs that one step could bring under the cap are in the programme"
    c=np.zeros(np_);cap=float(os.environ.get('CAP','1'))*.3*rho/3;KT=float(os.environ.get('KT','3'));full=not os.environ.get('WATCH')
    for k,(a,b,sh,_) in enumerate(PR_): va=N[k]@x[T[a]].T;vb=N[k]@x[T[b]].T;c[k]=(va.min()+vb.max())/2 if not sh else N[k]@x[next(iter(sh))]
    dl=float(os.environ.get('DL','.1667'))*rho
    def per(x,N,c):
        s=rs*((N[rk]*x[rv]).sum(1)-c[rk]);p=np.full(np_,9.);np.minimum.at(p,rk,s);p=p if FRP is None else np.where(FRP,9.,p);return p,(np.where(FRP[qk],0.,abs((N[qk]*x[qv]).sum(1)-c[qk])) if len(qk) and FRP is not None else abs((N[qk]*x[qv]).sum(1)-c[qk]) if len(qk) else np.zeros(1))
    def merit(p,e): t=p.min()-e.max();return t,KT*t+np.minimum(p,cap).mean()
    if not os.environ.get('NOTIDY'): N,c=tidy(N,c,x)
    p,e=per(x,N,c);t,cur=merit(p,e);small=0;p00=p.copy();TARG=(lambda g:np.where(NEWP,g,np.minimum(g,.97*p00))) if NEWP is not None else None      # a pair that was tight before need only stay as it was
    if os.environ.get('WHY'): k=int(p.argmin());print('WHY start',t,'tight pair',[int(v) for v in np.argsort(p)[:3]],'moving corners',[[int(~FRZ[3*v]) if FRZ is not None else 1 for v in T[q]] for q in PR_[k][:2]],flush=True)
    t0=time.time();lim=float(os.environ.get('EACH','999'));RF=os.environ.get('REFRESH','');dl0=dl;left=int(os.environ.get('RFN','3'));tl=t;it0=0
    def again(x,N,c,t,cur,p,e,dl):
        N,c=N.copy(),c.copy();t1=t;nch=0
        if 'N' in RF:      # new widest planes for the tight pairs, kept where they are wider
            L=[k for k in np.argsort(p)[:400] if p[k]<cap];A_=ACTUAL(L,x)
            for k,n_ in zip(L,A_):
                if np.isfinite(n_).all() and N[k]@n_>0 and GAPF(k,n_,x)>GAPF(k,N[k],x)+1e-9: N[k]=n_;nch+=1;c[k]=CEN(k,N[k],x)
        if 'C' in RF:
            for k in range(np_): c[k]=CEN(k,N[k],x)
        p,e=per(x,N,c);t,cur=merit(p,e)
        if os.environ.get('LOG') or os.environ.get('SHOWRF'): print(f'   refresh {RF}: {t1:.2e} -> {t:.2e}, {nch} planes changed, step {dl:.1e} -> {dl0 if "D" in RF else dl:.1e}, {time.time()-t0:.0f}s',flush=True)
        return x,N,c,t,cur,p,e,(dl0 if 'D' in RF else max(dl,1e-4*rho))
    for it in range(its):
        if time.time()-t0>lim: break
        need=np.zeros(np_,bool);need[p<cap+6*dl]=True;need[qk[e>1e-9]] = True
        if full: need[:]=True
        if FRZ is not None: need&=~FRP
        act=np.where(need)[0];na=len(act);loc=np.full(np_,-1);loc[act]=np.arange(na);a_=loc[rk]>=0;Rk,Rv,Rs=loc[rk[a_]],rv[a_],rs[a_];b_=loc[qk]>=0;Qk,Qv=loc[qk[b_]],qv[b_];Na,ca=N[act],c[act];nq=n3+5*na+1
        def rows_(kk,vv,ss,own):
            q=len(kk);r=np.arange(q);R=[np.repeat(r,3),np.repeat(r,3),r];C=[(3*vv[:,None]+[0,1,2]).ravel(),(n3+4*kk[:,None]+[0,1,2]).ravel(),n3+4*kk+3];D=[(ss[:,None]*Na[kk]).ravel(),(ss[:,None]*x[vv]).ravel(),-ss]
            if own: R.append(r);C.append(n3+4*na+kk);D.append(-np.ones(q))
            return csr_matrix((np.concatenate(D),(np.concatenate(R),np.concatenate(C))),shape=(q,nq))
        w=x[E[:,0]]-x[E[:,1]];J=csr_matrix((np.c_[w,-w].ravel(),(np.repeat(np.arange(ne),6),np.c_[3*E[:,[0]]+[0,1,2],3*E[:,[1]]+[0,1,2]].ravel())),shape=(ne,nq));z=np.arange(na)
        U_=[csr_matrix((Na.ravel(),(np.repeat(z,3),(n3+4*z[:,None]+[0,1,2]).ravel())),shape=(na,nq)),J];be=[np.zeros(na),(1-(w*w).sum(1))/2]
        if len(Qk): U_.append(rows_(Qk,Qv,np.ones(len(Qk)),False));be.append(-((Na[Qk]*x[Qv]).sum(1)-ca[Qk]))
        if pin is not None: U_.append(csr_matrix(np.r_[pin[0].ravel(),np.zeros(nq-n3)][None]));be.append(np.array([pin[1]-(pin[0]*(x-P0)).sum()]))
        TT_=csr_matrix((np.r_[np.ones(na),-np.ones(na)],(np.r_[z,z],np.r_[np.full(na,nq-1),n3+4*na+z])),shape=(na,nq))
        rm_=np.maximum(rho,abs(x-P0));lo=np.r_[np.maximum(-dl,(P0-rm_-x).ravel()),np.tile([-3*dl]*3+[-1.],na)];hi=np.r_[np.minimum(dl,(P0+rm_-x).ravel()),np.tile([3*dl]*3+[1.],na)];lo=np.minimum(lo,hi)
        if FRZ is not None: lo[:n3][FRZ]=0;hi[:n3][FRZ]=0
        cost=np.zeros(nq);cost[-1]=-KT;cost[n3+4*na:-1]=-1/np_
        r=linprog(cost,A_ub=vstack([-rows_(Rk,Rv,Rs,True),TT_]).tocsr(),b_ub=np.r_[Rs*((Na[Rk]*x[Rv]).sum(1)-ca[Rk]),np.zeros(na)],A_eq=vstack(U_).tocsr(),b_eq=np.concatenate(be),bounds=np.c_[np.r_[lo,np.full(na+1,-1.)],np.r_[hi,np.full(na,cap),1.]],method=os.environ.get('LP','highs'))
        if r.x is None: dl*=2 if it<3 else .4;continue
        d=r.x[:n3].reshape(m,3);q=r.x[n3:n3+4*na].reshape(na,4);N2,c2=N.copy(),c.copy();Nn=Na+q[:,:3];l=np.linalg.norm(Nn,axis=1);N2[act]=Nn/l[:,None];c2[act]=(ca+q[:,3])/l;x2=newton(x+d)
        if not np.isfinite(x2).all(): dl*=.3;continue
        N2,c2=tidy(N2,c2,x2)
        p2,e2=per(x2,N2,c2);t2,new=merit(p2,e2)
        if new>cur+1e-13:
            small=small+1 if new-cur<1e-3*abs(cur) else 0;x,N,c,cur,t,p,e=x2,N2,c2,new,t2,p2,e2;dl=min(dl*1.6,rho/3)
            if small>=4:
                if RF and left and (goal is None or t<goal): x,N,c,t,cur,p,e,dl=again(x,N,c,t,cur,p,e,dl);small=0;left-=1;continue
                break
        else: dl*=.35
        if os.environ.get('WHY') and it%5==0: k=int(p.argmin());print(f'WHY step {it} {t:.1e} old {p[~NEWP].min():.1e} new {p[NEWP].min():.1e} dl {dl:.1e} {time.time()-t0:.0f}s',[[int(~FRZ[3*v]) for v in T[q]] for q in PR_[k][:2]],flush=True)
        if os.environ.get('LOG'): print(f'   {time.time()-T0:.0f}s step {it} worst {t:.2e} watched {na} trust {dl:.1e}',flush=True)
        if NEWP is not None:
            th=(th+[t]) if it else [t]
            if t<0 and it>=10 and t<.88*th[max(0,len(th)-7)]: break      # jammed: the overlap hardly shrinks any more
            if t>0 and goal is not None and p[NEWP].min()>goal and len(th)>3 and t<1.05*th[-4] and e.max()<1e-9: break      # the new one is clear, the rest no longer opens
        if dl<(1e-4 if RF and left else 1e-7)*rho:
            if RF and left: x,N,c,t,cur,p,e,dl=again(x,N,c,t,cur,p,e,dl);small=0;left-=1;continue
            break
        if goal is not None and (t>goal or (TARG is not None and (p>=TARG(goal)).all() and e.max()<1e-9)): break
    return t,x,N,c
TG=P0.copy()      # where easing leads: the folded place, or with TARGET=sheet the place a corner has there
if os.environ.get('TARGET'):
    D_t=json.load(open(os.environ['TARGET']));m_t={v:np.array(p) for v,p in zip(D_t['ids'],D_t['P'])}
    for k_t,v_t in enumerate(used):
        if int(v_t) in m_t: TG[k_t]=m_t[int(v_t)]
def draw(x,N,rho,A_,B_,tau,its=60,pin=None,stop=1.01,home=(),kd=1.):
    "draw corners A_ and B_ together until they are 1 apart, every margin kept above tau"
    goal=None;home=list(home);hw=1/max(len(home),1);far=lambda y:np.sqrt(((y[home]-TG[home])**2).sum(1)+1e-4);gap=lambda y:(kd*abs(np.linalg.norm(y[A_]-y[B_])-1) if A_ is not None else 0)+(hw*far(y).sum() if home else 0);hist=[gap(x)]
    c=np.zeros(np_);cap=float(os.environ.get('CAP','1'))*.3*rho/3;KT=float(os.environ.get('KT','3'));full=not os.environ.get('WATCH')
    for k,(a,b,sh,_) in enumerate(PR_): va=N[k]@x[T[a]].T;vb=N[k]@x[T[b]].T;c[k]=(va.min()+vb.max())/2 if not sh else N[k]@x[next(iter(sh))]
    dl=float(os.environ.get('DL','.1667'))*rho
    def per(x,N,c):
        s=rs*((N[rk]*x[rv]).sum(1)-c[rk]);p=np.full(np_,9.);np.minimum.at(p,rk,s);p=p if FRP is None else np.where(FRP,9.,p);return p,(np.where(FRP[qk],0.,abs((N[qk]*x[qv]).sum(1)-c[qk])) if len(qk) and FRP is not None else abs((N[qk]*x[qv]).sum(1)-c[qk]) if len(qk) else np.zeros(1))
    def merit(p,e): t=p.min()-e.max();return t,KT*t+np.minimum(p,cap).mean()
    if not os.environ.get('NOTIDY'): N,c=tidy(N,c,x)
    p,e=per(x,N,c);t,_=merit(p,e);tau=min(tau,.9*t);cur=-gap(x);small=0;t0=time.time();lim=float(os.environ.get('EACH','999'))
    for it in range(its):
        if time.time()-t0>lim: break
        need=np.zeros(np_,bool);need[p<cap+6*dl]=True;need[qk[e>1e-9]] = True
        if full: need[:]=True
        if FRZ is not None: need&=~FRP
        act=np.where(need)[0];na=len(act);loc=np.full(np_,-1);loc[act]=np.arange(na);a_=loc[rk]>=0;Rk,Rv,Rs=loc[rk[a_]],rv[a_],rs[a_];b_=loc[qk]>=0;Qk,Qv=loc[qk[b_]],qv[b_];Na,ca=N[act],c[act];nq=n3+5*na+1
        def rows_(kk,vv,ss,own):
            q=len(kk);r=np.arange(q);R=[np.repeat(r,3),np.repeat(r,3),r];C=[(3*vv[:,None]+[0,1,2]).ravel(),(n3+4*kk[:,None]+[0,1,2]).ravel(),n3+4*kk+3];D=[(ss[:,None]*Na[kk]).ravel(),(ss[:,None]*x[vv]).ravel(),-ss]
            if own: R.append(r);C.append(n3+4*na+kk);D.append(-np.ones(q))
            return csr_matrix((np.concatenate(D),(np.concatenate(R),np.concatenate(C))),shape=(q,nq))
        w=x[E[:,0]]-x[E[:,1]];J=csr_matrix((np.c_[w,-w].ravel(),(np.repeat(np.arange(ne),6),np.c_[3*E[:,[0]]+[0,1,2],3*E[:,[1]]+[0,1,2]].ravel())),shape=(ne,nq));z=np.arange(na)
        U_=[csr_matrix((Na.ravel(),(np.repeat(z,3),(n3+4*z[:,None]+[0,1,2]).ravel())),shape=(na,nq)),J];be=[np.zeros(na),(1-(w*w).sum(1))/2]
        if len(Qk): U_.append(rows_(Qk,Qv,np.ones(len(Qk)),False));be.append(-((Na[Qk]*x[Qv]).sum(1)-ca[Qk]))
        if pin is not None: U_.append(csr_matrix(np.r_[pin[0].ravel(),np.zeros(nq-n3)][None]));be.append(np.array([pin[1]-(pin[0]*(x-P0)).sum()]))
        TT_=csr_matrix((np.r_[np.ones(na),-np.ones(na)],(np.r_[z,z],np.r_[np.full(na,nq-1),n3+4*na+z])),shape=(na,nq))
        rm_=np.maximum(rho,abs(x-P0));lo=np.r_[np.maximum(-dl,(P0-rm_-x).ravel()),np.tile([-3*dl]*3+[-1.],na)];hi=np.r_[np.minimum(dl,(P0+rm_-x).ravel()),np.tile([3*dl]*3+[1.],na)];lo=np.minimum(lo,hi)
        if FRZ is not None: lo[:n3][FRZ]=0;hi[:n3][FRZ]=0
        cost=np.zeros(nq);cost[n3+4*na:-1]=-.3/np_;
        if A_ is not None: l_=np.linalg.norm(x[A_]-x[B_]);u=kd*(x[A_]-x[B_])/l_*np.clip((l_-1)/.03,-1,1);cost[3*A_:3*A_+3]+=u;cost[3*B_:3*B_+3]-=u
        if home: u=hw*(x[home]-TG[home])/far(x)[:,None];np.add.at(cost,(3*np.array(home)[:,None]+[0,1,2]).ravel(),u.ravel())
        r=linprog(cost,A_ub=vstack([-rows_(Rk,Rv,Rs,True),TT_]).tocsr(),b_ub=np.r_[Rs*((Na[Rk]*x[Rv]).sum(1)-ca[Rk]),np.zeros(na)],A_eq=vstack(U_).tocsr(),b_eq=np.concatenate(be),bounds=np.c_[np.r_[lo,np.full(na,-1.),tau],np.r_[hi,np.full(na,cap),1.]],method=os.environ.get('LP','highs'))
        if r.x is None: dl*=2 if it<3 else .4;continue
        d=r.x[:n3].reshape(m,3);q=r.x[n3:n3+4*na].reshape(na,4);N2,c2=N.copy(),c.copy();Nn=Na+q[:,:3];l=np.linalg.norm(Nn,axis=1);N2[act]=Nn/l[:,None];c2[act]=(ca+q[:,3])/l;x2=newton(x+d)
        if not np.isfinite(x2).all(): dl*=.3;continue
        N2,c2=tidy(N2,c2,x2)
        p2,e2=per(x2,N2,c2);t2,_=merit(p2,e2);new=-gap(x2) if t2>.3*tau and _exact(x2) else -9.
        if new>cur+1e-13:
            small=small+1 if new-cur<3e-4 else 0;hist.append(-new);x,N,c,cur,t,p,e=x2,N2,c2,new,t2,p2,e2;dl=min(dl*1.6,rho/3)
            if small>=6 or (not home and -cur<=stop): break
        else: dl*=.35
        if os.environ.get('LOG'): print(f'   {time.time()-T0:.0f}s step {it} worst {t:.2e} watched {na} trust {dl:.1e}',flush=True)
        if dl<1e-7*rho: break
        if goal is not None and t>goal: break
    return t,x,N,c,hist
def shrink(x,N,c,tau,secs_):
    "pull the open sheet towards the fold with every margin kept at tau"
    t1=time.time();rho=abs(x-P0).max();dl=rho/6;nn=nv;hist=[]
    s=rs*((N[rk]*x[rv]).sum(1)-c[rk])
    while time.time()-t1<secs_:
        w=x[E[:,0]]-x[E[:,1]];J=csr_matrix((np.c_[w,-w].ravel(),(np.repeat(np.arange(ne),6),np.c_[3*E[:,[0]]+[0,1,2],3*E[:,[1]]+[0,1,2]].ravel())),shape=(ne,nv))
        A=plane_rows(rk,rv,rs,N,x,False);a0=rs*((N[rk]*x[rv]).sum(1)-c[rk]);U_=[csr_matrix((N.ravel(),(np.repeat(np.arange(np_),3),(n3+4*np.arange(np_)[:,None]+[0,1,2]).ravel())),shape=(np_,nv)),J];be=[np.zeros(np_),(1-(w*w).sum(1))/2]
        if len(qk): U_.append(plane_rows(qk,qv,np.ones(len(qk)),N,x,False));be.append(-((N[qk]*x[qv]).sum(1)-c[qk]))
        I3=csr_matrix((np.ones(n3),(np.arange(n3),np.arange(n3))),shape=(n3,nv));R_=csr_matrix((np.ones(n3),(np.arange(n3),np.full(n3,nv-1))),shape=(n3,nv));d0=(x-P0).ravel()
        cost=np.zeros(nv);cost[-1]=1
        # turning a plane by q and moving a corner by d leaves an error q.d, so aim a little above tau
        r=linprog(cost,A_ub=vstack([-A,I3-R_,-I3-R_]).tocsr(),b_ub=np.r_[a0-tau,-d0,d0],A_eq=vstack(U_).tocsr(),b_eq=np.concatenate(be),bounds=np.c_[np.r_[np.full(n3,-dl),np.tile([-3*dl]*3+[-1.],np_),0],np.r_[np.full(n3,dl),np.tile([3*dl]*3+[1.],np_),9]],method='highs')
        ok=False
        if r.x is not None:
            d=r.x[:n3].reshape(m,3);q=r.x[n3:-1].reshape(np_,4);x2=newton(x+d);N2=N+q[:,:3];l=np.linalg.norm(N2,axis=1);N2/=l[:,None];c2=(c+q[:,3])/l
            if np.isfinite(x2).all():
                # best planes for the new corners: re-centre each margin
                s=rs*((N2[rk]*x2[rv]).sum(1)-c2[rk]);e_=abs((N2[qk]*x2[qv]).sum(1)-c2[qk]).max() if len(qk) else 0;r2=abs(x2-P0).max()
                if s.min()>.3*tau and e_<.05*tau+1e-12 and r2<rho-1e-12: ok=True
        if ok:
            gain=rho-r2;x,N,c,rho=x2,N2,c2,r2;dl=min(1.6*dl,rho/2);hist.append(gain)
            if len(hist)>12 and sum(hist[-6:])<2e-4*rho: break
        else: dl*=.35
        if dl<1e-6*rho: break
    return x,N,c,rho,len(hist)
def main():
    RH=float(os.environ.get('START','.9'));TAU=[float(z) for z in os.environ.get('TAU','1e-2,1e-3,1e-4,1e-5').split(',')];opened=0;cnt=0;rec=[];SH=float(os.environ.get('SH','8'))
    w=P0[E[:,0]]-P0[E[:,1]];J=np.zeros((ne,n3))
    for z in range(3): J[np.arange(ne),3*E[:,0]+z]=w[:,z];J[np.arange(ne),3*E[:,1]+z]=-w[:,z]
    Z_=np.linalg.svd(J)[2][np.linalg.matrix_rank(J,1e-9):].T;k_=Z_.shape[1]
    while time.time()-T0<secs:
        SV.set_phases([int(v*rnd.choice([-1,1])) for v in list(ordv.values())+list(rows)]);SV.solve();mo=set(SV.get_model());cnt+=1
        N=np.array([norm[over[fl[a]]]*(1 if lit(fl[a],fl[b]) in mo else -1) if cs is None else mid(cs) for a,b,sh,cs in PR_])
        sel=[(ix[rows[v][0]],ix[rows[v][1]],rows[v][2]) for v in rows if v in mo and rows[v][3]];Zr=Z_.reshape(m,3,k_);B=np.array([w_@(Zr[i_]-Zr[j_]) for i_,j_,w_ in sel])
        lp_=linprog(np.r_[np.zeros(k_),np.ones(len(sel))],A_ub=np.c_[-B,-np.eye(len(sel))],b_ub=-np.ones(len(sel)),bounds=[(-30,30)]*k_+[(0,None)]*len(sel),method='highs')
        u=(Z_@lp_.x[:k_]).reshape(m,3)+.3*(Z_@rnd.normal(size=k_)).reshape(m,3)*np.sqrt(m);u/=abs(u).max();x=newton(P0+RH*rnd.uniform(.3,.9)*u)
        if not np.isfinite(x).all() or abs(x-P0).max()>2*RH: continue
        t,x,N1,c1=climb(x,N.copy(),RH,40,2e-2)
        if t<=TAU[0]*.3 or crossing(x): continue
        opened+=1;row=[];st=[]
        for tau in TAU:
            x,N1,c1,rho,k2=shrink(x,N1,c1,tau,SH);row.append(rho);assert not crossing(x)
        rec.append((row,x))
        if row[-1]<=min(r[0][-1] for r in rec): json.dump({'P':x.tolist(),'T':T.tolist(),'rho':row,'fold':P0.tolist()},open('near_'+out,'w'))
        print(f'   {time.time()-T0:.0f}s order {cnt} open; distance from the fold at gaps {TAU}:',' '.join(f'{z:.4f}' for z in row),flush=True)
    b=min(rec,key=lambda r:r[0][-1])[0] if rec else None
    print(f'tried {cnt} orders, {opened} opened; closest to the fold',b and [round(z,5) for z in b],flush=True)
def planes(x):
    "widest separating plane for every pair, through the corner or edge they share"
    N=np.zeros((np_,3));c=np.zeros(np_)
    for k,(a,b,sh,_) in enumerate(PR_):
        A_=[v for v in T[a] if v not in sh];B_=[v for v in T[b] if v not in sh];o=x[next(iter(sh))] if sh else None;best=-1
        if sh:
            G_=np.array([x[v]-o for v in A_]+[o-x[v] for v in B_]);Q=[x[v]-o for v in list(sh)[1:]] or None
            if Q is not None:   # hinge: the plane through the edge halfway between the two faces
                e_=Q[0]/np.linalg.norm(Q[0]);p_=G_[0]-(G_[0]@e_)*e_;q_=-(G_[1]-(G_[1]@e_)*e_);z=p_/np.linalg.norm(p_)-q_/np.linalg.norm(q_);N[k]=z/np.linalg.norm(z);c[k]=N[k]@o;continue
            n_=G_.sum(0);n_/=np.linalg.norm(n_)
            for _ in range(8):   # maximise the smallest gap on the ball by linear programmes on a shrinking box
                r=linprog([0,0,0,-1],A_ub=np.c_[-G_,np.ones(len(G_))],b_ub=G_@n_,A_eq=[[*n_,0]],b_eq=[0],bounds=[(-.7**_*1.,.7**_*1.)]*3+[(None,None)],method='highs');n2=n_+r.x[:3];n2/=np.linalg.norm(n2)
                if (G_@n2).min()>(G_@n_).min()+1e-12: n_=n2
            N[k]=n_;c[k]=n_@o
        else:
            import scipy.optimize as so
            p,q=x[T[a]],x[T[b]];M=np.c_[p.T,-q.T];w=np.ones(6)/3     # nearest points of the two triangles by Frank-Wolfe with away steps replaced by a small QP
            r=so.minimize(lambda w:((M@w)**2).sum(),w,jac=lambda w:2*M.T@(M@w),bounds=[(0,1)]*6,constraints=[{'type':'eq','fun':lambda w:np.array([w[:3].sum()-1,w[3:].sum()-1]),'jac':lambda w:np.array([[1.,1,1,0,0,0],[0,0,0,1,1,1]])}],method='SLSQP',options={'ftol':1e-16,'maxiter':100});d=M@r.x;d/=np.linalg.norm(d);N[k]=d;c[k]=((p@d).min()+(q@d).max())/2
    return N,c
def align(x):
    a=x-x.mean(0);b=P0-P0.mean(0);U1,_,V1=np.linalg.svd(a.T@b);out_=[]
    y=a@(U1@V1)+P0.mean(0);return y,np.sqrt(((y-P0)**2).sum(1).mean())
def copies(path):
    "every way the patch sits in a finished sheet, both hands"
    D=json.load(open(path));X=np.array(D['P'],float);TT=[tuple(map(int,t)) for t in D['T']];nx={}
    for a,b,c in TT:
        for p,q,r in ((a,b,c),(b,c,a),(c,a,b)): nx[p,q]=r
    if any(True for _ in ()): pass
    TL=[tuple(t) for t in T];pe={}
    for f,(a,b,c) in enumerate(TL):
        for p,q,r in ((a,b,c),(b,c,a),(c,a,b)): pe[p,q]=(r,f)
    ordr=[];seen={0};q_=[0]
    for f in q_:
        a,b,c=TL[f]
        for p,q in ((a,b),(b,c),(c,a)):
            if (q,p) in pe and pe[q,p][1] not in seen: seen.add(pe[q,p][1]);q_.append(pe[q,p][1]);ordr.append((q,p,pe[q,p][0]))
    assert len(seen)==len(TL);a,b,c=TL[0];res=[]
    for hand in (0,1):
        nn=nx if not hand else {(q,p):r for (p,q),r in nx.items()}
        for (p,q),r in nn.items():
            mp={a:p,b:q,c:r};good=True
            for i_,j_,k_ in ordr:
                w=nn.get((mp[i_],mp[j_]))
                if w is None or mp.setdefault(k_,w)!=w: good=False;break
            if good: res.append(align(X[[mp[v] for v in range(m)]]))
    return res
def frm(paths):
    C_=[c for p in paths for c in copies(p)];C_.sort(key=lambda t:t[1]);print(len(C_),'open copies, root-mean-square distance from the fold',round(C_[0][1],3),'to',round(C_[-1][1],3),f'{time.time()-T0:.0f}s',flush=True)
    TAU=[float(z) for z in os.environ.get('TAU','3e-3,1e-3,1e-4,1e-5').split(',')];SH=float(os.environ.get('SH','10'));rec=[];K=int(os.environ.get('PART','0'));NP=int(os.environ.get('PARTS','1'));bad=0
    for z,(x,_) in enumerate(C_[K::NP]):
        if time.time()-T0>secs: break
        if crossing(x): bad+=1;continue
        N,c=planes(x);s=rs*((N[rk]*x[rv]).sum(1)-c[rk]);r0_=abs(x-P0).max()
        if s.min()<=0: bad+=1;continue
        row=[r0_];tr=[]
        for tau in TAU:
            t1=min(tau,s.min()*.9);x,N,c,rho,k2=shrink(x,N,c,t1,SH);s=rs*((N[rk]*x[rv]).sum(1)-c[rk]);row.append(rho);tr.append(k2)
        assert not crossing(x);rec.append(row)
        if row[-1]<=min(r[-1] for r in rec): json.dump({'P':x.tolist(),'T':T.tolist(),'rho':row,'fold':P0.tolist()},open('near_'+out,'w'))
        print(f'   {time.time()-T0:.0f}s copy {K+NP*z}: farthest corner from the fold {row[0]:.2f} ->',' '.join(f'{q:.4f}' for q in row[1:]),'steps',tr,flush=True)
    b=min(rec,key=lambda r:r[-1]) if rec else None;print(f'{len(rec)} pulled in, {bad} unusable; closest',b and [round(q,4) for q in b],flush=True)
def realised(x):
    "order of the layers over each base face in the finished sheet: compare heights along the face normal where the two triangles overlap"
    od={}
    for bf,ks in fib.items():
        nn=norm[bf]
        for a,b in itertools.combinations(ks,2):
            p,q=x[[ix[cor[a][c]] for c in bf]],x[[ix[cor[b][c]] for c in bf]];na=np.cross(p[1]-p[0],p[2]-p[0]);nb_=np.cross(q[1]-q[0],q[2]-q[0]);c=(p.mean(0)+q.mean(0))/2
            ha=((p[0]-c)@na)/(nn@na);hb=((q[0]-c)@nb_)/(nn@nb_);od[a,b]=ha>hb
    return od
def nestedpairs(od):
    up=lambda a,b:od[a,b] if (a,b) in od else not od[b,a];z=0
    for bf,ks in fib.items():
        for bc in bf:
            by=collections.defaultdict(list)
            for k in ks: by[cor[k][bc]].append(k)
            for i_,j_ in itertools.combinations(by,2): z+=len({up(a,c) for a in by[i_] for c in by[j_]})>1
    return z
FOUND={};OPEN=[]
def pinned():
    NEEDN=int(os.environ.get('NEEDN','0'));EPS=[float(z) for z in os.environ.get('EPS','.1,.03,.01').split(',')];cnt=0;ts=[];won=[];bestz=0;hit=0
    w=P0[E[:,0]]-P0[E[:,1]];J=np.zeros((ne,n3))
    for z in range(3): J[np.arange(ne),3*E[:,0]+z]=w[:,z];J[np.arange(ne),3*E[:,1]+z]=-w[:,z]
    RIG=[np.tile(v,(m,1)) for v in np.eye(3)]+[np.cross(np.tile(v,(m,1)),P0-P0.mean(0)) for v in np.eye(3)]
    Z_=np.linalg.svd(np.vstack([J]+[r.ravel()[None] for r in RIG]))[2][np.linalg.matrix_rank(J,1e-9)+6:].T;k_=Z_.shape[1];Zr=Z_.reshape(m,3,k_)
    while time.time()-T0<secs:
        SV.set_phases([int(v*rnd.choice([-1,1])) for v in list(ordv.values())+list(rows)]);
        if not SV.solve(): print('no more orders');break
        if os.environ.get('ORDER'):
            oo=[lit(*p) for p in map(tuple,json.load(open(os.environ['ORDER']))['order'])];assert SV.solve(assumptions=oo)
        if os.environ.get('ORDERS'):
            if cnt==0: LIST=sorted(json.load(open(os.environ['ORDERS'])),key=lambda o:len(o[1]))[int(os.environ.get('PART','0'))::int(os.environ.get('PARTS','1'))];print(len(LIST),'orders listed')
            if cnt>=len(LIST): print('list finished');break
            assert SV.solve(assumptions=[lit(*p) for p in LIST[cnt][0]])
        mo=set(SV.get_model());cnt+=1
        val={v:v in mo for v in range(1,top+1)}
        for M_,L_ in mixL.items(): val[M_]=len({val[abs(l)]==(l>0) for l in L_})>1
        real=sum(val[M_] for M_ in mixL)
        if NEEDN and real==0: SV.add_clause([-v if val[v] else v for v in ordv.values()]);cnt-=1;continue
        opts=[]
        for c in clauses:
            if any(abs(l) not in rows and val[abs(l)]==(l>0) for l in c): continue
            a_=[l for l in c if l in rows]
            if a_: opts.append(a_)
        single={a_[0] for a_ in opts if len(a_)==1};many=[a_ for a_ in opts if len(a_)>1 and not single&set(a_)];pick_=[a_[rnd.integers(len(a_))] for a_ in many];allv=sorted(single|{v for a_ in many for v in a_});pos_={v:k for k,v in enumerate(allv)}
        BA=np.array([rows[v][2]@(Zr[ix[rows[v][0]]]-Zr[ix[rows[v][1]]]) for v in allv]);RA=np.array([rows[v][3] for v in allv],float);bestu=None
        for rep in range(6):
            sel=sorted({pos_[v] for v in single}|{pos_[v] for v in pick_});B,r1=BA[sel],RA[sel];q=len(sel)
            # weak conditions first: how far must some be broken, then as many real gaps as possible
            lp_=linprog(np.r_[np.zeros(k_),-r1*rnd.uniform(.5,1,q),np.full(q,20.)],A_ub=np.c_[-B,np.diag(r1),-np.eye(q)],b_ub=np.zeros(q),bounds=[(-30,30)]*k_+[(0,1)]*q+[(0,None)]*q,method='highs')
            y=lp_.x[:k_];g_=BA@y;val_=(lp_.fun,)
            if bestu is None or lp_.fun<bestu[0]-1e-9: bestu=(lp_.fun,y,B,r1)
            elif rep>2: break
            pick_=[max(a_,key=lambda v:g_[pos_[v]]+1e-3*rnd.random()) for a_ in many]
        y,B,r1=bestu[1:];u=(Z_@y).reshape(m,3);mx=abs(u).max()
        if mx<1e-6: ts.append(-9);continue
        lp_.x[:k_]=y
        if os.environ.get('MOTION'):
            D_=json.load(open(os.environ['MOTION']));assert [int(v) for v in D_['ids']]==[int(v) for v in used];u=np.array(D_['P'])-P0;mx=abs(u).max()
        u/=mx;zero=int(((B@lp_.x[:k_]/mx<1e-7)&(r1>0)).sum())
        N=[]
        for a,b,sh,cs in PR_:
            if cs is None: N.append(norm[over[fl[a]]]*(1 if lit(fl[a],fl[b]) in mo else -1));continue
            va,vb=T[a],T[b];bs={img[used[v]]:v for v in vb};vv=[(v,bs[img[used[v]]]) for v in va if img[used[v]] in bs and bs[img[used[v]]]!=v];op=cs+[mid(cs)]
            N.append(max(op,key=lambda t:(min((t@(u[i_]-u[j_]) for i_,j_ in vv),default=0),t@mid(cs))))
        N=np.array(N);row=[]
        for eps in EPS:
            x=newton(P0+eps*u+(eps*eps*np.array(D_['w'])/abs(np.array(D_['u'])).max()**2 if os.environ.get('SEC') else 0))
            if not np.isfinite(x).all(): break
            t,x,N1,c1=climb(x,N.copy(),3*eps,int(os.environ.get('ITS','14')),1e-3*eps*eps if len(row) and row[-1]<=0 else None,pin=(u,eps*(u*u).sum()));row.append(t)
            if t<=1e-9: break
            cr=crossing(x)
            if cr: row[-1]=-1;break
            if row[-1]>FOUND.get(eps,(0,))[0]:
                FOUND[eps]=(row[-1],cnt,nestedpairs(realised(x)),float(abs(x-P0).max()));json.dump({'P':x.tolist(),'T':T.tolist(),'fold':P0.tolist(),'t':row[-1],'N':N1.tolist(),'c':c1.tolist(),'order':cnt},open(f'open_{eps}_{out}','w'))
            if eps==EPS[0]: OPEN.append((cnt,row[-1]))
            if eps==EPS[-1] or len(row)==len(EPS): 
                od=realised(x);hit+=1;won.append((zero,row,abs(x-P0).max(),real,sum((lit(a,b) in mo)!=v for (a,b),v in od.items()),nestedpairs(od)))
                if hit==1 or row[-1]>max(r[1][-1] for r in won[:-1]): json.dump({'P':x.tolist(),'T':T.tolist(),'eps':EPS,'t':row},open('near_'+out,'w'))
        ts.append(row[0] if row else -9)
    a=np.array(ts);print('sheets by nested pairs really present',dict(collections.Counter(r[5] for r in won)));print(f'orders tried {cnt}; no motion at all {int((a==-9).sum())}; opened {hit}; best margin at the first size {a.max():.1e}',flush=True)
    print('open at each size (margin, order, nested pairs, farthest corner moved)',FOUND,'; orders open at the first size',len(OPEN),OPEN[:8])
    for z in sorted(won,key=lambda r:(-r[5],r[4],-r[1][-1]))[:4]: print('   gaps closed to first order',z[0],'nested asked',z[3],'layer pairs that swapped',z[4],'nested in the sheet',z[5],'margins',' '.join(f'{q:.1e}' for q in z[1]),f'moved {z[2]:.3f}')
def pull(path):
    D=json.load(open(path));x=np.array(D['P']);N=np.array(D['N']);c=np.array(D['c']);print('start',f"{abs(x-P0).max():.4f} margin {D['t']:.1e} nested {nestedpairs(realised(x))}")
    o0=realised(x);t_=D['t']
    for f_ in (.9,.3,.1,.03,.01,.003,.001):
        x,N,c,rho,k2=shrink(x,N,c,t_*f_,float(os.environ.get('SH','9')));cr=crossing(x);o1=realised(x)
        print(f'gap kept {t_*f_:.1e}: farthest corner {rho:.5f} from the fold, steps {k2}, crossings {len(cr)}, order changes {sum(o0[k]!=o1[k] for k in o0)}',flush=True)
        if cr: break
        json.dump({'P':x.tolist(),'T':T.tolist(),'rho':rho},open('pulled_'+out,'w'))
if os.environ.get('PULL'): pull(os.environ['PULL'])
elif os.environ.get('SHEETS'): frm(os.environ['SHEETS'].split(','))
elif os.environ.get('START'): main()
else: pinned()
