"""Bar derivatives, second-order terms and projected matches."""
import sys
from pathlib import Path
import sympy as sp
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-d97bc8c5ad76a'))
from planes import *


def four():
    # Rational parametrization makes the two rotated equations polynomial
    # after clearing denominators. Keep the oblique variable free.
    t,a,i,v,e,d,r=sp.symbols('t a i v e d r')
    c,s=(1-t*t)/(1+t*t),2*t/(1+t*t)
    m=sp.Rational(3,4)
    half=sp.Rational(1,2)
    f=sp.sqrt(5)
    A=(-3*f*a,-2*f*a,a)
    I=(-3*f*i,-2*f*i,i)
    V=(-3*f*a,2*f*a-4*f*i,v)
    def g(x,y):
        return x[0]*y[0]+m*dot(x[1:],y[1:])
    assert sp.expand(g((1,0,0),sub(V,A)))==sp.expand(g((-half,-1,0),sub(V,I)))==0
    J=(r,-c*d-s*e,s*d-c*e)
    eqs=[g((u,-c,s),sub(J,w)) for u,w in ((-half,A),(half,V))]
    sol=sp.solve(list(map(sp.cancel,eqs)),[r,d])
    D=2*f*c*i+s*(a+v)/2
    R=-3*f*((1+c)*a-c*i)+m*s*(v-a)
    assert sp.cancel(sol[d]-D)==sp.cancel(sol[r]-R)==0
    # Physical N-x in the fixed frame and its metric dot with J.
    x=(0,(-2*c+2*sp.sqrt(2)*s)/3,(2*s+2*sp.sqrt(2)*c)/3)
    assert sp.cancel(g(x,J)-d/2+e/sp.sqrt(2))==0
    E=D/2-e/sp.sqrt(2)
    L2=R**2+m*(D**2+e**2)
    for k,cost,sq in zip((a,i,v,e),(s/4,f*c,s/4,1/sp.sqrt(2)),
                         (3+(3+12*f*(1+c)/s)**2,12,12,2*m)):
        axis={j:(-1 if j==e else 1)*int(j==k) for j in (a,i,v,e)}
        assert sp.cancel(E.subs(axis)-cost)==0 and sp.cancel(L2.subs(axis)-sq*cost**2)==0
    print('four ray ratios squared: 1/g^2, 12, 12, 3/2')
    T=solved({'X':-3,'U':-2,'N':Q(1,100),'j':Q(1,100)})
    assert T['x'][0]==-two
    shift=vec(Q(2,5),Q(1,4),Q(3,2))
    assert all(sign(Q(49,25)-size2(add(z,shift)))>0 for z in T.values())
    slope=(Q(1,400)-T['x'][0]*W['j'][0]+five/50+two/100)/(6*five)
    assert sign(slope+Q(7,5))<0 and sign(6*five-Q(133,10))>0
    assert sign(Q(156,4000)-Q(31,798))>0
    print('translated speeds < 7/5, low slope',value(slope).str(15),'signed budget 31/798 < 156/4000')


def diagonal():
    a,v,T,d,i,w,e,b=sp.symbols('a v Q d i w e b')
    m=sp.Rational(3,4)
    half=sp.Rational(1,2)
    r=-6*sp.sqrt(5)*a
    N=(0,-2+T*T*b*b/2,T*b)
    I=mul(i*b*b,(-3*sp.sqrt(5),-2*sp.sqrt(5),1))
    D=(r*b,-w*b*b,-e*b*b)
    def norm2(x):
        return sp.expand(x[0]**2+m*dot(x[1:],x[1:]))
    # Only x's first component needs its order-one term.
    assert solved({'U':-1})['x'][0]==-two/2
    x=(-d*b/sp.sqrt(2),-sp.Rational(4,3),-2*sp.sqrt(2)/3)
    diag=(norm2(sub(add(N,D),I))-norm2(N)).coeff(b,2)
    chord=(norm2(sub(add(N,D),x))-norm2(sub(N,x))).coeff(b,2)/2
    angle=m*(T**2-(T-a-v)**2)
    F=sp.expand(chord.subs(w,sp.solve(diag-angle,w)[0]))
    assert sp.expand(F-(sp.sqrt(5)*i-e/sp.sqrt(2)+T*(a+v)/4-3*sp.sqrt(10)*d*a+
                        60*a*a-(a+v)**2/8))==0
    assert sp.expand(4*F.subs({i:0,v:0,e:0})).coeff(a,2)==sp.Rational(479,2)
    assert sign(Q(60)-3*ten-Q(1,4)-50)>0
    u,w=sp.symbols('u w')
    for side in (1,-1):
        # jA against NB or jV against Ny, fractions from j and N.
        diff=sub(add((r,0),mul(u,(side*half,1))),mul(w,(-side*half,1)))
        hit=sp.solve(diff,[u,w])
        assert hit[u]==hit[w]==side*6*sp.sqrt(5)*a
    print('diagonal',diag,'chord',chord,'negative coefficient 479/2, both projections')


def near():
    r,s,P=sp.symbols('r s P')
    h=sp.sqrt(3)/2
    def phys(k):
        return tuple(K.to_sympy(c)*m for c,m in zip(slide[k],(1,h,h)))
    def n(word):
        a,b,c=map(phys,word)
        return mul(1/h,cross(sub(b,a),sub(c,a)))
    for word,m in [('BUx',s),('BxN',-r-s/2)]:
        assert sp.simplify(dot(n(word),(r,h*s,0))-2*sp.sqrt(2)*h*m/3)==0
    assert all(sp.sign(n(word)[2])==side for word,side in
               [('AVI',-1),('ByC',1),('AjV',-1),('BNy',1),('BYX',-1),('BCY',1),('BXU',-1)])
    def ray(a,b,t):
        return mul(t,tuple(K.to_sympy(z) for z in sub(slide[b],slide[a])[:2]))
    def equal(a,b):
        assert all(sp.expand(x)==0 for x in sub(a,b))
    # Coordinates at B1. Eliminate max(J,0)-max(-J,0) as J.
    equal(ray('B','X',r+s/2),add((r,s),ray('B','Y',r-s/2)))
    V=(3*P,-2*P)
    equal(add(V,ray('V','I',2*P)),ray('B','y',4*P))
    W=s+2*P
    J=r-3*P+W/2
    equal(add(V,ray('V','A',J)),add((r,s),ray('B','N',W)))
    assert sp.expand(4*r+8*P+2*(r+4*P+2*P))==6*r+20*P
    print('near B: two normals and three projected matches, numerator 6r + 20P')


if __name__=='__main__':
    four()
    diagonal()
    near()
