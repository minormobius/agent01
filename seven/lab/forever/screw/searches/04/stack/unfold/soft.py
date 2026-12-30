"""Order fixed: a first-order motion that breaks no rule and leaves as few corner pairs shut as it can find.   BASE CENTRE RADIUS SECONDS OUT SEED    env FIX=order file, PATCH, FREE, KMAX=2, LEVEL=1, S1=seconds for the first motion

Alternates a linear programme with the choice of separating directions, from many starts, so its count is an upper limit only. OUT is a start for near.py (MOTION, ORDER)."""
exec(open('foldlib.py').read())
import highspy
from pysat.solvers import Solver
out=sys.argv[5];rnd=np.random.default_rng(int(sys.argv[6]));T0=time.time();EXACT=int(os.environ.get('EXACT','0'));inf=highspy.kHighsInf
used=sorted({v for f in faces.values() for v in f[:3]});ix={v:k for k,v in enumerate(used)};m=len(used);n3=3*m
cor={k:{img[i]:i,img[j]:j,img[l]:l} for k,(i,j,l,s) in faces.items()};over={k:bf for bf,ks in fib.items() for k in ks}
norm={}
for bf in fib: c=[pos(x) for x in bf];v=np.cross(c[1]-c[0],c[2]-c[0]);norm[bf]=v*np.sign(v[2])/np.linalg.norm(v)
def nb(f,e):
    x,y=(cor[f][c] for c in e); g=[edge[p][1] for p in ((x,y),(y,x)) if p in edge]; g=[h for h in g if h!=f]; return g[0] if g else None
FREE=int(os.environ.get('FREE','0'));top=0;SV=Solver(name='g4');clauses=[]
def new():
    global top
    top+=1;return top
def cl(*c): c=list(dict.fromkeys(c));clauses.append(c);SV.add_clause(c)
def eq(x,y): cl(-x,y);cl(x,-y)
ordv={}
def lit(a,b):
    k=(min(a,b),max(a,b))
    if k not in ordv: ordv[k]=new()
    return ordv[k]*(1 if a<b else -1)
atom={};rows={}      # (i,j,w,r) -> variable ; variable -> (i,j,w,r)
def at(i,j,w,r):
    if i>j: i,j,w=j,i,-w
    k=(i,j,*np.round(w,6)+0.,r)
    if k not in atom: atom[k]=new();rows[atom[k]]=(i,j,np.array(w,float),r)
    return atom[k]
choice=[]            # clauses of atoms of which one is enough
for bf,ks in fib.items():
    for a,b in itertools.combinations(ks,2): lit(a,b)
for bf,ks in fib.items():
    for i,j,k in itertools.combinations(ks,3): q_=[lit(i,j),lit(j,k),lit(k,i)];cl(*q_);cl(*[-e for e in q_])
    for e in itertools.combinations(bf,2):
        N_={f:nb(f,e) for f in ks};thr=[f for f in ks if N_[f] is not None and over[N_[f]]!=bf];fo=[(f,N_[f]) for f in ks if N_[f] is not None and over[N_[f]]==bf and f<N_[f]]
        for a,b in itertools.combinations(thr,2): eq(lit(a,b),lit(N_[a],N_[b]))
        for a,b in fo:
            for c in thr: eq(lit(a,c),lit(b,c))
        for (a,b),(c,d_) in itertools.combinations(fo,2):
            for x,y in ((a,b),(b,a)):
                for s,t in ((c,d_),(d_,c)): cl(-lit(x,s),-lit(s,y),-lit(y,t));cl(-lit(s,x),-lit(x,t),-lit(t,y))
nplace=0;mixv=[];mixL={}
for bf,ks in fib.items():
    nn=norm[bf]
    for bc in bf:
        by=collections.defaultdict(list)
        for k in ks: by[cor[k][bc]].append(k)
        inn={}
        for o2 in bf:
            if o2!=bc: th=next(c for c in bf if c not in (bc,o2));v=np.cross(nn,pos(o2)-pos(bc));inn[o2]=v*np.sign(v@(pos(th)-pos(bc)))/np.linalg.norm(v)
        for i,j in itertools.combinations(sorted(by),2):
            L_=sorted({lit(a,c) for a in by[i] for c in by[j]},key=abs);nplace+=1;hi,lo_=at(i,j,nn,1),at(i,j,-nn,1)
            for l in L_[1:]: pass
            if len(L_)==1: cl(-L_[0],hi);cl(L_[0],lo_);continue
            M_=new();mixv.append(M_);mixL[M_]=L_;cl(*[-l for l in L_],hi);cl(*L_,lo_)
            for l in L_[1:]: cl(-L_[0],l,M_);cl(L_[0],-l,M_)
            if FREE and not os.environ.get('LEVEL'): continue        # nested corners carry no first-order condition: they are left to second order
            cl(-M_,at(i,j,nn,0));cl(-M_,at(i,j,-nn,0))
            for o,q_ in ((i,j),(j,i)):
                for a,b in itertools.combinations(by[o],2):
                    sh=[c for c in bf if c!=bc and cor[a][c]==cor[b][c]];Z=[at(q_,o,inn[c],0 if FREE else 1) for c in (sh if sh else inn)]
                    for c in by[q_]:
                        cl(-lit(a,c),-lit(c,b),*Z);cl(lit(a,c),lit(c,b),*Z)
                    if len(Z)>1: choice.append(Z)
def separators(fa,fb):
    A_=[pos(x) for x in fa];B_=[pos(x) for x in fb];sh=[x for x in fa if x in fb];o=pos(sh[0]);g=[p-o for x,p in zip(fa,A_) if x not in sh]+[o-p for x,p in zip(fb,B_) if x not in sh];L0=[pos(x)-o for x in sh[1:]];c=[]
    for a,b in itertools.combinations(g+L0,2):
        if L0 and not (a is L0[0] or b is L0[0]): continue
        v=np.cross(a,b);l=np.linalg.norm(v)
        if l<1e-9: continue
        for t in (v/l,-v/l):
            if min(t@y for y in g)>-1e-9 and all(abs(t@y)<1e-9 for y in L0) and not any(np.allclose(t,y) for y in c): c.append(t)
    assert c; return sh,c
bfs=list(fib);byv=collections.defaultdict(list)
for q_,b in enumerate(bfs):
    for x in b: byv[x].append(q_)
npair=0;PAIRS=[]
for a,b in sorted({(a,b) for l in byv.values() for a,b in itertools.combinations(l,2)}):
    fa,fb=tuple(bfs[a]),tuple(bfs[b]);sh,cs=separators(fa,fb)
    ea={tuple(cor[f][x] for x in sh) for f in fib[bfs[a]]};eb={tuple(cor[f][x] for x in sh) for f in fib[bfs[b]]}
    for p in ea:
        for q_ in eb:
            vv=[(i,j) for i,j in zip(p,q_) if i!=j];npair+=bool(vv);PAIRS.append((vv,cs))
            for i,j in vv: Z=[at(i,j,t,1) for t in cs];cl(*Z);choice.append(Z)
            if EXACT and len(vv)==2:
                zs=[]
                for t in cs+[cs[0]*(1-s)+cs[1]*s for s in (.25,.5,.75) if len(cs)==2]: z=new();zs.append(z);[cl(-z,at(i,j,t,1)) for i,j in vv]
                cl(*zs)
if FREE:
    from pysat.card import CardEnc
    ce=CardEnc.atmost(lits=mixv,bound=FREE,top_id=top,encoding=1);top=max(top,ce.nv);[cl(*c) for c in ce.clauses]
if os.environ.get('FIX'):
    for a,b in json.load(open(os.environ['FIX']))['order']: cl(lit(a,b))
if os.environ.get('NEST'): cl(*mixv)   # control: ask for at least one nested pair
print(f'{m} corners, {len(faces)} triangles, {len(clauses)} rules, {len(atom)} conditions, {nplace} corner pairs over a common face, {npair} pairs over an edge or corner {time.time()-T0:.0f}s',flush=True)
SEC=choice
from pysat.card import ITotalizer
mouth={v for v in rows if rows[v][3]==0};strict=[v for v in rows if rows[v][3]==1];twin={}
for v in strict: i,j,w_,_=rows[v];twin[v]=at(i,j,w_,0)
free_={v for v in twin.values()}&mouth      # weak conditions already asked for by nested corners cost nothing extra when also used as twins of the same gap
clauses=[list(dict.fromkeys(c+[twin[l] for l in c if l in twin])) for c in clauses]
KM=int(os.environ.get('KMAX','12'));price={}
for v in strict:      # price variable: the clause leaned on the weak twin instead of the strict gap
    price[v]=new()
clauses=[[price[inv[l]] if l in inv else l for l in c] if False else c for inv in [{}] for c in clauses]
c2=[]
for c in clauses:
    tw=[l for l in c if l in twin]
    if not tw: c2.append(c);continue
    c2.append([l for l in c if l not in {twin[t] for t in tw} or l in c0m]+[price[t] for t in tw] if (c0m:=set()) is not None else c)
clauses=c2+[[-price[v],twin[v]] for v in strict]
tot=ITotalizer(lits=[price[v] for v in strict],ubound=KM,top_id=top);top=tot.top_id;SV=Solver(name='g4');hard=tot.cnf.clauses;[SV.add_clause(c) for c in clauses];[SV.add_clause(c) for c in hard];KB=int(os.environ.get("KMIN","0"))
def nextmodel():
    global KB
    while KB<=KM:
        if SV.solve(assumptions=[-tot.rhs[KB]] if KB<len(tot.rhs) else []): return True
        KB+=1;print(f'   {time.time()-T0:.0f}s at least {KB} gaps stay shut to first order ({ncl} clashes)',flush=True)
    return False
# linear programme: edges exact, atoms elastic, no bound on u
h=highspy.Highs();h.setOptionValue('output_flag',False);h.setOptionValue('threads',1);lp=highspy.HighsLp()
Es=[(a,b) for a,b in Eg if a in ix and b in ix and ((a,b) in edge or (b,a) in edge)];r0=len(Es);avar=sorted(rows);rid={v:r0+k for k,v in enumerate(avar)};na=len(avar)
R1=[];C1=[];V1=[]
for k,(a,b) in enumerate(Es):
    w=P[a]-P[b]
    for z in range(3): R1+= [k,k];C1+=[3*ix[a]+z,3*ix[b]+z];V1+=[w[z],-w[z]]
for v in avar:
    i,j,w,r=rows[v]
    for z in range(3): R1+=[rid[v]]*2;C1+=[3*ix[i]+z,3*ix[j]+z];V1+=[w[z],-w[z]]
G=coo_matrix((V1,(R1,C1)),shape=(r0+na,n3)).tocsr();FULL=coo_matrix((V1+[1.]*na,(R1+list(range(r0,r0+na)),C1+list(range(n3,n3+na)))),shape=(r0+na,n3+na)).tocsr()
lp.num_col_=n3+na;lp.num_row_=r0+na;lp.col_cost_=np.r_[np.zeros(n3),np.ones(na)];lp.col_lower_=np.r_[-np.full(n3,inf),np.zeros(na)];lp.col_upper_=np.full(n3+na,inf)
lp.row_lower_=np.r_[np.zeros(r0),np.full(na,-inf)];lp.row_upper_=np.r_[np.zeros(r0),np.full(na,inf)];lp.a_matrix_.format_=highspy.MatrixFormat.kRowwise;lp.a_matrix_.start_=FULL.indptr;lp.a_matrix_.index_=FULL.indices;lp.a_matrix_.value_=FULL.data;h.passModel(lp)
on=set()
def setrows(S):
    global on
    for v in on-S: h.changeRowBounds(rid[v],-inf,inf)
    for v in S-on: h.changeRowBounds(rid[v],float(rows[v][3]),inf)
    on=set(S)
def solve():
    h.run()
    if h.getModelStatus()!=highspy.HighsModelStatus.kOptimal: h.clearSolver();h.setOptionValue('presolve','off');h.run();h.setOptionValue('presolve','choose')
    if h.getModelStatus()!=highspy.HighsModelStatus.kOptimal: h.clearSolver();h.setOptionValue('solver','ipm');h.run();h.setOptionValue('solver','choose')
    assert h.getModelStatus()==highspy.HighsModelStatus.kOptimal,h.getModelStatus();return h.getInfo().objective_function_value
worst=0.
def core():
    global worst
    y=np.array(h.getSolution().row_dual);y[abs(y)<1e-9]=0;ya=y[r0:]
    if ya.min()<-1e-9: return None      # not a clean certificate
    c={v for v in on if ya[rid[v]-r0]>0};s=sum(ya[rid[v]-r0] for v in c if rows[v][3]);g=abs(G.T@y).max();worst=max(worst,g/s if s else 9.);return c
def shrink(c):
    c=set(c)
    for v in sorted(c,key=lambda v:rnd.random()):
        if v not in c: continue
        setrows(c-{v})
        if solve()>1e-7: c=core() or c
    return c
SAVED=[];tws=set(twin.values());clash=[];rounds=ncl=0;sz=[];res='time up';last=T0

# order fixed: no rule broken, as many gaps open as possible; alternate between the linear programme and the choice of separating directions
from scipy.optimize import linprog
from scipy.sparse import csr_matrix,vstack as vst,hstack as hst,identity
Dm=json.load(open(os.environ['FIX']));SV2=Solver(name='g4',bootstrap_with=clauses);oo=[lit(*p) for p in map(tuple,Dm['order'])] if 'lit' in globals() else [ordv[(a,b)] if (a,b) in ordv else -ordv[(b,a)] for a,b in Dm['order']]
assert SV2.solve(assumptions=oo);mo=set(SV2.get_model());val={v:v in mo for v in range(1,top+1)}
for M_,L_ in mixL.items(): val[M_]=len({val[abs(l)]==(l>0) for l in L_})>1
pinv={p:v for v,p in price.items()};opts=[]
for c in clauses:
    if any(l<0 and -l in pinv for l in c): continue
    if any(abs(l) not in rows and abs(l) not in pinv and val.get(abs(l),False)==(l>0) for l in c): continue
    o_=sorted({pinv.get(l,l) for l in c if l in rows or l in pinv})
    if o_: opts.append(tuple(o_))
opts=sorted(set(opts));sat_=[o_ for o_ in opts];print('nested',sum(val[M_] for M_ in mixL),'rules for this order',len(opts),'with one way',sum(len(o)==1 for o in opts))
w=P[used];Eix=np.array([[ix[a],ix[b]] for a,b in Es]);dv=w[Eix[:,0]]-w[Eix[:,1]];ne=len(Eix)
J=csr_matrix((np.c_[dv,-dv].ravel(),(np.repeat(np.arange(ne),6),np.c_[3*Eix[:,[0]]+[0,1,2],3*Eix[:,[1]]+[0,1,2]].ravel())),shape=(ne,n3))
allv=sorted({v for o in opts for v in o});pv={v:k for k,v in enumerate(allv)};I=np.array([ix[rows[v][0]] for v in allv]);Jj=np.array([ix[rows[v][1]] for v in allv]);W_=np.array([rows[v][2] for v in allv],float);R_=np.array([rows[v][3] for v in allv],float);na=len(allv)
A=csr_matrix((np.c_[W_,-W_].ravel(),(np.repeat(np.arange(na),6),np.c_[3*I[:,None]+[0,1,2],3*Jj[:,None]+[0,1,2]].ravel())),shape=(na,n3));OP=[np.array([pv[v] for v in o]) for o in opts]
best=None;tr=0;uu=(np.array(Dm['P'])-w).ravel();uu=uu/abs(uu).max()*20
while time.time()-T0<secs:
    tr+=1;u=uu+(0 if tr==1 else 1)*rnd.normal(size=n3)*rnd.choice([.3,1,3]);last=-1
    if tr>1 and best is not None and rnd.random()<.6: u=best[1].ravel()+rnd.normal(size=n3)*rnd.choice([.1,.3,1])
    for it in range(12):
        g=A@u;sel=np.array(sorted({int(o[np.argmax(g[o]+1e-9*rnd.random(len(o)))]) for o in OP}));q=len(sel);r1=R_[sel]>0;B=A[sel]
        r=linprog(np.r_[np.zeros(n3),-1.*r1],A_ub=hst([-B,identity(q)]).tocsr(),b_ub=np.zeros(q),A_eq=hst([J,csr_matrix((ne,q))]).tocsr(),b_eq=np.zeros(ne),bounds=[(-40,40)]*n3+[(0,1.*z) for z in r1],method='highs')
        if r.x is None: break
        u=r.x[:n3];gg=B@u;pairs_={tuple(sorted((int(I[k]),int(Jj[k])))) for k,z,y in zip(sel,r1,gg) if z and y<1e-6};op_=-r.fun
        if op_<last+1e-6: break
        last=op_
    if r.x is None: continue
    sh_=int((r1&(gg<1e-6)).sum())
    if best is None or (len(pairs_),-op_)<(best[3],-best[0]-1e-6):
        best=(op_,u.reshape(m,3).copy(),sh_,len({tuple(sorted((int(I[k]),int(Jj[k])))) for k,z,y in zip(sel,r1,gg) if z and y<1e-6}));print(f'   {time.time()-T0:.0f}s try {tr}: gap rules {int(r1.sum())} shut {sh_}, corner pairs shut {len(pairs_)}, total opening {op_:.1f}, {sorted((int(used[a]),int(used[b])) for a,b in pairs_)[:14]}',flush=True)
        json.dump({'P':(w+.02*best[1]/abs(best[1]).max()).tolist(),'ids':[int(v) for v in used],'order':Dm['order'],'shut':sh_},open('soft_'+out,'w'))
print('tries',tr,'fewest shut',best and best[2])
