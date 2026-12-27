"""Second prefix cover on larger support balls. Run in refit/fanlimit at de4779d."""
import sys
from pathlib import Path
from functools import lru_cache
from itertools import combinations,product
from collections import Counter
sys.path.insert(0,str(Path.cwd()))
import neighbors as ng
import accordion as ac
from fans import D,arcs,halves,third_balls,orientation,length,sub,circle

A,B,C,O,E,J,P,Q,S,L,K=1493,1494,921,566,567,1495,2421,3922,2422,2423,3924
W=ac.SHARED_WITNESSES
stats=Counter()
def pierced(z,needs_k):
    for row in W:
        if (K in row)!=needs_k: continue
        p,q,a,b,c=(z[v] for v in row)
        try:
            v=orientation(a,b,c,p)
            if v==orientation(a,b,c,q): continue
            t=orientation(p,q,a,b)
            if t==orientation(p,q,b,c)==orientation(p,q,c,a): return True
        except AssertionError:
            continue
    return False

def caps(a,b,c):
    point=circle(a,b,c)
    @lru_cache(None)
    def cap(arc):
        pts=[point(k)[0] for k in arc]
        y=pts[1][0]
        return pts,(y,max(length(sub(x,y))+r for x,r in pts))
    return cap

def slab(i):
    z=ng.region()
    z[B]=ac.twist(z[O],z[C],z[E],ng.ONE,ng.interval(76*i,76*(i+1),640000))[0]
    z[A]=ac.twist(z[B],z[O],z[C],ng.ONE,ng.interval(0,14,160000))[0]
    z[P]=ac.twist(z[B],z[A],z[O],ng.interval(11,11,10),ng.ONE)[0]
    z[Q]=ac.twist(z[B],z[P],z[A],ng.interval(-1,-1,10),ng.ONE)[0]
    z={v:(x,r+D//20000) for v,(x,r) in z.items()}
    T={tuple(sorted(f)) for f in ng.prev.disk(7)[1] if set(f)<=z.keys()|{S,L,K}}
    edges={e for f in T for e in combinations(f,2)}
    assert all(row[:2] in edges and row[2:] in T and len(set(row))==5 for row in W)
    left,right=caps(z[B],z[C],z[O]),caps(z[C],z[J],z[E])
    def visit(x,y,d):
        ca,z[S]=left(x)
        cb,z[L]=right(y)
        if pierced(z,False):
            stats['direct']+=1
        else:
            try: candidates=third_balls(z[C],ca,cb)
            except AssertionError: candidates=()
            if candidates is None:
                stats['empty']+=1
            elif candidates and all(pierced(z|{K:k},True) for k in candidates):
                stats['both']+=1
            else:
                assert d<22
                for a in halves(y if d%2 else x):
                    if d%2: visit(x,a,d+1)
                    else: visit(a,y,d+1)
                return
        stats['depth']=max(d,stats['depth'])
    for x,y in product(arcs,repeat=2): visit(x,y,0)

for i in range(4): slab(i)
print(dict(stats),'leaves',sum(stats[k] for k in ('direct','empty','both')))
