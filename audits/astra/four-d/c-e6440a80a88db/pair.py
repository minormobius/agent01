"""Disk orders, symbolic inward shift and uniform constants."""
import sys
from pathlib import Path
from collections import Counter
from itertools import product
from sympy import Matrix, symbols, sqrt, Rational, simplify, trigsimp, sin, cos
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-421c45f11f160'))
from orders import paths

assert __debug__
cases=Counter()
for p1,p2,G in paths():
    if p2[3]<p1[0]:
        assert p1[1]<p2[3] and G.index((0,0))<G.index((1,3))
        cases['crease']+=1
    elif p2[0]<p1[3]:
        assert p1[2]<p2[0]<p1[3]<p2[1] and G.index((1,0))>G.index((0,3))
        cases['inward']+=1
    else:
        assert max(p1)<min(p2)
        assert [j for j,k in G]==[1,1,0,0]
        cases['blocks']+=1
assert cases=={'blocks':4,'crease':1,'inward':1}
print('before crossing arguments',sorted(cases.items()))

# Physical orthonormal basis. Preserve the relation r^2+s^2=1 symbolically.
theta,J,H,P,Q,R,K,Yz,L0,La=symbols('theta J H P Q R K Yz L0 La',real=True)
r,s=sin(theta),cos(theta)
h=sqrt(3)/2
a,f,k=Matrix.eye(3).columnspace()
b=a/2+h*f
p=(1+r)*a/2-r*b+h*s*k
e=p-a/2
m=a.cross(p)/h
W=b+J*(a+b)+h*H*k
VC=P*a-(Q+P/2)*f/h+K*k
Vy=P*a+(P/2-R)*f/h+Yz*k
assert trigsimp(m.dot(m))==1 and trigsimp(p.dot(p))==1
assert trigsimp(s*e-r*h*m-h*k)==Matrix.zeros(3,1)
assert simplify(h*m.dot(W)+h**2*(s*(1+J)+r*H))==0
assert simplify(h*m.dot(VC)-s*(P/2+Q)+r*h*K)==0
assert simplify(e.dot(Vy)-r*(2*R-P)/2-h*s*Yz)==0
# La upper bound, using R <= 2P, r <= 1/3, Yz <= 0.
assert simplify(P/2-e.dot(Vy)-((1-3*r)*P/2+r*(2*P-R)-h*s*Yz))==0
# (2a-p).u_p = p.u_p - 2(p-a).u_p
inward=2*a-p
assert trigsimp(inward.dot(p))==0 and simplify(inward.dot(a))==Rational(3,2)
gain=P/2+L0-2*(-P/2+La)
assert simplify(gain-(P/2+L0+2*(P/2-La)))==0
print('inward gain >= P/2, h m.W < 0 and h m.V_C > 0 under the stated signs')

G=Matrix([[1,Rational(1,2)],[Rational(1,2),1]])
norm=lambda x,y:(Matrix([[x,y]])*G.inv()*Matrix([x,y]))[0]
assert max(norm(x,y) for x,y in product((-1,1),repeat=2))+1==5
x,y=symbols('x y',nonnegative=True)
for i,j in product((-1,1),repeat=2):
    assert simplify(4*(x+y)**2/3-norm(i*x,j*y)-4*(2+i*j)*x*y/3)==0
g=2+2/sqrt(3)*(2+2)
t=2+2/sqrt(3)*(2+g)
assert t<12
print('squared pair bound 5. Summed limiting coefficients',g,t,'< 12, slack',str((12-t).evalf(10)))
