"""Additional interval check on S. Use the pinned owner's arithmetic from screw."""
from pathlib import Path
import sys,json
sys.path.insert(0,str(Path.cwd()))
from two_still import stationary,positions,flex,add,scale,rat,motion,test_pairs,still
from credit_caps import Q,norm2,terms,total,minimum,low

data=json.loads(Path("two_still.json").read_text())
p=positions(data)
u=stationary(p,data["rates"])
z=flex(p,data["vertical"],True)
def bracket(x):
    a,b=x.lo*10**9//Q,x.hi*10**9//Q+1
    assert b==a+1
    return a,b
for exponent in (16,20,24,32):
    v=[add(x,scale(y,rat(1,10**exponent))) for x,y in zip(u,z)]
    motion(p,v)
    test_pairs(p,[z[i] if i in still else y for i,y in enumerate(v)])
    r=[norm2(y).root() for y in v]
    b=[x.root().root() for x in r]
    E=[dict(terms(p,v,r,i)) for i in range(9)]
    values=[total(E,[low(x,c) for x in b],0)[1] for c in b]
    lo=minimum(values)
    print('S epsilon 1e-%d, revised minimum times 1e9'%exponent,bracket(lo))
    assert lo.lo>Q*1614//1000
    if exponent>16:assert lo.hi<Q*1615//1000
