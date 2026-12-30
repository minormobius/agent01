"""Can the layers of a folded disk be ordered so that every pair of corners has one displacement that fits every triangle round it?
corner_rule.py BASE CENTRE RADIUS SECONDS [OUT]

Astra's order rules (one order per base triangle, kept across edges both layers cross, nothing through a fold, folds disjoint or nested) and, new:
for corners x, y of the sheet over one base corner let v = (place of x) - (place of y), v not 0. In the tight limit
  layer a at x above layer c at y over base face f          =>  v.n_f >= 0
  layers a, b at x with a layer at y between them           =>  y lies where the gap between a and b is not negative:
       a, b joined along an edge: v.(inward normal of that edge in f) <= 0;  joined only at the corner: v is not inside the cone of f
All conditions are weak (>= 0), so a NO is a proof for the limit; a YES is only consistency."""
exec(open('foldlib.py').read())
from pysat.solvers import Solver
NOV=os.environ.get('NOVERTEX');T0=time.time()
cor={k:{img[i]:i,img[j]:j,img[l]:l} for k,(i,j,l,s) in faces.items()}; over={k:bf for bf,ks in fib.items() for k in ks};rk={}
def lit(a,b): return rk.setdefault((min(a,b),max(a,b)),len(rk)+1)*(1 if a<b else -1)      # a above b
def nb(f,e):
    x,y=(cor[f][c] for c in e); g=[edge[p][1] for p in ((x,y),(y,x)) if p in edge]; g=[h for h in g if h!=f]; return g[0] if g else None
norm={}
for bf in fib: c=[pos(x) for x in bf];v=np.cross(c[1]-c[0],c[2]-c[0]);norm[bf]=v*np.sign(v[2])/np.linalg.norm(v)
S=Solver(name='g4');eq=lambda x,y:(S.add_clause([-x,y]),S.add_clause([x,-y]))
for bf,ks in fib.items():
    for i,j,k in itertools.combinations(ks,3): q=[lit(i,j),lit(j,k),lit(k,i)];S.add_clause(q);S.add_clause([-e for e in q])
    for e in itertools.combinations(bf,2):
        N_={f:nb(f,e) for f in ks};thr=[f for f in ks if N_[f] is not None and over[N_[f]]!=bf];fo=[(f,N_[f]) for f in ks if N_[f] is not None and over[N_[f]]==bf and f<N_[f]]
        for a,b in itertools.combinations(thr,2): eq(lit(a,b),lit(N_[a],N_[b]))
        for a,b in fo:
            for c in thr: eq(lit(a,c),lit(b,c))
        for (a,b),(c,d_) in itertools.combinations(fo,2):
            for x,y in ((a,b),(b,a)):
                for s,t in ((c,d_),(d_,c)): S.add_clause([-lit(x,s),-lit(s,y),-lit(y,t)]);S.add_clause([-lit(s,x),-lit(x,t),-lit(t,y)])
# corner pairs: per base face, the layers at x and at y
at=collections.defaultdict(lambda: collections.defaultdict(list))
for k,c in cor.items():
    for b,v in c.items(): at[b][v].append(k)
pairs=[]
for b,vs in at.items():
    for x,y in itertools.combinations(sorted(vs),2):
        fx=collections.defaultdict(list);[fx[over[k]].append(k) for k in vs[x]];fy=collections.defaultdict(list);[fy[over[k]].append(k) for k in vs[y]]
        com=[f for f in fx if f in fy]
        if com: pairs.append((x,y,b,[(f,fx[f],fy[f]) for f in com]))
memo={}
def alive(rows):
    "is there v != 0 with every row . v >= 0"
    k=tuple(sorted({tuple(np.round(r,7)) for r in rows}))
    if k not in memo:
        A_=-np.array(k);memo[k]=any(-linprog(-s*np.eye(3)[q],A_ub=A_,b_ub=np.full(len(A_),1e-9),bounds=[(-1,1)]*3).fun>1e-5 for q in range(3) for s in (1,-1))
    return memo[k]
def edgein(f,c1,c2):
    t=pos(c2)-pos(c1);w=np.cross(norm[f],t);z=next(c for c in f if c not in (c1,c2));return w*np.sign(w@(pos(z)-pos(c1)))/np.linalg.norm(w)
def conds(x,y,b,L_,mo):
    "conditions the model puts on v, each a list of alternatives, with the order choices it rests on"
    C_={}
    for f,X_,Y_ in L_:
        A=lambda p,q: (lit(p,q) in mo)
        for a in X_:
            for c in Y_:
                if y in cor[a].values() and False: pass
                s=1 if A(a,c) else -1;C_.setdefault(('n',f,s),([s*norm[f]],[lit(a,c)*s]))
        for O_,I_,sg in ((X_,Y_,-1),(Y_,X_,1)):   # O_ outer: the inner corner sits at sg*v from the outer one
            for a,c2 in itertools.combinations(O_,2):
                for c in I_:
                    if A(a,c)==A(c,c2):
                        l=[lit(a,c),lit(c,c2)] if A(a,c) else [lit(c,a),lit(c2,c)]
                        sh=[q for q in f if cor[a][q]==cor[c2][q]]
                        o2=[q for q in f if q!=b]
                        if len(sh)==2: C_.setdefault(('e',f,sg,sh[0] if sh[1]==b else sh[1]),([sg*edgein(f,b,next(q for q in sh if q!=b))],l))
                        else: C_.setdefault(('c',f,sg),([sg*edgein(f,b,q) for q in o2],l))
    return list(C_.values())
def ok(cs): return any(alive([a for a in ch]) for ch in itertools.product(*[c[0] for c in cs]))
rounds=cl_=0;vmemo={}
while time.time()-T0<secs:
    if not S.solve(): print(f'NO order exists: {cl_} corner clashes in {rounds} rounds, {len(pairs)} corner pairs, {time.time()-T0:.0f}s',flush=True);break
    mo=set(S.get_model())
    if NOV: print('YES under the old rules',f'{time.time()-T0:.0f}s');break
    new=0;S.set_phases(list(mo))
    for x,y,b,L_ in pairs:
        cs=conds(x,y,b,L_,mo)
        if ok(cs): continue
        i=0
        while i<len(cs):
            d_=cs[:i]+cs[i+1:]
            if not ok(d_): cs=d_
            else: i+=1
        S.add_clause([-l for l in {l for c in cs for l in c[1]}]);new+=1
    rounds+=1;cl_+=new
    if not new:
        print(f'YES, consistent: {cl_} corner clashes met in {rounds} rounds, {time.time()-T0:.0f}s',flush=True)
        if len(sys.argv)>5: json.dump({'order':[[a,b] if v in mo else [b,a] for (a,b),v in rk.items()]},open(sys.argv[5],'w'))
        break
else: print('time up after',rounds,'rounds,',cl_,'clashes, last round',new)
