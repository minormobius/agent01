"""Finite cap checks. Input is the seven uncapped weights, after exponentiation."""
from fractions import Fraction as F

def cap_rows(weights):
    a=tuple(map(F,weights))
    if not all(0<=v<=1 for v in a):
        raise ValueError('Expected weights in [0,1]')
    for k in sorted({F(1)}|{1/v for v in a if 0<v<1}):
        yield k,tuple(min(F(1),k*v) for v in a)

if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    a=[F(1,2),F(1,4),0,1,1,1,1]
    values=[(k,F(1,8)-row[0]+F(3,2)*row[1]) for k,row in cap_rows(a)]
    assert [v for _,v in values]==[0,F(-1,8),F(5,8)]
    print('Example with positive endpoints and a negative interior breakpoint')
    for k,v in values:
        print('cap',k,'value',v+F(1,16))
    a=[0,1,F(1,9),F(2,7),F(2,7),F(3,8),F(4,5)]
    rows=list(cap_rows(a))
    assert len(rows)==5
    for t in (F(j,23) for j in range(23,231)):
        k,w=max(p for p in rows if p[0]<=t)
        u,v=min((p for p in rows if p[0]>=t),default=(k,w))
        q=F(0) if k==u else (t-k)/(u-k)
        assert all(min(1,t*z)==(1-q)*x+q*y for z,x,y in zip(a,w,v))
    print('Exact interpolation on 208 sample caps with a collapse and a tie')
