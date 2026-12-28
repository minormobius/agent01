"""Rational identities, extrema and transfer constants. Python 3.10+."""
from fractions import Fraction as F
from math import isqrt
from itertools import combinations

T=10**20
ulp=F(1,T)
def root(x):
    return F(isqrt(int(x*T*T)),T)
def fourth(x):
    return root(root(x))

# Polynomial identity of degree <=4 by exact interpolation
for c in map(F,range(-2,3)):
    z=(7-6*c-9*c*c)/8
    disc=F(3,64)*(1+2*c-3*c*c)**2
    assert (1-z)*(F(1,2)+z)-disc==(1-z)*(1-3*c*c/2)
D=(2*root(2)-root(3)-ulp)/8
m=(root(3)-root(2)-ulp)/4
z0=F(1,8)-(root(6)+ulp)/4
assert D>F('0.13704') and m>F('0.07945')
assert D/(root(2*(1-z0))+ulp)>F('0.07945')
assert F(1,4)>2*(m+ulp)
print('D, m lower in 1e-12 units',int(D*10**12),int(m*10**12))
# Reconstruct the polygon by intersecting every pair of supporting lines.
rows=[(-2,0,1),(12,0,1),(0,-2,1),(0,4,1),(-2,2,1)]
points=set()
for (a,b,c),(i,j,k) in combinations(rows,2):
    det=a*j-i*b
    if det:
        z,t=F(c*j-k*b,det),F(a*k-i*c,det)
        if all(x*z+y*t<=v for x,y,v in rows):points.add((z,t))
det=min(F(3,4)-z*z-t*t+z*t for z,t in points)
assert len(points)==5 and det==F(65,144)
q=F(2,3)
assert root(det)>q and q*q*(1+F(6,11))<1
print('polygon determinant minimum',det,'uniform sign slack >',int((root(det)-q)*10**6),'ppm')
for power in (fourth,lambda x:x):
    # Both inputs of the weighted average have to be rounded down.
    # For R, use an upper bound on D.
    d=power(D)
    r=2*power(q-D-ulp)
    B=(d+r*power(q))/(1+r)
    print('single, isolated off-line lower ppm',int(10**6*d/(2+d)),int(10**6*B/(2+B)))
