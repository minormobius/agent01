"""(warm-started flips guided by the clash certificate)
First-order motion separating every pair of layers that meet over a base face, edge or corner, by local repair.   repair.py BASE CENTRE RADIUS SECONDS OUT SEED"""
exec(open('foldlib.py').read())
sys.path.insert(0,__import__('os').environ['SEVEN_LAB'])
from geom import Mesh
from scipy.sparse import csr_matrix,hstack
from scipy.sparse.linalg import splu
T=[f[:3] for f in faces.values()];M=Mesh(T,n);E=M.E;m=len(E);out=sys.argv[5];T0=time.time();Q=60.
R_=np.repeat(np.arange(m),6);C_=np.c_[3*E[:,[0]]+[0,1,2],3*E[:,[1]]+[0,1,2]].ravel()
jac=lambda w: coo_matrix((np.c_[w,-w].ravel(),(R_,C_)),shape=(m,3*n)).tocsr()
par={}
def find(x):
    path_=[];y=x
    while par[y][0]!=y: path_.append(y);y=par[y][0]
    t=1
    for z in reversed(path_): t*=par[z][1];par[z]=(y,t)
    return y,(par[x][1] if path_ else 1)
def join(x,y,s):
    a,sa=find(x);b,sb=find(y)
    if a!=b: par[a]=(b,sa*s*sb)
    else: assert sa*sb==s,'conflict'
cor={k:{img[i]:i,img[j]:j,img[l]:l} for k,(i,j,l,s) in faces.items()}; over={k:bf for bf,ks in fib.items() for k in ks}
norm={}
for bf in fib:
    c=[pos(x) for x in bf];v=np.cross(c[1]-c[0],c[2]-c[0]);norm[bf]=v*np.sign(v[2])/np.linalg.norm(v)
def key(a,b,bf):
    k,s=((a,b,bf),1) if a<b else ((b,a,bf),-1); par.setdefault(k,(k,1)); return k,s
def rel(a,b,bf): return [key(cor[a][x],cor[b][x],bf) for x in bf if cor[a][x]!=cor[b][x]]
def nb(f,e):
    x,y=(cor[f][c] for c in e); g=[edge[p][1] for p in ((x,y),(y,x)) if p in edge]; g=[h for h in g if h!=f]; return g[0] if g else None
NF=json.load(open(f'nest_{path[:-5]}_{centre}_{rad}{os.environ.get("TAG","")}.json'));above={tuple(p) for p in NF['order']};up=lambda a,b:(a,b) in above
PKx=collections.defaultdict(set);PK={};NEST=[]
for x,y,bf in NF['nested']:
    bf=frozenset((q_[0],tuple(q_[1])) for q_ in bf);ks=fib[bf];hv=lambda t:[k for k in ks if t in cor[k].values()]
    def bracket(o,i):
        "the tightest pair of layers at o with a layer at i between them, a pair joined along an edge first"
        L_=[]
        for a,b in itertools.combinations(hv(o),2):
            for c in hv(i):
                if i in cor[a].values() or i in cor[b].values() or o in cor[c].values(): continue
                if up(a,c)==up(c,b): L_.append((-sum(cor[a][c_]==cor[b][c_] for c_ in bf),sum(up(a,k)==up(k,b) for k in ks if k not in (a,b)),(a,b) if up(a,b) else (b,a)))
        return min(L_)[2] if L_ else None
    q_=bracket(x,y);o,i_=(x,y) if q_ else (y,x);q_=q_ or bracket(y,x);assert q_
    PKx[o,bf].add((i_,q_))
for (o,bf),I in PKx.items():
    nn=norm[bf];bc=next(c for c in bf if o in [cor[k].get(c) for k in fib[bf]])
    for i_,(a,b) in I:
        shr=[c for c in bf if cor[a][c]==cor[b][c]];print('nested: corner',i_,'inside the fold at',o,'edge' if len(shr)==2 else 'corner only',flush=True)
        if len(shr)==2: t=pos(shr[1])-pos(shr[0]);inn=np.cross(nn,t);third_=next(c for c in bf if c not in shr);inn*=np.sign(inn@(pos(third_)-pos(shr[0])))
        else:   # joined at the corner only: the mouth opens on one side or the other of the triangle's cone, OPT picks which (bit by bit)
            oc=[c for c in bf if c!=bc];q2=oc[(int(os.environ.get('OPT','0'))>>len(NEST))&1];t=pos(q2)-pos(bc);inn=np.cross(nn,t);inn*=np.sign(inn@(pos(next(c for c in oc if c!=q2))-pos(bc)));print('CORNERONLY')
        NEST.append((o,i_,bf,a,b,inn/np.linalg.norm(inn)))
    ins=[i_ for i_,_ in I]
    for i_ in ins: PK[min(o,i_),max(o,i_),bf]=1
    for p,q_ in itertools.combinations(ins,2): PK[min(p,q_),max(p,q_),bf]=1
def relp(a,b,bf): return [t for t in rel(a,b,bf) if t[0] not in PK]
SG={}
for bf,ks in fib.items():
    for a,b in itertools.combinations(ks,2):
        r=relp(a,b,bf)
        if not r: print('no strict comparison left for a pair');continue
        for (k,s_),(k2,s2) in zip(r,r[1:]): join(k,k2,s_*s2)
        SG[r[0][0]]=(1 if up(a,b) else -1)*r[0][1]
    for e in itertools.combinations(bf,2):
        N_={f:nb(f,e) for f in ks}; thr=[f for f in ks if N_[f] is not None and over[N_[f]]!=bf]
        for a,b in itertools.combinations(thr,2):
            p,q_=relp(a,b,bf),relp(N_[a],N_[b],over[N_[a]])
            if p and q_: join(p[0][0],q_[0][0],p[0][1]*q_[0][1])
for k in PK: par.pop(k,None)
cls=sorted({find(k)[0] for k in par},key=str); ci={c:i for i,c in enumerate(cls)}
W0=P[E[:,0]]-P[E[:,1]]
def separators(fa,fb):
    "planes through the shared base corners with base face A on the + side and base face B on the - side, extreme ones"
    A_=[pos(x) for x in fa];B_=[pos(x) for x in fb];sh=[x for x in fa if x in fb];o=pos(sh[0]);g=[p-o for x,p in zip(fa,A_) if x not in sh]+[o-p for x,p in zip(fb,B_) if x not in sh];L0=[pos(x)-o for x in sh[1:]];c=[]
    for a,b in itertools.combinations(g+L0,2):
        if L0 and not (a is L0[0] or b is L0[0]): continue
        v=np.cross(a,b);l=np.linalg.norm(v)
        if l<1e-9: continue
        for t in (v/l,-v/l):
            if min(t@y for y in g)>-1e-9 and all(abs(t@y)<1e-9 for y in L0) and not any(np.allclose(t,y) for y in c): c.append(t)
    return sh,c
def crosspairs(x):
    "all pairs of faces, sharing no corner or one, where an edge of one passes through the other"
    Ta=np.array(T);bad=set();cen=x[Ta].mean(1)
    from scipy.spatial import cKDTree
    pr=cKDTree(cen).query_pairs(1.1548,output_type='ndarray');a_,b_=pr[:,0],pr[:,1];ns=(Ta[a_][:,:,None]==Ta[b_][:,None,:]).sum((1,2));pr=pr[ns<2]
    for A_,B_ in ((pr[:,0],pr[:,1]),(pr[:,1],pr[:,0])):
        t=x[Ta[B_]];nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
        for i in range(3):
            p,q=Ta[A_][:,i],Ta[A_][:,(i+1)%3];free=(Ta[B_]!=p[:,None]).all(1)&(Ta[B_]!=q[:,None]).all(1);p,q=x[p],x[q]
            sp=((p-t[:,0])*nn).sum(1);sq=((q-t[:,0])*nn).sum(1);cand=free&(sp*sq<=0)&(sp!=sq)
            with np.errstate(all='ignore'): h=p+(sp/(sp-sq))[:,None]*(q-p)
            ok=cand
            for j in range(3): ok=ok&((np.cross(t[:,(j+1)%3]-t[:,j],h-t[:,j])*nn).sum(1)>=-1e-15)
            for z in np.where(ok)[0]: bad.add((min(A_[z],B_[z]),max(A_[z],B_[z])))
    return bad
def heights(x):
    out=[];grp=collections.defaultdict(list)
    for t in NEST: grp[t[0],t[2]].append(t)
    for (o,bf),L_ in grp.items():
        nn=norm[bf]
        def hgt(f,q_): p=x[[cor[f][c] for c in bf]];v=np.cross(p[1]-p[0],p[2]-p[0]);return -((q_-p[0])@v)/(nn@v)
        fc=lambda i_:next(k for k in fib[bf] if i_ in cor[k].values());L_=sorted(L_,key=lambda t:sum(up(fc(s_[1]),fc(t[1])) for s_ in L_ if s_ is not t))
        for r_,(o,i_,_,a,b,inn) in enumerate(L_): ha,hb=hgt(a,x[i_]),hgt(b,x[i_]);out.append((o,i_,nn,ha+(hb-ha)*(r_+1)/(len(L_)+1),ha-hb))
    return out
def build(u,eps):
    x=P+eps*u
    for it in range(40):
        w=x[E[:,0]]-x[E[:,1]];g=(1-(w*w).sum(1))/2;J=jac(w);h=heights(x) if NEST else []
        if h: J=vstack([J,coo_matrix((np.concatenate([np.r_[-t[2],t[2]] for t in h]),(np.repeat(range(len(h)),6),np.concatenate([[3*t[0],3*t[0]+1,3*t[0]+2,3*t[1],3*t[1]+1,3*t[1]+2] for t in h]))),shape=(len(h),3*n))]).tocsr();g=np.r_[g,[t[3] for t in h]]
        if abs(g).max()<1e-14: break
        k=len(g);S=(J@J.T).tocsc()+1e-13*coo_matrix((np.ones(k),(range(k),range(k))),shape=(k,k)).tocsc();x=x+(J.T@splu(S).solve(g)).reshape(n,3)
    if NEST: print('   mouths of the nested folds',' '.join(f'{t[4]:.1e}' for t in heights(x)),'residual',f'{abs(g).max():.0e}')
    return x
CMAX=int(os.environ.get('CMAX','8'));PR=float(os.environ.get('PR','10'));NEW=int(sys.argv[8]) if len(sys.argv)>8 else 60;TRY=int(sys.argv[9]) if len(sys.argv)>9 else 4;rng=np.random.default_rng(int(sys.argv[6]));U=float(sys.argv[7]) if len(sys.argv)>7 else 300.
from scipy.sparse import vstack
nq=sorted(PK,key=str);Jm=vstack([jac(W0)]+([coo_matrix((np.concatenate([np.r_[norm[bf],-norm[bf]] for _,_,bf in nq]),(np.repeat(range(len(nq)),6),np.concatenate([[3*a,3*a+1,3*a+2,3*b,3*b+1,3*b+2] for a,b,_ in nq]))),shape=(len(nq),3*n))] if nq else [])).tocsr();meq=Jm.shape[0]
# rows for layers over the same base face, one sign per class
SF=[(a,b,ci[find((a,b,bf))[0]],norm[bf]*find((a,b,bf))[1]) for (a,b,bf) in par];sa,sb,sc=(np.array([r[q_] for r in SF]) for q_ in range(3));sn=np.array([r[3] for r in SF])
# every other pair: base faces that share an edge or a corner
bfs=list(fib);bl=[tuple(b) for b in bfs];byv=collections.defaultdict(list)
for q_,b in enumerate(bl):
    for x in b: byv[x].append(q_)
nbp=sorted({(a,b) for l in byv.values() for a,b in itertools.combinations(l,2)});PA=[];SEP=[]
for a,b in nbp:
    sh,cs=separators(bl[a],bl[b]);g=len(SEP);assert 0<len(cs)<=8,(len(cs));SEP.append(np.array(cs+[cs[0]]*(8-len(cs))))
    ea={tuple(cor[f][x] for x in sh) for f in fib[bfs[a]]};eb={tuple(cor[f][x] for x in sh) for f in fib[bfs[b]]}
    for p in ea:
        for q_ in eb:
            v=[(i,j) for i,j in zip(p,q_) if i!=j]
            if v: PA.append((*v[0],*v[-1],g))
PA=np.array(PA);SEP=np.array(SEP);print(len(SF),'sector rows,',len(cls),'classes,',len(PA),'edge and corner pairs',f'{time.time()-T0:.0f}s',flush=True)
def seps(u):
    S=SEP[PA[:,4]];return np.minimum(np.einsum('ij,ikj->ik',u[PA[:,0]]-u[PA[:,1]],S),np.einsum('ij,ikj->ik',u[PA[:,2]]-u[PA[:,3]],S))
def solve(sign,ch,hotp,hotc,tl,obj=True):
    "sign[c]=0/1, ch: pair -> plane. hotp, hotc: pairs and classes left free"
    r,c,v,lo=[],[],[],[];nr=0;hotc=list(hotc);hc={x:3*n+z for z,x in enumerate(hotc)};nv=3*n+len(hotc)
    def add(i,j,nn,extra,l):
        nonlocal nr
        for q_ in range(3): r.extend((nr,nr));c.extend((3*i+q_,3*j+q_));v.extend((nn[q_],-nn[q_]))
        for a,b in extra: r.append(nr);c.append(a);v.append(b)
        lo.append(l);nr+=1
    B=4*U;sl=[];later=[]
    ks_={}
    for w_ in (WS if not hc else WS|{w_ for k in hc for w_ in rowsof[k][:400]}):
        a,b,k,nn=SF[w_]
        if k not in ks_: ks_[k]=nv;nv+=1
        if k in hc: add(a,b,nn,[(hc[k],-B),(ks_[k],1.)],1-B);add(a,b,-nn,[(hc[k],B),(ks_[k],1.)],1)
        else: add(a,b,nn if sign[k] else -nn,[(ks_[k],1.)],1)
    for o,i_,bf,a,b,inn in NEST: add(i_,o,inn,[],1)
    pick=[]
    for p,j in ch.items():
        a,b,a2,b2,g=PA[p];s_=nv;nv+=1;sl.append((p,s_))
        opts=[(j,None)] 
        if p in hotp:
            opts=[]
            for j2 in range(8):
                if j2 and np.array_equal(SEP[g,j2],SEP[g,0]): break
                opts.append((j2,nv));nv+=1
            pick.append([z for _,z in opts])
        for j2,z in opts:
            for x,y in {(a,b),(a2,b2)}: add(x,y,SEP[g,j2],[(s_,1.)]+([(z,-B)] if z is not None else []),1-B if z is not None else 1)
    for zs in pick:
        for z in zs: r.append(nr);c.append(z);v.append(1.)
        lo.append(1);nr+=1
    isb=np.zeros(nv);isb[3*n:3*n+len(hotc)]=1
    for zs in pick: isb[zs]=1
    cost=np.zeros(nv);cost[[s_ for _,s_ in sl]]=1;cost[list(ks_.values())]=3
    lb=np.r_[-np.full(3*n,U),np.zeros(nv-3*n)];ub=np.r_[np.full(3*n,U),np.full(nv-3*n,np.inf)];ub[isb==1]=1
    Mx=coo_matrix((v,(r,c)),shape=(nr,nv)).tocsr();Me=hstack([Jm,csr_matrix((meq,nv-3*n))]).tocsr()
    res=milp(cost,constraints=[LinearConstraint(Mx,lo,np.inf),LinearConstraint(Me,0,0)],bounds=Bounds(lb,ub),integrality=isb,options={'time_limit':tl,'mip_rel_gap':.05})
    if res.x is None: return None
    x=res.x;sg=sign.copy()
    for k,z in hc.items(): sg[k]=round(x[z])
    return x[:3*n].reshape(n,3),sg,{p:x[s_] for p,s_ in sl},res.fun,{k:x[z] for k,z in ks_.items()}
rowsof=collections.defaultdict(list);idx={}
for w_,(a,b,k,_) in enumerate(SF): rowsof[k].append(w_)
for w_,(a,b,bf) in enumerate(par): idx[a,b,bf]=w_
sign=np.zeros(len(cls),int)
for k,v_ in SG.items(): c_,s_=find(k);sign[ci[c_]]=int(v_*s_>0)
WS=set()
for bf,ks in fib.items():
    o=sorted(ks,key=lambda a:sum(up(b,a) for b in ks if b!=a))
    for a,b in list(zip(o,o[1:]))+list(zip(o,o[2:])): WS|={idx[t[0]] for t in relp(a,b,bf)}
print('watched sector rows',len(WS),flush=True);u=None

import highspy
TS=set();h=highspy.Highs();h.setOptionValue('output_flag',False);h.setOptionValue('threads',1);inf=highspy.kHighsInf
lp=highspy.HighsLp();nc=3*n+len(cls);A0=hstack([Jm,csr_matrix((meq,len(cls)))]).tocsr()
lp.num_col_=nc;lp.num_row_=meq;lp.col_cost_=np.r_[np.zeros(3*n),np.full(len(cls),3.)];lp.col_lower_=np.r_[-np.full(3*n,U),np.zeros(len(cls))];lp.col_upper_=np.r_[np.full(3*n,U),np.full(len(cls),inf)]
lp.row_lower_=np.zeros(meq);lp.row_upper_=np.zeros(meq);lp.a_matrix_.format_=highspy.MatrixFormat.kRowwise;lp.a_matrix_.start_=A0.indptr;lp.a_matrix_.index_=A0.indices;lp.a_matrix_.value_=A0.data;h.passModel(lp)
nrow=meq;own={}   # row -> ('c',class) or ('p',pair,option)
rowc=collections.defaultdict(list);rowp={};ch={};inWS=set()
def addrow(cols,vals,lo,hi):
    global nrow
    h.addRow(lo,hi,len(cols),np.array(cols,dtype=np.int32),np.array(vals,float));nrow+=1;return nrow-1
c3=lambda i,j:[3*i,3*i+1,3*i+2,3*j,3*j+1,3*j+2]
def cb(k,which): return (1.,inf) if (sign[k]==1)==(which==0) else (-inf,inf)
def addsector(w_):
    if w_ in inWS: return
    inWS.add(w_);a,b,k,nn=SF[w_];z=3*n+k
    for wh,sg in ((0,1),(1,-1)):
        r_=addrow(c3(a,b)+[z],[*(sg*nn),*(-sg*nn),1.],*cb(k,wh));rowc[k].append((r_,wh));own[r_]=('c',k)
def setclass(k,v):
    sign[k]=v
    for r_,wh in rowc[k]: h.changeRowBounds(r_,*cb(k,wh))
def addpair(p,j):
    global nc
    a,b,a2,b2,g=PA[p];h.addCol(1.,0.,inf,0,np.array([],dtype=np.int32),np.array([]));z=nc;nc+=1;R={}
    for j2 in range(8):
        if j2 and np.array_equal(SEP[g,j2],SEP[g,0]): break
        t=SEP[g,j2];R[j2]=[addrow(c3(x,y)+[z],[*t,*(-t),1.],*((1.,inf) if j2==j else (-inf,inf))) for x,y in {(a,b),(a2,b2)}]
        for r_ in R[j2]: own[r_]=('p',p)
    rowp[p]=(z,R);ch[p]=j
def setpair(p,j):
    for r_ in rowp[p][1][ch[p]]: h.changeRowBounds(r_,-inf,inf)
    ch[p]=j
    for r_ in rowp[p][1][j]: h.changeRowBounds(r_,1.,inf)
def run(tl=None):
    h.setOptionValue('time_limit',(h.getRunTime()+tl) if tl else inf);h.run();ok=h.getModelStatus()==highspy.HighsModelStatus.kOptimal
    return h.getInfo().objective_function_value if ok else np.inf
for w_ in sorted(WS): addsector(w_)
nr1=nrow
for o,i_,bf,a,b,inn in NEST: addrow(c3(i_,o),[*inn,*(-inn)],1.,inf)
from pysat.solvers import Solver
SV=Solver(name='cadical153' if False else 'g4');top=len(cls);aux={}
def lit(a,b):   # a above b, as a class sign where one exists
    global top
    r_=relp(a,b,over[a])
    if r_: k,s_=r_[0];c_,t_=find(k);return (ci[c_]+1)*s_*t_
    k=(min(a,b),max(a,b))
    if k not in aux: top+=1;aux[k]=top
    return aux[k]*(1 if a<b else -1)
cl=set()
def clause(*q_):
    q_=frozenset(q_)
    if any(-x in q_ for x in q_) or q_ in cl: return
    cl.add(q_);SV.add_clause(list(q_))
for bf,ks in fib.items():
    LT={(a,b):lit(a,b) for a in ks for b in ks if a!=b}
    for i,j,k in itertools.combinations(ks,3): q_=[LT[i,j],LT[j,k],LT[k,i]];clause(*q_);clause(*[-e for e in q_])
    for e in itertools.combinations(bf,2):
        N_={f_:nb(f_,e) for f_ in ks};thr=[f_ for f_ in ks if N_[f_] is not None and over[N_[f_]]!=bf];fo=[(f_,N_[f_]) for f_ in ks if N_[f_] is not None and over[N_[f_]]==bf and f_<N_[f_]]
        for a,b in itertools.combinations(thr,2):
            p,q_=LT[a,b],lit(N_[a],N_[b]);clause(-p,q_);clause(p,-q_)
        for a,b in fo:
            for c in thr: clause(-LT[a,c],LT[b,c]);clause(LT[a,c],-LT[b,c])
        for (a,b),(c,d_) in itertools.combinations(fo,2):
            for x,y in ((a,b),(b,a)):
                for s_,t in ((c,d_),(d_,c)): clause(-LT[x,s_],-LT[s_,y],-LT[y,t]);clause(-LT[s_,x],-LT[x,t],-LT[t,y])
for o,i_,bf,a,b,inn in NEST:
    for c in fib[bf]:
        if i_ in cor[c].values() and up(a,c) and up(c,b): clause(lit(a,c));clause(lit(c,b))
print('order rules',len(cl),f'{time.time()-T0:.0f}s',flush=True);assert SV.solve(assumptions=[(k+1)*(1 if sign[k] else -1) for k in range(len(cls))]),'order file breaks the rules'
pv={}   # (pair, option) -> variable
def regpair(p):
    global top
    for j in rowp[p][1]: top+=1;pv[p,j]=top
    SV.add_clause([pv[p,j] for j in rowp[p][1]])
def lits():
    return [(k+1)*(1 if sign[k] else -1) for k in range(len(cls))]+[pv[p,j]*(1 if ch[p]==j else -1) for p in ch for j in rowp[p][1]]
seen_core=0;rounds=0;t1=time.time();f=run();print(f'order alone: shortfall {f:.1f}, first solve {time.time()-t1:.0f}s',flush=True);last=time.time();done=False;dead=False;sizes=[]
LEX={}
while time.time()-T0<secs:
    if f==np.inf:
        f=run()
        if f==np.inf and h.getModelStatus() in (highspy.HighsModelStatus.kInfeasible,highspy.HighsModelStatus.kUnboundedOrInfeasible):
            print('IMPOSSIBLE whatever the order: the nested conditions alone clash with the edge lengths');sys.exit()
        if f==np.inf: print('solver status',h.getModelStatus());sys.exit()
        continue
    sol=h.getSolution();x=np.array(sol.col_value);u=x[:3*n].reshape(n,3)
    if f<1e-6:
        g_=((u[sa]-u[sb])*sn).sum(1)*(2*sign[sc]-1);nw=[w_ for w_ in np.where(g_<.5)[0] if w_ not in inWS]
        S=seps(u);bv=S.max(1);np_=[p for p in np.where(bv<.5)[0] if p not in ch]
        np_=sorted(np_,key=lambda p:-bv[p])[:NEW]
        if not nw and not np_: done=True;break
        for w_ in nw: addsector(w_)
        for p in np_: addpair(p,int(S[p].argmax()));regpair(p)
        f=run();print(f'{time.time()-T0:.0f}s watched {len(inWS)} sectors + {len(ch)} pairs, added {len(nw)}+{len(np_)} (of {(bv<.5).sum()}), shortfall {f:.1f}, clashes {seen_core}',flush=True);continue
    # let every pair take the plane that suits the current motion best, then collect clashes, each apart from the last
    freed=[];k_=0;f0=f
    while f>1e-6 and k_<CMAX:
        du=np.array(h.getSolution().row_dual);core={own[r_] for r_ in np.where(abs(du)>1e-7)[0] if r_ in own}
        if not core: break
        if os.environ.get('WHY') and seen_core<int(os.environ['WHY']):
            print('CLASH: slide-in rows',[(NEST[z][:2],round(float(du[nr1+z]),2)) for z in range(len(NEST)) if abs(du[nr1+z])>1e-7],'level rows',[(q_[:2],round(float(du[m+z]),2)) for z,q_ in enumerate(nq) if abs(du[m+z])>1e-7],'edges',int((abs(du[:m])>1e-7).sum()))
            for r_ in np.where(abs(du)>1e-7)[0]:
                if r_ in own and own[r_][0]=='c': cc=h.getRowEntries(r_);v_=sorted({int(z)//3 for z in cc[1][cc[1]<3*n]});print('    gap',v_,'price',round(float(du[r_]),3))
                elif r_ in own: print('    pair',PA[own[r_][1]][:4],'price',round(float(du[r_]),3))
        SV.add_clause([-(o_[1]+1)*(1 if sign[o_[1]] else -1) if o_[0]=='c' else -pv[o_[1],ch[o_[1]]] for o_ in core]);seen_core+=1;sizes.append(len(core));k_+=1
        for o_ in core:
            for r_ in ([r for r,_ in rowc[o_[1]]] if o_[0]=='c' else rowp[o_[1]][1][ch[o_[1]]]): h.changeRowBounds(r_,-inf,inf)
            freed.append(o_)
        f=run()
        if f==np.inf: break
    if f<1e-6:   # motion with the clashing choices left out: use it to suggest planes
        x=np.array(h.getSolution().col_value);u=x[:3*n].reshape(n,3)
    pref={}
    for p in ch: a,b,a2,b2,g=PA[p];v_=[(min((u[a]-u[b])@SEP[g,j],(u[a2]-u[b2])@SEP[g,j]),j) for j in rowp[p][1]];pref[p]=max(v_)[1]
    gs=((u[sa]-u[sb])*sn).sum(1);cs=np.zeros(len(cls));
    for k in {o_[1] for o_ in freed if o_[0]=='c'}: q_=[gs[w_] for w_ in rowsof[k] if w_ in inWS];cs[k]=np.mean(q_) if q_ else 0
    ph=[(k+1)*((1 if sign[k] else -1) if cs[k]==0 else (1 if cs[k]>0 else -1)) for k in range(len(cls))]+[pv[p,j]*(1 if j==pref[p] else -1) for p in ch for j in rowp[p][1]]
    SV.set_phases(ph)
    if not SV.solve(): dead=True;break
    mo=set(SV.get_model());nf=0
    for o_ in freed:
        if o_[0]=='c':
            for r_,wh in rowc[o_[1]]: h.changeRowBounds(r_,*cb(o_[1],wh))
        else:
            for r_ in rowp[o_[1]][1][ch[o_[1]]]: h.changeRowBounds(r_,1.,inf)
    for k in range(len(cls)):
        v_=int(k+1 in mo)
        if v_!=sign[k]: setclass(k,v_);nf+=1
    for p in list(ch):
        ok_=[j for j in rowp[p][1] if pv[p,j] in mo];j=pref[p] if pref[p] in ok_ else ok_[0]
        if j!=ch[p]: setpair(p,j);nf+=1
    f=run();rounds+=1
    if time.time()-last>PR: last=time.time();print(f'   {time.time()-T0:.0f}s round {rounds} shortfall {f0:.1f} -> {f:.1f}, clashes {seen_core}, median size {int(np.median(sizes))}, flipped {nf}',flush=True)
if dead: print(f'IMPOSSIBLE for this folding and these nested places (first order, motions up to {U}): {seen_core} clashes, {time.time()-T0:.0f}s')
elif not done: print('time up, shortfall',f,'rounds',rounds,'clashes',seen_core,'median size',int(np.median(sizes)) if sizes else 0)
else:
    print('FIRST ORDER DONE',f'{time.time()-T0:.0f}s clashes {seen_core}',flush=True);json.dump({'P':P.tolist(),'u':u.tolist(),'faces':[list(t) for t in T],'centre':centre,'radius':rad},open('fo_'+out,'w'))
    for eps in (.3,.1,.03,.01,3e-3,1e-3,3e-4,1e-4,3e-5,1e-5):
        x=build(u/abs(u).max(),eps);e=abs(M.lengths(x)-1).max();cr=crosspairs(x)
        if e<1e-11 and not cr: print('BUILT step',eps,'edge error',f'{e:.0e}','closest approach',f'{M.gap(x,.3):.2e}');json.dump({'P':x.tolist(),'T':[list(map(int,t)) for t in T]},open(out,'w'));break
        print('  step',eps,'edge error',f'{e:.0e}','crossing pairs',len(cr),flush=True)
