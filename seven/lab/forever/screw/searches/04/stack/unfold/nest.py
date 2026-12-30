"""Fewest nested places needed at each radius, under Astra's order rules.  nest.py BASE CENTRE RADIUS SECONDS"""
exec(open('foldlib.py').read())
from pysat.formula import WCNF
from pysat.examples.rc2 import RC2
from threading import Timer
cor={k:{img[i]:i,img[j]:j,img[l]:l} for k,(i,j,l,s) in faces.items()}; over={k:bf for bf,ks in fib.items() for k in ks};rk={}
def lit(a,b): return rk.setdefault((min(a,b),max(a,b)),len(rk)+1)*(1 if a<b else -1)
def nb(f,e):
    x,y=(cor[f][c] for c in e); g=[edge[p][1] for p in ((x,y),(y,x)) if p in edge]; g=[h for h in g if h!=f]; return g[0] if g else None
for bf,ks in fib.items():
    for a,b in itertools.combinations(ks,2): lit(a,b)
w=WCNF();eq=lambda x,y,c=(): (w.append([-x,y,*c]),w.append([x,-y,*c]))
for bf,ks in fib.items():
    for i,j,k in itertools.combinations(ks,3): q=[lit(i,j),lit(j,k),lit(k,i)];w.append(q);w.append([-e for e in q])
    for e in itertools.combinations(bf,2):
        N_={f:nb(f,e) for f in ks};thr=[f for f in ks if N_[f] is not None and over[N_[f]]!=bf];fo=[(f,N_[f]) for f in ks if N_[f] is not None and over[N_[f]]==bf and f<N_[f]]
        for a,b in itertools.combinations(thr,2):
            if a<b: eq(lit(a,b),lit(N_[a],N_[b]))
        for a,b in fo:
            for c in thr: eq(lit(a,c),lit(b,c))
        for (a,b),(c,d_) in itertools.combinations(fo,2):
            for x,y in ((a,b),(b,a)):
                for s,t in ((c,d_),(d_,c)): w.append([-lit(x,s),-lit(s,y),-lit(y,t)]);w.append([-lit(s,x),-lit(x,t),-lit(t,y)])
top=len(rk);grp=collections.defaultdict(list)
for bf,ks in fib.items():
    for a,b in itertools.combinations(ks,2):
        for x in bf:
            i,j=cor[a][x],cor[b][x]
            if i!=j: grp[(min(i,j),max(i,j),bf)].append(lit(a,b) if i<j else lit(b,a))
soft={}
for k,ls in grp.items():
    if len(ls)>1:
        top+=1;soft[top]=k
        for l in ls[1:]: eq(ls[0],l,(-top,))
        w.append([top],weight=1)
t0=time.time();r=RC2(w,solver='g4',exhaust=True,minz=True,trim=2);tm=Timer(secs,lambda:r.interrupt());tm.start();mo=r.compute(expect_interrupt=True);tm.cancel()
if mo is None: print('no optimum in time; at least',r.cost,'nested places of',len(soft),f'{time.time()-t0:.0f}s')
else:
    S=set(mo);pk=[soft[t] for t in soft if t not in S];print('fewest nested places',r.cost,'of',len(soft),f'{time.time()-t0:.0f}s; corners involved',len({v for p in pk for v in p[:2]}),'base faces',len({p[2] for p in pk}),'distance from centre',sorted(collections.Counter(max(dist[p[0]],dist[p[1]]) for p in pk).items()))
    json.dump({'order':[[a,b] if v in S else [b,a] for (a,b),v in rk.items()],'nested':[[p[0],p[1],[[q_[0],list(q_[1])] for q_ in p[2]]] for p in pk]},open(f'nest_{path[:-5]}_{centre}_{rad}{os.environ.get('TAG','')}.json','w'))
