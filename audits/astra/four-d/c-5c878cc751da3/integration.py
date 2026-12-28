"""Degree-one substitution on finite models with nearly singular changes."""
from fractions import Fraction as F

# Exact paired tangents on an edge with a common horizontal projection.
# Integrands are bounded, homogeneous and change orientation on reversal.
def check(n):
    denom=3**n
    left=right=change=own=0
    for i in range(2**n):
        p=i.bit_count()
        a,b=F(2**p,denom),F(2**(n-p),denom)
        # Lengths in the two scalars, and in the sum parameter.
        ds=a+b
        g,h=a/ds,b/ds
        # Horizontal is the same at the two ends in the sum parameter.
        u=min(g,h)
        f=lambda v,w: v*v/(abs(v)+abs(w)) if v or w else 0
        own+=a*f(u/g,1)+b*f(u/h,1)
        change+=ds*(f(u,g)+f(u,h))
        left+=a*(u/g)
        right+=b*(-u/h)
    assert left+right==0 and own==change
    print('depth',n,'largest ratio',2**n,'overlap',left,'checks pass')
for n in (1,4,8,12):check(n)
# Exponential envelope and integral margin, no floating point.
k=F(938,1000); pi=F(355,113); eta=F(1,10**7)
d=F(689713,68719476736)
assert d>F(1,10**5) and (1+k)*pi<10
res=F(1,10**5)*(1-eta)-(10+k*pi/2)*eta/(1-eta)
assert res>F(885,10**8)
print('net separation above 8.85e-6 with stated 1e-5 margin')
