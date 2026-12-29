"""Exact center and return equations in the nontrivial orientation."""
from sympy import Matrix as M, symbols, sqrt, Rational as R, simplify
a,b,c,s=symbols('a b c s',real=True)
A=M([0,1,0]); B=M([1,1,sqrt(2)])/2; C=B-M([1,0,0])
u=[A,B,C,A,B]
g=-a*A-b*B
D=[A*A.dot(g)]
x=M([1,0,0])
# Use x on the exterior, with either sign for the zero projection.
for v,w in zip(u,u[1:]):
    edge=w-v
    x=edge-x
    system=M.hstack(edge,w,x).T
    assert simplify(system.det()**2)==R(1,2)
    D.append(simplify(system.inv()*M([D[-1].dot(edge),g.dot(w),0])))
assert simplify(D[2].dot((A-C).cross(-C)))==-a*sqrt(2)/8
d=D[4].subs({a:0,b:1})
r=sqrt(3)/2
e=(A-B/2)/r
f=B.cross(e)
l=-B/2+r*(c*e+s*f)
T=simplify(M.hstack(B,A,l).T.inv()*M([-1,-R(5,4),d.dot(l)]))
assert simplify(l.cross(-B).dot(d)/r-(-c+sqrt(2)*s)/sqrt(24))==0
bad=simplify(s*(-B).cross(l).dot(T)/r)
assert simplify(bad+r*s*s-c*s/sqrt(24)+c*c/sqrt(3))==0
# Negative definiteness of the entire numerator, even off the circle.
assert r/sqrt(3)-R(1,96)>0
h=d/sqrt(d.dot(d)); X=-x; Z=-X/2+r*h.cross(X)
z,p,t=[simplify(v.dot(l)) for v in [Z,h.cross(Z),h]]
# Take extrema of affine forms over the enlarged rectangle.
vals=[(cc,ss) for cc in (-1,-sqrt(R(2,3))) for ss in (-1/sqrt(3),0)]
for cc,ss in vals:
    assert z.subs({c:cc,s:ss})>R(52,100)
    assert p.subs({c:cc,s:ss})<R(19,100)
    assert t.subs({c:cc,s:ss})>R(65,100)
assert R(3,4)-R(19,100)**2>R(84,100)**2
assert R(26,100)+R(84*65,10000)>R(1,2)
assert R(19,100)**2<R(84*65,10000)
assert R(1,4)-R(251,1000)**2 > R(4465,10000)**2*(1-R(251,1000)**2)
print('D4',list(d),'return numerator',bad)
print('flank',z,p,t)
