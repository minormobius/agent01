"""Enumerate shuffles of two monotone paths, then glue via a middle copy."""
from itertools import combinations,permutations,product
from fractions import Fraction as F


def paths():
    for s,t in product((1,-1),repeat=2):
        for slots in combinations(range(8),4):
            rp=iter(range(4)[::s])
            rq=iter(range(4)[::t])
            path=tuple((0,next(rp)) if i in slots else (1,next(rq)) for i in range(8))
            p,q=([path.index((j,k)) for k in range(4)] for j in range(2))
            if any(max(p[i:i+2])>=min(q[i:i+2]) for i in range(3)):
                continue
            # The two returning strands cannot enclose another through strand.
            if any(min(a[1:3])<b[k]<max(a[1:3]) for a,b in ((p,q),(q,p)) for k in (0,3)):
                continue
            # The through strands at the other exit must reverse.
            G=tuple(u for u in reversed(path) if u[1] in (0,3))
            yield p,q,G


if __name__=='__main__':
    # Noninterlacing at BY when 4,5 have the same physical order.
    opts=[s for s in permutations('abcABC') if s.index('a')<s.index('b')<s.index('c')
          and s.index('A')<s.index('B')<s.index('C') and s.index('a')<s.index('A')
          and s.index('b')<s.index('B') and not (s.index('A')<s.index('b'))]
    trapped=[s for s in opts if s.index('C')<s.index('c')]
    assert trapped and all(s.index('b')<s.index('A')<s.index('C')<s.index('c') for s in trapped)
    print('4,5,6 height orders and trapped orders',len(opts),len(trapped))
    count=0
    for (p,q,g),(r,s,h) in product(paths(),repeat=2):
        if (q[1]<q[2])!=(r[1]<r[2]):
            continue
        count+=1
        # F_i in copies 1 and 3 ordered through BOTH middle returning ends.
        for i,j in ((0,3),(3,0)):
            assert p[i]<min(q[1:3]) and max(r[1:3])<s[j]
    assert count
    # Squared norm of planar component using inverse of the 60 degree Gram matrix.
    tangent=max(F(4,3)*(x*x+y*y-x*y) for x,y in product((-1,1),repeat=2))
    assert tangent+2**2==8
    print('pair shuffles, consecutive shuffles with matching middle direction',len(list(paths())),count)
    print('upper bounds on squared tangential, normal and total lengths',tangent,4,tangent+4)
