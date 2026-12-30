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
from pysat.solvers import Solver
S=Solver(name='g4')
for c in w.hard: S.add_clause(c)
G={k:grp[soft[k]] for k in soft}
for t,k in soft.items(): S.add_clause([t]+grp[k]);S.add_clause([t]+[-l for l in grp[k]])      # not strict only if two sectors really differ
K=int(sys.argv[5]);t0=time.time();sig=collections.Counter();out=[];S.set_phases(list(soft))
while len(out)<K and time.time()-t0<secs:
    if not S.solve(): print('COMPLETE LIST');break
    mo=set(S.get_model());nst=[t for t in soft if t not in mo];cl=[-t for t in soft if t in mo]
    for t in nst: cl+=[-l if l in mo else l for l in set(grp[soft[t]])]
    S.add_clause(cl);sig[len(nst)]+=1;out.append(([[a,b] if v in mo else [b,a] for (a,b),v in rk.items()],[[p[0],p[1],[[q_[0],list(q_[1])] for q_ in p[2]]] for p in (soft[t] for t in nst)]))
print(len(out),'mouth patterns; by number of nested places',sorted(sig.items()),'distinct place sets',len({str(sorted(map(str,o[1]))) for o in out}),f'{time.time()-t0:.0f}s')
json.dump(out,open(f'all_{os.environ["TAG"]}.json','w'))
