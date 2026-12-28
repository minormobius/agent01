"""Independent rational projection and receiver bounds for outer §§1,3."""
from fractions import Fraction as F
from itertools import product
from math import isqrt

def down(x,n=10**9):
    return F(isqrt(x*n*n // 1),n)
def up(x):
    return down(x)+F(1,10**9)
def root4(x):
    return up(up(x))

eps=F(1,1000)
c=F(1,7)+eps
lo=1-(up(F(3))+2*eps)**2/2
hi=1-(F(122,100)-2*eps)**2/2
r=F(3,2)*c/down(F(3,4)*(1-c*c))
# Same side in the transverse circle would imply chord <= 2r.
assert (1-2*hi)/(1+2*eps)>up(F(3,4))*2*r
# Opposite sides give z in [z0,z1]. Subdivide to bound the Gram inverse.
z0,z1=F(-1,2),F(-1,2)+F(3,2)*r*r
assert z1<0
steps=128
def margin(i):
    l=z0+(z1-z0)*i/steps
    h=l+(z1-z0)/steps
    a2=F(1,4)+max(abs(lo-h/2),abs(hi-l/2))**2/(1-l*l)
    u2=2*c*c/(1+l)
    assert 2*down(1-a2)>1+2*eps
    return down(1-a2)*down(1-u2)-up(a2)*up(u2)-3*eps
m=min(map(margin,range(steps)))
assert m>F(3,8)
print('post-error projection lower bound, rounded down in millionths', int(m*10**6))

# Enumerate potential routes via V0 and V2. Allow arbitrary choices and
# count a shared V1 twice at half weight. Disallow quiet payers. Do not
# require the signs of quiet vertices beyond local triangle constraints.
a=root4(7)
q=root4(8)
def maximum(projection):
    b=root4(7/projection)
    assert q*b>=2 and b>=1
    best=0
    for payer in [(0,),(2,),(0,2)]:
        for bits in product((0,1),repeat=7):
            quiet={j-2 for j,x in enumerate(bits) if x}
            if quiet.intersection(payer):continue
            value=len(payer)*a
            for x in payer:
                for di in (-1,1):
                    n=len(quiet.intersection({x+di,x+2*di}))
                    value+=(0,b,q*b)[n]/2
            best=max(best,value)
    assert best==2*a+(1+q)*b
    print('off-line per million lower bound', int(10**6/(1+best)))
    assert 1/(1+best)>F(1017,10000)

maximum(F(3,8))
maximum(m)
