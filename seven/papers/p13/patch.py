"""Replay the finite examples and enclose their critical powers, using integers."""
from itertools import combinations
from pathlib import Path
from math import isqrt
import sys
import json

if not __debug__:
    raise RuntimeError('Enable assertions')

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[1]/'lab/refit/bridges'))
from replay import surface, edges, disk, margin, clearance
from verify import sub, dot, cross, peel

BITS = 14
DEN = 1 << BITS
SCALE = 10**36


def power(q, k, extra):
    """Outward bounds on min(1,q)^(k/DEN), with extra square root for squared speed."""
    a, b = q
    assert 0 < a and 0 < b and 0 < k < DEN
    if a >= b:
        return SCALE, SCALE
    lo, hi = SCALE*a//b, -(-SCALE*a//b)
    left = right = SCALE
    for i in range(BITS + extra):
        lo, hi = isqrt(lo*SCALE), isqrt(hi*SCALE)+1
        if i >= extra and k & (1 << (BITS-1-i+extra)):
            left, right = left*lo//SCALE, -(-right*hi//SCALE)
    return left, right


def scores(values, extra):
    # Each stored H.U or |U|^2 differs from its corrected value by < 10^-50.
    Q = 10**220
    err = Q**(2 if extra else 3)//10**50
    assert min(values) > err

    def bounds(k):
        lo = hi = 0
        for i in range(8,29):
            lo += power((values[i]-err, values[0]+err), k, extra)[0]
            hi += power((values[i]+err, values[0]-err), k, extra)[1]
        return lo, hi

    left, right = 1, DEN-1
    cutoff = 96*SCALE//10
    assert bounds(left)[0]>cutoff and bounds(right)[1]<cutoff
    while left+1<right:
        mid = (left+right)//2
        if bounds(mid)[0]>cutoff:
            left = mid
        else:
            assert bounds(mid)[1]<cutoff
            right = mid
    print('critical power between', left, 'and', right, 'over', DEN)
    lo, hi = bounds(DEN//4)
    print('quarter score in millionths', lo*10**6//SCALE, -(-hi*10**6//SCALE))
    return left, right


def verify(name, rings, gap):
    print(name, 'rings', rings)
    z = json.loads((here / (name+'.json')).read_text())
    Q, x, v = z['Q'], z['X'], z['V']
    size,t,r = disk(rings)
    assert z['T'] == list(map(list,t)) and Q==10**220
    assert len(x)==len(v)==size
    assert all(len(p)==3 and all(type(a) is int and abs(a)<10**6*Q for a in p)
               for p in x+v)
    assert [i for i in range(size) if r[i]==2] == list(range(8,29))
    fans = surface(size,t)[0]
    E = edges(t)
    assert peel(x,E,Q)<10**40
    for i,j in E:
        e = sub(x[i],x[j])
        assert abs(dot(e,e)-Q*Q)*10**180 < Q*Q
        assert abs(dot(e,sub(v[i],v[j])))*10**180 < Q*Q
    for i,f in enumerate(fans):
        def side(a,b):
            return dot(cross(sub(x[a],x[i]),sub(x[b],x[i])),v[i])
        assert all(side(a,b)>0 for a,b in zip(f,f[1:]))
        assert all(abs(side(a,b))*10**30 > Q**3 for a,b in combinations(set(f),2))
        sides = [side(f[0],b)>0 for b in f[1:] if b!=f[0]]
        assert sides==sorted(sides,reverse=True)
    print('stored minimum normal cosine in millionths, rounded down',margin(z,t))
    clearance(z,t,gap,gap,initial=len(t))
    h = [0]*size
    for i,j,k in t:
        normal = cross(sub(x[j],x[i]),sub(x[k],x[i]))
        for a in i,j,k:
            assert dot(normal,v[a])*10**30>Q**3
            h[a] += dot(normal,v[a])
    print('projected')
    ab = scores(h,0)
    print('Euclidean')
    cd = scores([dot(w,w) for w in v],1)
    if name in ('d12','d49','d24','wide'):
        assert ab[1]<DEN//4
    return (ab,cd)


if __name__=='__main__':
    if len(sys.argv) == 4:
        source = Path(sys.argv[1]).resolve()
        here = source.parent
        verify(source.stem, int(sys.argv[2]), int(sys.argv[3]))
    else:
        for case in [('d12',3,1000),('d49',3,300),('d24',4,3),('wide',4,2800)]:
            verify(*case)
