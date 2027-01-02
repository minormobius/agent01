"""Symbolic checks in the frame (c,D,k), then in a Gram basis."""
from sympy import Matrix, Rational as Q, sqrt, sin, cos, symbols, trigsimp, simplify, pi
from itertools import permutations

h=sqrt(3)/2
# (c,D,k) is LEFT handed since b cross c = h k.
c,D,k=Matrix.eye(3).columnspace()
a=-c
B,S,F=symbols('beta S F',real=True)
def spoke(theta):
    return a/2+h*(cos(theta)*D+sin(theta)*k)
r,p,w=map(spoke,(B,S,F))
n=-c.cross(r+c)/h
assert simplify(r.diff(B)/h+n)==Matrix.zeros(3,1)
assert n.subs(B,pi)==k and (r+c).subs(B,pi)==c-(c/2+h*D)
assert trigsimp((-Matrix.hstack(a,p,w).det()).subs(F,S+symbols('delta')))==h**2*sin(symbols('delta'))
for v,target in zip([a,p,w],[Q(3,4),(1-r.dot(p))/2,(1-r.dot(w))/2]):
    assert trigsimp((a-r/2).dot(v)-target)==0
assert [s for s in permutations('Ay') if ('yA'+''.join(s))!='yAyA']==[('A','y')]
print('Cz exit B,Z,A,y, angular derivative -n, cone products and beta=pi verified')

# b,z,M,j. Treat v and the vertical j component as free except for the dots.
s,u=symbols('s u',real=True)
b,z,M,j=Matrix.eye(4).columnspace()
m=3*s/2-1
G=Matrix([[1,-Q(1,2),m,Q(1,2)],[-Q(1,2),1,Q(1,2),(3*u-1)/4],
          [m,Q(1,2),1,Q(1,2)],[Q(1,2),(3*u-1)/4,Q(1,2),1]])
sq=lambda v:(v.T*G*v)[0].expand()
U,V=b+M-j,z+j-M
for x,y in [(U,b),(V,z)]:
    assert simplify(sq(x)-2*(y.T*G*(M+j))[0])==0
assert sq(V)==(1+3*u)/2
assert simplify(9*(s+u)-2-sq(U-2*V))==0
coef=Matrix([[s-1,(1-u)/2],[s,u]])*Matrix([1-u,2])
assert simplify(coef[0]-s*(1-u))==0
assert simplify(coef[1]-((1-u)*sq(U-2*V)/9+Q(2,27)+(u+Q(1,3))*(u+Q(4,9))))==0
print('ray coefficient on c >= 2/27 including the endpoint')

g=sqrt(2)/2
P=(u*u-1+2*sqrt(2)*u)/(2*(1+u*u))
at_end=simplify(P.subs(u,sqrt(2))/2)
assert at_end==Q(5,12) and g/2<at_end<g
assert 5*g/6-Q(1,2)>Q(1,12)
print('strict334 endpoint DP-J',at_end,'corrected minimum lower bound 5 sqrt(2)/12 - 1/2 > 1/12')
