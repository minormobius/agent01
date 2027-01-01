"""Exact tests in an orthonormal frame, independent of the Seven programs."""
from sympy import Matrix, Poly, Rational, binomial, cancel, eye, factor, sqrt, symbols, together

a, ey, k = eye(3).columnspace()
h, half = sqrt(3)/2, Rational(1,2)
b = a/2+h*ey
zero = 0*a
T, V, B, eps, P, Q, G, L, mu = symbols('T V B eps P Q G L mu', real=True)


def eq(x,y):
    z = x-y
    for e in (list(z) if isinstance(z,Matrix) else [z]):
        assert cancel(together(e)) == 0, factor(e)


def trig(t):
    return (1-t*t)/(1+t*t), 2*t/(1+t*t)


def tip(d,e,c,s):
    return d/2+c*(e-d/2)+h*s*k


def det(d,e,f):
    return d.cross(e).dot(f)


def meet(off,ray,left,right):
    # off + t ray = x left + y right
    A = Matrix.hstack(-ray,left,right)
    assert cancel(A.det()) != 0
    return (A.adjugate()*off/A.det()).applyfunc(cancel)


c,s = trig(T)
d,u = trig(V)
p,q = tip(a,b,c,s),tip(b,a,d,u)
m,D = a.cross(p)/h,b.cross(q)/h
Delta,J = s*u/2-c*d, s*u+d*(1-c)/2
eq(m.dot(D),Delta)
project = Matrix.hstack(b,q,D).inv()*Matrix.hstack(a,p)
eq(project[1,1],J)
eq(project[:2,:].det(),Delta)
# C to p versus XAB. At J=0 the two faces incident on XB
# have opposite signed denominators and a common third numerator.
eq(meet(-D,p,a,b),Matrix([-d,-J,Delta])/(h*s))
eq(det(p,b,a)-d*det(p,b,q),-u*J*det(h*D,b,q))
eq(det(p,b,a),-h*h*s)
eq(a.dot(D),h*u)
eq((q-b).cross(-b), h*D)
eq((-a).cross(p-a), -h*m)
print("Projection: ray, transverse determinant and two incident faces agree at J=0")

# Square the necessary upper bound for t from (8),(9) at r<=1/3.
# Bernstein coefficients for the gap numerator on [0,1/3].
r = T/3
gap = 9*(1-r)**2*(1-r*r) - (1+3*r*r)*(3-5*r-6*r*r)**2
poly = Poly(gap,T)
n = poly.degree()
coefs = [sum(poly.nth(i)*binomial(j,i)/binomial(n,i) for i in range(j+1))
         for j in range(n+1)]
assert coefs[0] == 0 and min(coefs[1:]) > 0
v = B
lo,hi = (1-v*v)/(2*v), (4-v*v)/(4*v)
eq((hi-2*lo)/(2*hi-lo), v*v/2)
print("Angle: Bernstein coefficients",coefs)

# Rank test for tip survival. At a disappearing tip both end inequalities
# would have to be equalities because of the three bars.
def blocks(*args):
    return Matrix.vstack(*args).T
bars = Matrix.vstack(blocks(a,zero,-a),blocks(zero,b,-b),blocks(a-b,b-a,zero))
eq(Matrix([[2,2,-1]])*bars,blocks(a+b,a+b,-2*(a+b)))
planes = Matrix.vstack(blocks(k,zero,zero),blocks(zero,k,zero))
ends = Matrix.vstack(blocks(a+b,zero,zero),blocks(zero,a+b,zero))
rank = Matrix.vstack(bars,planes,ends)[:,:6].rank()
assert rank == 6
print("Vanishing tip: endpoint system rank",rank,"of 6")

# Mixed orientation across BY. Write gamma >= v and tan(v/2) = V >= 1.
# Then 0 < B = tan(beta/2) <= 2/V. At V=1 perturb inside XBY.
cb,sb = trig(B)
z = tip(a,b,cb,-sb)
qneg = tip(b,a,d,-u)
Dneg = b.cross(qneg)/h
t = -d
hit = meet(-h*Dneg,b,a,z)
eq(hit,Matrix([u/2+t*cb/sb,u-t*B/2,t/sb]))
eq(hit[1].subs(B,2/V),1/V)
eq(hit[0].subs(B,2/V)*4*u,3*(t-half)**2+Rational(5,4))
edge = meet((-h*Dneg+eps*qneg).subs(V,1),b,a,z)
eq(edge.subs(eps,0),Matrix([half,1,0]))
eq(edge[2],eps/sb)
print("Mixed bearings: I >= 1/V, 4 sin(v) L >= 5/4, endpoint J = eps/sin(beta)")

U = -P*a + (P/2-Q)*ey/h + G*k/sqrt(3)
for axis,tip0,normal,r,sine,first,other in (
    (a,p,m,-c,s,P,Q), (b,q,-D,-d,u,Q,P)):
    line = 2*(axis+tip0).dot(U)
    plane = 2*h*normal.dot(U)
    eq(line, r*(2*other-first)+sine*G-3*first)
    eq(plane,sine*(2*other-first)-r*G)
    eq(r*line+sine*plane,2*other-(1+3*r)*first)
    end = -first*axis+mu*(tip0-axis/2)
    eq(end.dot(axis+tip0),3*(mu-2*first)/4)
    eq(end.dot(k),mu*h*sine)
# The two tetrahedral rays have a strict centroid hit at each height sign.
i,e = a-b,-b
for sign in (-1,1):
    apex = (a+b)/3+sign*sqrt(6)*k/3
    eq(meet(-sign*k,apex,a,b),Matrix([3,1,1])/sqrt(6))
    eq(det(i,e,apex-b),-sign/sqrt(2))
    eq(det(i,apex-b,e),sign/sqrt(2))
    eq((e-i/2).dot(sign*e),3*sign/4)
print("Both central inequalities, both apex heights and both choices x=C or N=C pass")

# Eliminate Z and z displacements with the hinge identity, using all
# four ends. No ordering of endpoint speeds is imposed.
ct,st = trig(B)
z = tip(a,b,ct,st)
F = c*ct+s*st
UC = -P*a+L*(z-a/2)
UA = -P*a+mu*(p-a/2)
checks = [(a+p,UA),(a+p,2*UC-UA),(z-2*a,UC),(z-2*a,2*UA-UC)]
eq(Matrix([4*v.dot(w)/3 for v,w in checks]),
   Matrix([mu-2*P,2*L*F-2*P-mu,L+2*P,2*mu*F-L+2*P]))
eq(z.cross(a).dot(UA),h*h*mu*(st*c-ct*s))
eq((p-a/2).dot(UC).subs(B,T),h*h*L)
eq((p-a/2).dot(UA),h*h*mu)
print("Flat: all four end products in (8), transverse sign and both common-bearing tests pass")
