"""Exact five-point branch test in antiprism_chords.md. Run with python3 -BS."""
from antiprism_rate import Q, F, s, t, dot, cross, sub, scale, R

if not __debug__:
    raise RuntimeError("enable assertions")


def G(p):
    # G = inverse R
    x,y,z = p
    return s*(x-y),s*(x+y),-z


def norm2(v):
    return dot(v,v)


b = (s,Q(0),s*t*F(1,2))
points = [b]
for i in range(8):
    points.append(G(points[-1]))
    assert R(points[-1]) == points[-2]
assert points[8] == b
for j in range(8):
    for d,expected in enumerate([0,1,1,1+2*s,2]):
        assert norm2(sub(points[(j+d)%8],points[j])) == expected

p0,p1,p2,p3,p4 = points[:5]
n = cross(sub(p2,p1),sub(p3,p1))
assert norm2(n)==F(3,4)
h = dot(n,sub(p0,p1))
assert dot(n,sub(p4,p1))==h
assert h*h==s*F(1,2)
# Reflect the fifth point across the middle triangle.
r = sub(p4,scale(F(8,3)*h,n))
for p in (p1,p2,p3):
    assert norm2(sub(p,r))==norm2(sub(p,p4))
d2 = norm2(sub(p0,r))
assert d2 == 2+F(8,3)*s
assert (d2-3).quadratic_sign()==1
print("8 rotations, both fourth-step branches: 2 and 2 + 4 sqrt(2)/3 > 3")
