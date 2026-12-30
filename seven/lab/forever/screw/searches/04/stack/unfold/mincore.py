"""Smallest set of triangles whose layer order forces a nested fold.   mincore.py BASE CENTRE RADIUS SECONDS OUT SEED"""
exec(open('foldlib.py').read())
import random
from pysat.solvers import Solver
random.seed(int(sys.argv[6]));T0=time.time()
cor={k:{img[i]:i,img[j]:j,img[l]:l} for k,(i,j,l,s) in faces.items()}; over={k:bf for bf,ks in fib.items() for k in ks};rk={};nf_=len(faces);top=nf_
def lit(a,b):
    global top
    k=(min(a,b),max(a,b))
    if k not in rk: top+=1;rk[k]=top
    return rk[k]*(1 if a<b else -1)
def nb(f,e):
    x,y=(cor[f][c] for c in e); g=[edge[p][1] for p in ((x,y),(y,x)) if p in edge]; g=[h for h in g if h!=f]; return g[0] if g else None
S=Solver(name='g4')
def cl(c,*fs): S.add_clause(c+[-(f+1) for f in set(fs)])
def eq(x,y,*fs): cl([-x,y],*fs);cl([x,-y],*fs)
for bf,ks in fib.items():
    for i,j,k in itertools.combinations(ks,3): q=[lit(i,j),lit(j,k),lit(k,i)];cl(q,i,j,k);cl([-e for e in q],i,j,k)
    for e in itertools.combinations(bf,2):
        N_={f:nb(f,e) for f in ks};thr=[f for f in ks if N_[f] is not None and over[N_[f]]!=bf];fo=[(f,N_[f]) for f in ks if N_[f] is not None and over[N_[f]]==bf and f<N_[f]]
        for a,b in itertools.combinations(thr,2): eq(lit(a,b),lit(N_[a],N_[b]),a,b,N_[a],N_[b])
        for a,b in fo:
            for c in thr: eq(lit(a,c),lit(b,c),a,b,c,N_[c])
    g=collections.defaultdict(list)
    for a,b in itertools.combinations(ks,2):
        for x in bf:
            i,j=cor[a][x],cor[b][x]
            if i!=j: g[min(i,j),max(i,j)].append((lit(a,b) if i<j else lit(b,a),a,b))
    for ls in g.values():
        for p,q in itertools.combinations(ls,2): eq(p[0],q[0],p[1],p[2],q[1],q[2])
sel=list(range(nf_));assert not S.solve(assumptions=[f+1 for f in sel]);best=None
for rep in range(200):
    if time.time()-T0>secs: break
    c=sel[:];random.shuffle(c);S.solve(assumptions=[f+1 for f in c]);c=[x-1 for x in S.get_core()]
    for _ in range(6): random.shuffle(c);S.solve(assumptions=[f+1 for f in c]);c=[x-1 for x in S.get_core()]
    for f in c[:]:
        d_=[g for g in c if g!=f]
        if not S.solve(assumptions=[g+1 for g in d_]): c=[x-1 for x in S.get_core()] if set(c)-{f} else d_
        if f in c and f not in d_: pass
    # final pass: truly irreducible
    ch=True
    while ch:
        ch=False
        for f in c:
            if not S.solve(assumptions=[g+1 for g in c if g!=f]): c=[x-1 for x in S.get_core()];ch=True;break
    # connect up: join pieces by shortest walks through triangles
    dual=collections.defaultdict(set)
    for (a,b),(z,f) in edge.items():
        if (b,a) in edge: dual[f].add(edge[b,a][1])
    comp=set();rest=set(c);comp|={next(iter(rest))};add=set()
    while rest-comp:
        pr={f:None for f in comp};L_=list(comp);hit=None
        for f in L_:
            if f in rest and f not in comp: hit=f;break
            for g in dual[f]:
                if g not in pr: pr[g]=f;L_.append(g)
        while hit is not None: comp.add(hit);hit=pr[hit]
    if best is None or len(comp)<best[0]: best=(len(comp),len(c),sorted(c),sorted(comp));print(f'{time.time()-T0:.0f}s irreducible set {len(c)} triangles, joined up {len(comp)}, over {len({over[f] for f in c})} base triangles; corners by ring',sorted(collections.Counter(dist[v] for f in c for v in faces[f][:3]).items()),flush=True)
json.dump({'core':best[2],'patch':best[3]},open(sys.argv[5],'w'));print('tries',rep)
