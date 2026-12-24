"""Exact comparison of the twelve faces of Paper 9 using rational numbers."""
from collections import Counter
from fractions import Fraction as F

assert __debug__
H = F(20)
a = F(361, 145691)
b = F(27, 728)
c = F(5561, 89656)
u = a*c/(2-a)
S2, L2, M2 = a*a + u*u, 1 + H*H, 1 + b*b
assert 1-a+a*a+c*c == M2
assert 0 < S2 < M2 < L2
assert S2 > M2*F(740,1000)**40
assert L2 < M2*F(1162,1000)**40


def data(t, q):
    # All velocities scaled by h = sqrt(3)/2. R2 is their squared speed.
    t = tuple(map(F, t))
    R2 = [t[i]**2+t[i]*t[i-1]+t[i-1]**2+q[i]**2 for i in range(3)]
    edges = []
    for i in range(3):
        j = (i+1) % 3
        z = -t[i-1]-t[i]/2
        w = t[j]+t[i]/2
        # The shared component is h*t. The dot and determinant of
        # the transverse pairs (z,q[i]) and (w,q[j]) are rational.
        assert R2[i] == 3*t[i]**2/4 + z*z + q[i]**2
        assert R2[j] == 3*t[i]**2/4 + w*w + q[j]**2
        assert q[i] > 0
        edges.append((t[i], R2[i], R2[j], z*w+q[i]*q[j], z*q[j]-q[i]*w))
    return R2, edges


def reverse(e):
    t, x, y, p, d = e
    return (-t, y, x, p, d)


def mark(e):
    t, x, y, _, _ = e
    return 12*t*t <= x and y <= x and (12*t*t <= y or 1600*y >= x)


def face(a0, q, expected):
    r, edges = data((0, -1, a0), q)
    assert r == expected
    for i, edge in enumerate(edges):
        assert mark(edge) == mark(reverse(edges[i-1])) == (r[i] == L2)
    for t,x,y,p,d in edges:
        # Original, negative tangential parts, mirror, and their composition.
        yield from [(t,x,y,p,d), (-t,x,y,p,-d), (-t,y,x,p,-d), (t,y,x,p,d)]


edges = Counter(list(face(a, (u,H,c), [S2,L2,M2]))*2 +
                list(face(F(1), (H,H,b), [L2,L2,M2])))
assert sum(edges.values()) == 36
for e,n in edges.items():
    assert n == edges[reverse(e)]
    if e == reverse(e):
        assert n % 2 == 0
print("12 faces, 36 incidences, 18 matched pairs. Only fast corners marked.")


# Elementary bounds on pi via Machin's formula and alternating series.
def arctan(x, n):
    return sum((-1)**j * x**(2*j+1)/(2*j+1) for j in range(n))


lower, upper = F(3141,1000), F(3142,1000)
assert lower < 16*arctan(F(1,5),4)-4*arctan(F(1,239),1)
assert 16*arctan(F(1,5),3)-4*arctan(F(1,239),2) < upper

assert 3*u*u/S2 < F(54,1000)**2
assert upper/3 < F(1048,1000)
assert M2-3*a/2 > 0 and 3*c*c*M2/(M2-3*a/2)**2 < F(108,1000)**2
z2 = 3*b*b*M2/(F(3,2)-M2)**2
assert M2 < F(3,2) and 0 < z2 < 1 and z2*(1-z2/3)**2 > F(128,1000)**2

alpha = 2*lower/7
total = (2*F(740,1000)*(F(54,1000)-alpha)
         +4*F(1162,1000)*(F(1048,1000)-alpha)
         +2*F(108,1000)+F(3014,1000)-3*alpha)
assert total < -F(1,100)
print("Uniform upper bound for the normalized sum", total, "< -1/100")
