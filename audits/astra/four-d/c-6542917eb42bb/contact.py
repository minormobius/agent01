"""Independent Cartesian sign checks for seam334 and axial334, SymPy 1.14."""

from itertools import permutations
from sympy import Matrix, Rational, cancel, eye, factor, sqrt, symbols, together

i, j, k = eye(3).columnspace()
h, half = sqrt(3) / 2, Rational(1, 2)
B, C = i, i / 2 + h*j
t, w, b, R, D, U, V = symbols("t w b R D U V", real=True)


def eq(x, y):
    v = x - y
    for e in (list(v) if isinstance(v, Matrix) else [v]):
        assert cancel(together(e)) == 0, factor(e)


def trig(q):
    return (1-q*q)/(1+q*q), 2*q/(1+q*q)


def tip(axis, toward, pair):
    c, s = pair
    return axis/2 + c*(toward-axis/2) + s*h*k


def det(x, y, z):
    return x.cross(y).dot(z)


c, s = trig(t)
d, v = trig(2/t)
co, si = trig(b)
X = tip(B, C, (c, s))
Z = tip(C, B, (d, v))
z = tip(C, B, (co, si))
n = B.cross(X)/h
p = (B-X/2)/h
eq(p.cross(-n), X)
eq(X.dot(Z), half)
eq(det(X,Z,-B), h*h*v)
eq(det(C,z,-R*B-D*X), h*h*(-R*si + D*s*(co-t*si/2)))
eq(n.dot(z), h*(c*si-s*(1-co)/2))
eq(p.dot(z), (1+3*co-2*X.dot(z))/(4*h))
eq(C-B, -(1+c)*B/2 + c*X-h*s*n)
# z at -delta and the corresponding y. A unit common neighbor
# would imply a dot product >= -1/2 by the triangle inequality on S^2.
root = sqrt(2)
a = -B
y = B+tip(C-B,a,trig(-2*root))
eq((X-B).dot(y-B), -Rational(1,6)+2*c/3-root*s/3)
assert -Rational(1,6)-4*root/15 < -half
eq(c+d+Rational(2,3), 2*(t*t-2)**2/(3*(t*t+1)*(t*t+4)))
eq(s-Rational(4,5), 2*(2-t)*(2*t-1)/(5*(1+t*t)))
assert -Rational(1,3)+3/(10*root) < 0
print("Shut AB: determinant, p and n projections, pi endpoint, -delta and front bounds pass")

# Recover the positive weights in the ACz balance by solving for a
# linear functional on the kernel of all three length constraints.
z0 = tip(C,B,trig(1/root))
L, J, K = C.cross(z0), z0.cross(B), (-C).cross(B-C)
eq(J.dot((U*B+V*C)/h-k), sqrt(6)*(V+1/(2*root))/3)
zero = 0*B
def row(*pieces):
    return Matrix.vstack(*pieces).T
bars = Matrix.vstack(row(C,-C,zero),row(z0,zero,-z0),row(zero,C-z0,z0-C))
basis = Matrix.hstack(*bars.nullspace())
assert basis.shape == (9,6)
rows = Matrix.vstack(row(L,zero,zero),row(zero,L,zero),row(zero,zero,L),
                     row(zero,K,zero),row(zero,zero,J))
weights = (rows*basis).T.gauss_jordan_solve((row(B,zero,zero)*basis).T)[0]
eq(weights, Matrix([2*root/3,root/6,root/6,1/root,1/root]))
assert all(f > 0 for f in weights)
assert Matrix.hstack(C,z0,L).det() != 0
print("ACz: 6 motion parameters, positive weights", list(weights))

ca, sa = trig(w)
x = tip(B,C,(ca,sa))
db = R*a+D*(X-B)
eq(det(C-B,a,db), h*h*s*D)
eq(det(a,x-B,db), -h*h*(s*ca-c*sa)*D)
eq((a-(X-B)/2).dot(a), h*h)
eq(a.cross(X-B), -h*n)
eq(a.cross(C-B), -h*k)
eq((a-(C-B)/2).dot(a), h*h)
eq(((-C)-(B-C)/2).dot(C), -h*h)
eq(det(-C,Z-C,B-C), -h*h*v)
eq((B-C).dot(a), -half)
eq((C-B).dot(C), half)
for sign in [-1,1]:
    r, u = trig(sign/root)
    N = tip(B,C,(ca*r-sa*u,sa*r+ca*u))
    W = tip(C,B,(d*r-v*u,v*r+d*u))
    eq(det(a,x-B,N-B), -h*h*u)
    eq(det(-C,Z-C,W-C), h*h*u)
    eq(x.dot(N),half)
    eq(Z.dot(W),half)
M = Matrix(symbols('m1:4'))
eq(det(C-B,M,-B),-h*M[2])
eq(det(M,x,-B), h*(ca*M[2]-sa*M[1]))
# Two opposite monotone triples cannot register alternating comparisons.
count = 0
for r0,r1,r2,s0,s1,s2 in permutations(range(6)):
    if r0 < r1 < r2 and s0 > s1 > s2:
        signs = (r0<s0,r1<s1,r2<s2)
        assert not (signs[0] == signs[2] != signs[1])
        count += 1
assert count == 20
print("Axial: both tetrahedral branches, flat z and BC tests pass, 0/20 reversed height orders")
