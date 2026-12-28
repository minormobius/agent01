"""Read the same raw rows and intervals. Independently bound all signed targets."""
from itertools import product
from math import isqrt
from pathlib import Path
import json
import sys
sys.path.insert(0,str(Path.cwd()))
from contact import positions
from contact_lock import rows
from hinge_family import enclose
from check import Q

H=10**10
den=2*H*Q
weights=json.loads(Path('hinges.json').read_text())
assert len(weights)==132
assert all(len(w)==125 and all(type(v)==int for v in w) and min(w[:76])>=0
           for w in weights)
def distance(row):
    x,y=row
    return abs(int(x[2:])-int(y[2:])) if x[:2]==y[:2] and x[1]=='V' else 0

def length(x):
    return 1+isqrt(sum(v*v for v in x))

def test(Y,fixed=False):
    keys,positive,equations=rows(Y)
    assert len(keys)==22 and len(positive)==76 and len(equations)==51
    eq=[v for v in equations if distance(v)!=8]
    assert sorted(distance(v) for v in eq if distance(v)>2)==[4]*6
    assert len(eq)==49
    costs=[12]*76+[9 if distance(v)==4 else 4 for v in eq]
    # Compress intervals to columns, twice midpoint and twice half-width.
    col=[[] for _ in range(66)]
    for i,row in enumerate(positive+eq):
        for k,t in row.items():
            for a,x in enumerate(t):
                if x.hi or x.lo:
                    col[3*list(keys).index(k)+a].append((i,x.lo+x.hi,x.hi-x.lo))
    fees=[]
    errors=[]
    for t,w in enumerate(weights):
        res=[]
        for k,c in enumerate(col):
            target=((-1)**(t%2))*den if k==t//2 else 0
            center=sum(w[j]*x for j,x,_ in c)
            radius=sum(abs(w[j])*y for j,_,y in c)
            res.append(abs(center-target)+radius)
        if fixed:assert sum(res)*10**6<den
        errors.append(sum(length(res[i:i+3]) for i in range(0,66,3)))
        fees.append(sum(abs(x)*y for x,y in zip(w,costs))*2*Q)
    def joint(v):
        axes=[max(a,b) for a,b in zip(v[0::2],v[1::2])]
        return max(length(axes[j:j+3]) for j in range(0,66,3))
    if fixed:
        assert joint(fees)<928*den
        print('Fixed, max block cost upper (millionths)',1+joint(fees)*10**6//den)
    def bound(n): # eta = 1/n
        return 1+joint([a+n*b for a,b in zip(fees,errors)])*10**9//(n*den)
    if fixed:assert bound(1000)<10**9
    return bound(10000),bound(9400)

test(positions(),True)
boxes=[test(enclose(a,b)) for a,b in product(range(524100,526000,200),
                                             range(1041000,1060000,2000))]
assert len(boxes)==100
for i,n in enumerate((10000,9400)):
    worst=max(t[i] for t in boxes)
    print('family eta 1/',n,'maximum upper in billionths',worst)
    if n==10000:assert worst<936000000
# 1/9400 checks the linear combinations only. The geometric fit and packing
# estimates in the note are used solely at their stated tolerances.
