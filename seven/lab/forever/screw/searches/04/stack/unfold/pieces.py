"""Every piece where two copies of the surface lie on each other; can the large ones all be above or below, with how few nested pairs, and in how many orders?   pieces.py BASE CENTRE RADIUS SECONDS OUT SEED    env PATCH, FREE=12, KMAX=2, LEVEL=1; writes five_pieces.json"""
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

from pysat.examples.rc2 import RC2
from pysat.formula import WCNF
fk=sorted(faces);nF=len(fk);tri=[tuple(faces[k][:3]) for k in fk];im=[{img[v]:v for v in t} for t in tri]
od=lambda a,b: ordv[(a,b)] if (a,b) in ordv else (-ordv[(b,a)] if (b,a) in ordv else None)
tw=[(a,b) for a in range(nF) for b in range(nF) if a!=b and over[fk[a]]==over[fk[b]] and od(a,b) is not None]
adj={}
E2={}
for f,t in enumerate(tri):
    for x in range(3): E2.setdefault(frozenset((t[x],t[(x+1)%3])),[]).append(f)
nbf={f:[] for f in range(nF)}
for e,fs_ in E2.items():
    if len(fs_)==2: nbf[fs_[0]].append((frozenset(img[v] for v in e),fs_[1]));nbf[fs_[1]].append((frozenset(img[v] for v in e),fs_[0]))
seen={};pcs=[];S_=set(tw)
for p in tw:
    if p in seen: continue
    st=[p];seen[p]=len(pcs);c=[]
    while st:
        a,b=st.pop();c.append((a,b))
        for e,x in nbf[a]:
            for e2,y in nbf[b]:
                if e2==e and (x,y) in S_ and (x,y) not in seen: seen[(x,y)]=len(pcs);st.append((x,y))
    pcs.append(c)
# a piece and its mirror image (copies swapped) are one
use=[k for k,c in enumerate(pcs) if k<=seen[(c[0][1],c[0][0])]]
def sides(c):
    a0=c[0][0];ori={a0:tri[a0]};st=[a0];S=[a for a,b in c]
    while st:
        f=st.pop();t=ori[f];ed={(t[0],t[1]),(t[1],t[2]),(t[2],t[0])}
        for g in S:
            if g in ori or len(set(tri[g])&set(t))!=2: continue
            for q in (tri[g],tri[g][::-1]):
                if any((y,x) in ed for x,y in ((q[0],q[1]),(q[1],q[2]),(q[2],q[0]))): ori[g]=q;st.append(g);break
    r=[]
    for a in S:
        x,y,z=(P[v] for v in ori[a]);r.append(1 if np.cross(y-x,z-x)@norm[over[fk[a]]]>0 else -1)
    return r
PC=[(pcs[k],sides(pcs[k])) for k in use];big=[(c,sd) for c,sd in PC if len(c)>1];fold=[(c,sd) for c,sd in big if len(set(sd))>1]
print('pairs of triangles on each other',len(tw)//2,'pieces',len(PC),'sizes',sorted((len(c) for c,_ in PC),reverse=True)[:40],'folding over',len(fold))
B5=[c for c,sd in fold if len(c)>10];json.dump([[list(p) for p in c] for c in B5],open('five_pieces.json','w'))
print('large pieces',[len(c) for c in B5],'triangles seen from below',[sd.count(-1) if sd.count(1)>=sd.count(-1) else sd.count(1) for c,sd in fold if len(c)>10])
eq=[]
for c in B5:
    L_=[od(a,b) for a,b in c]
    for l_ in L_[1:]: eq+=[[-L_[0],l_],[L_[0],-l_]]
from pysat.card import CardEnc
for k in range(0,FREE+1):
    ce=CardEnc.atmost(lits=mixv,bound=k,top_id=top,encoding=1) if k else None;S9=Solver(name='cadical153',bootstrap_with=clauses+eq+(ce.clauses if k else [[-v] for v in mixv]))
    r=S9.solve();print('nested at most',k,r,end='; ')
    if r: break

print()
for k in (4,5,6,8,12):
    ce=CardEnc.atmost(lits=mixv,bound=k,top_id=top,encoding=1);S9=Solver(name='cadical153',bootstrap_with=clauses+eq+ce.clauses+[[L0_] for L0_ in [od(*B5[0][0])]]);n=0;ov=list(ordv.values());t8=time.time();fix=None
    while S9.solve() and n<3000 and time.time()-t8<14:
        ms=set(S9.get_model());z=[v if v in ms else -v for v in ov];fix=set(z) if fix is None else fix&set(z);S9.add_clause([-v for v in z]);n+=1
    print('nested at most',k,': orders (first piece above)',n,'' if n<3000 and time.time()-t8<14 else 'or more','; face pairs with the same order in all of them',len(fix or []),'of',len(ov),flush=True)
