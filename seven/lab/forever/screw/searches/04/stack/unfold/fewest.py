"""How many gaps have to stay shut to first order?   fewest.py BASE CENTRE RADIUS SECONDS OUT SEED    env PATCH, FREE=most nested corner pairs, KMAX=most shut gaps, LEVEL=1, FIX=order to keep

The rules of whole.py, but nested corners must only be level with a slide that may be zero, and every other corner pair may stay shut at a price of one. The solver raises the price until an order and a motion exist,
so the number it stops at is the smallest for at most FREE nested pairs. OUT holds the order and the motion for near.py. SAME=file lists pieces that lie on each other as triangle pairs, and keeps the first of each pair above the second, or below, over the whole piece."""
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
pk=lambda v:tuple(sorted((int(rows[v][0]),int(rows[v][1]))));PP={};[PP.setdefault(pk(v),None) for v in strict]
for q_ in PP: PP[q_]=new()
clauses+=[[-price[v],PP[pk(v)]] for v in strict]
if os.environ.get('SAME'):      # each listed piece keeps one side over its whole area
    for tw_ in json.load(open(os.environ['SAME'])):
        L_=[ordv[(a,b)] if (a,b) in ordv else -ordv[(b,a)] for a,b in tw_]
        for l_ in L_[1:]: clauses+=[[-L_[0],l_],[L_[0],-l_]]
if os.environ.get('ONLY'):
    S9=Solver(name='cadical153',bootstrap_with=clauses);print('order rules with one-sided pieces can be met:',S9.solve(),f'{time.time()-T0:.0f}s');sys.exit()
tot=ITotalizer(lits=list(PP.values()),ubound=KM,top_id=top);top=tot.top_id;SV=Solver(name='g4');hard=tot.cnf.clauses;[SV.add_clause(c) for c in clauses];[SV.add_clause(c) for c in hard];KB=int(os.environ.get("KMIN","0"))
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
while time.time()-T0<secs:
    if not nextmodel(): res='IMPOSSIBLE, whatever the order and nesting';break
    mo=set(SV.get_model());act={v for v in rows if v in mo}
    # keep only the atoms some rule needs
    need=set()
    u_=None if rounds==0 else u
    cnt=collections.Counter()
    for c in clauses:
        tr=[l for l in c if l in mo]
        if not any(l not in rows for l in tr):
            if len(tr)==1: need.add(tr[0])
    for c in clauses:
        if any(l in mo and l not in rows for l in c): continue
        tr=[l for l in c if l in mo]
        if not need&set(tr): need.add(max(tr,key=lambda v:0 if u_ is None else rows[v][2]@(u_[ix[rows[v][0]]]-u_[ix[rows[v][1]]])))
    setrows(need);f=solve();f0=f
    if f<1e-7: u=np.array(h.getSolution().col_value)[:n3].reshape(m,3);res='FIRST ORDER YES';break
    if os.environ.get('SAVE') and f0<min(SAVED+[1e9])-1e-6 and f0<40:
        SAVED.append(f0);uu=np.array(h.getSolution().col_value)[:n3].reshape(m,3);json.dump({'P':(P[used]+.02*uu/abs(uu).max()).tolist(),'ids':[int(v) for v in used],'short':f0,'order':[[a,b] if v in mo else [b,a] for (a,b),v in ordv.items()]},open('best_'+out,'w'));print(f'   {time.time()-T0:.0f}s saved shortfall {f0:.2f}, pairs priced {sum(z in mo for z in PP.values())}, nested {sum(M_ in mo for M_ in mixv)}',flush=True)
    left=set(need);k_=0
    while f>1e-7 and k_<12:
        c=core()
        if c is None: h.clearSolver();solve();c=core();assert c
        c=shrink(c);sz.append(len(c));SV.add_clause([-v for v in c]);clash.append([-v for v in c]);ncl+=1;k_+=1;left-=c;setrows(left);f=solve()
    u=np.array(h.getSolution().col_value)[:n3].reshape(m,3)
    ph=[]
    for v,(i,j,w,r) in rows.items(): g_=w@(u[ix[i]]-u[ix[j]]);ph.append(v if g_>=r-1e-6 else -v)
    SV.set_phases([p_ if abs(p_) not in tws else -abs(p_) for p_ in ph]+[-price[v] for v in strict]+[-z for z in PP.values()]);rounds+=1
    if time.time()-last>float(os.environ.get("PR","15")): last=time.time();print(f"   {KB}",end="");print(f'   {time.time()-T0:.0f}s round {rounds} shortfall {f0:.1f}, clashes {ncl}, median size {int(np.median(sz))}, nested {sum(M_ in mo for M_ in mixv)}',flush=True)
print(f'{res}: {rounds} rounds, {ncl} clashes, median size {int(np.median(sz)) if sz else 0}, worst certificate error {worst:.1e}, {time.time()-T0:.0f}s',flush=True)
if res[0]=='I':
    S2=Solver(name='cadical153',bootstrap_with=clauses+clash);0 and print('second logic solver agrees:',not S2.solve());S3=Solver(name='cadical153',bootstrap_with=clauses);print('order rules alone can be met:',S3.solve())
if res[0]=='F':
    print('nested corner pairs',sum(M_ in mo for M_ in mixv),'largest motion',f'{abs(u).max():.1f}')
    bad=0
    for vv,cs in PAIRS:
        if len(vv)==2: t=[cs[0]*(1-s)+cs[-1]*s for s in np.linspace(0,1,41)];bad+=max(min(q_@(u[ix[i]]-u[ix[j]]) for i,j in vv) for q_ in t)<=1e-9
    print('edge pairs without a common plane',bad)
    json.dump({'u':{str(v):u[ix[v]].tolist() for v in used},'order':[[a,b] if v in mo else [b,a] for (a,b),v in ordv.items()]},open(out,'w'))

    if FREE: shut=[v for v in strict if price[v] in mo and rows[v][2]@(u[ix[rows[v][0]]]-u[ix[rows[v][1]]])<1e-6];print('MINIMUM shut to first order',KB,'actually shut',len(shut),'corner pairs',len({pk(v) for v in shut}),[(int(rows[v][0]),int(rows[v][1])) for v in shut]);print('really nested',[M_ in mo for M_ in mixv].count(True));json.dump({'P':(P[used]+float(os.environ.get('EPS','.02'))*u/abs(u).max()).tolist(),'ids':[int(v) for v in used],'order':[[a,b] if v in mo else [b,a] for (a,b),v in ordv.items()]},open(out,'w'));sys.exit()
    sys.path.insert(0,os.environ['SEVEN_LAB'])
    from geom import Mesh
    from scipy.sparse.linalg import splu
    from scipy.spatial import cKDTree
    T=np.array([[ix[v] for v in f[:3]] for f in faces.values()]);E=np.array([[ix[a],ix[b]] for a,b in Es]);P0=P[used];k=len(E)
    def crossing(x):
        bad=set();pr=cKDTree(x[T].mean(1)).query_pairs(1.1548,output_type='ndarray');a_,b_=pr[:,0],pr[:,1];ns=(T[a_][:,:,None]==T[b_][:,None,:]).sum((1,2));pr=pr[ns<2]
        for A_,B_ in ((pr[:,0],pr[:,1]),(pr[:,1],pr[:,0])):
            t=x[T[B_]];nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
            for i in range(3):
                p_,q_=T[A_][:,i],T[A_][:,(i+1)%3];fr=(T[B_]!=p_[:,None]).all(1)&(T[B_]!=q_[:,None]).all(1);p,q2=x[p_],x[q_]
                sp=((p-t[:,0])*nn).sum(1);sq=((q2-t[:,0])*nn).sum(1);c_=fr&(sp*sq<=0)&(sp!=sq)
                with np.errstate(all='ignore'): y=p+(sp/(sp-sq))[:,None]*(q2-p)
                for j in range(3): c_=c_&((np.cross(t[:,(j+1)%3]-t[:,j],y-t[:,j])*nn).sum(1)>=-1e-15)
                bad|={(min(A_[z],B_[z]),max(A_[z],B_[z])) for z in np.where(c_)[0]}
        return bad
    # nested places need the inner corner between the two outer layers to second order: held there while stepping
    NS=[]
    for bf,ks in fib.items():
        for a,b in itertools.combinations(ks,2):
            for c_ in bf:
                if cor[a][c_]!=cor[b][c_]: continue
                ins=sorted({cor[k_][c_] for k_ in ks if k_ not in(a,b) and cor[k_][c_]!=cor[a][c_] and (lit(a,k_) in mo)==(lit(k_,b) in mo)})
                for i_ in ins: NS.append((ix[cor[a][c_]],ix[i_],a,b,bf))
    def height(x):
        r=[]
        for o,i_,a,b,bf in NS:
            nn=norm[bf];hh=[]
            for f_ in (a,b): p=x[[ix[cor[f_][c]] for c in bf]];v=np.cross(p[1]-p[0],p[2]-p[0]);hh.append(-((x[i_]-p[0])@v)/(nn@v))
            r.append((o,i_,nn,sum(hh)/2,abs(hh[0]-hh[1])))
        return r
    for eps in (.3,.1,.03,.01,3e-3,1e-3,3e-4,1e-4):
        x=P0+eps*u/abs(u).max()
        for it in range(40):
            w=x[E[:,0]]-x[E[:,1]];g=(1-(w*w).sum(1))/2;R_=np.repeat(np.arange(k),6);C_=np.c_[3*E[:,[0]]+[0,1,2],3*E[:,[1]]+[0,1,2]].ravel();r_=[np.c_[w,-w].ravel()];hs=height(x);seen_=set();q3=k
            for o,i_,nn,z,_ in hs:
                if (o,i_) in seen_: continue
                seen_.add((o,i_));R_=np.r_[R_,[q3]*6];C_=np.r_[C_,3*o,3*o+1,3*o+2,3*i_,3*i_+1,3*i_+2];r_.append(np.r_[-nn,nn]);g=np.r_[g,z];q3+=1
            if abs(g).max()<1e-14: break
            J=coo_matrix((np.concatenate(r_),(R_,C_)),shape=(q3,n3)).tocsr();S_=(J@J.T).tocsc()+1e-13*coo_matrix((np.ones(q3),(range(q3),range(q3))),shape=(q3,q3)).tocsc();x=x+(J.T@splu(S_).solve(g)).reshape(m,3)
        w=x[E[:,0]]-x[E[:,1]];e=abs(np.linalg.norm(w,axis=1)-1).max();cr=crossing(x)
        print('  step',eps,'edge error',f'{e:.0e}','crossing pairs',len(cr),'mouths',f'{min((t[4] for t in height(x)),default=0):.1e}')
        if e<1e-11 and not cr: print('BUILT',len(T),'triangles, closest parts',f'{Mesh(T.tolist(),m).gap(x,.3):.1e}');json.dump({'P':x.tolist(),'T':T.tolist()},open('sheet_'+out,'w'));break
