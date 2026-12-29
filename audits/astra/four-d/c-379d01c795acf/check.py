"""Independent symbolic face differentials and rational extremum bounds."""
from fractions import Fraction as F
from math import comb, ceil
import sympy as s


def geometry():
    x,y,a,b,m = s.symbols('x y a b m')
    j = s.sqrt(s.Rational(3,4)-x*x-y*y+x*y)

    def gradient(num,den):
        return s.Matrix([s.factor((den*num.diff(t)-num*den.diff(t))/(num**2+den**2))
                         for t in (x,y)])

    T,U = gradient(y-x/2,j),gradient(x-y/2,j)
    phi = gradient(j,s.Rational(1,2)-x*y)
    assert (phi-x*T-y*U).applyfunc(s.factor) == s.zeros(2,1)
    det = T.row_join(U).det()
    assert s.factor(det*(1-x*x)*(1-y*y)) == -1
    side = (m*phi-a*T-b*U)[1]*2*(1-y*y)*j
    assert s.factor(side - (2*a*y*y-(m+2*b*x)*y+2*m*x+b-2*a)) == 0
    dy = (phi-T-U/2)[1]*(1-y*y)*j
    assert s.factor(dy-((1-y/2)*x+y*y-y/2-s.Rational(3,4))) == 0
    print('weighted fold differential, saddle, boundary polynomial and polar derivative OK')


def acos_error():
    # For x>=0 put z=sqrt(1-x). Stationary points of the signed error
    # in z obey (2-z^2)(d/dz z P(1-z^2))^2=4. Extra roots are harmless.
    z = s.Symbol('z')
    coeffs = list(map(F,['1.5707288','-.2121144','.0742610','-.0187293']))
    q = z*sum(s.Rational(c)*(1-z*z)**i for i,c in enumerate(coeffs))
    polynomial = s.Poly((2-z*z)*q.diff(z)**2-4,z)
    roots = polynomial.intervals(inf=0,sup=1,eps=s.Rational(1,10**15))
    bounds = [(F(u),F(v)) for (u,v),_ in roots] + [(F(0),F(0)),(F(1),F(1))]
    sq = F('1.4142135623730950488')
    eps = F('1e-19')
    assert sq**2 < 2 < (sq+eps)**2
    worst = F(0)
    for lo,hi in bounds:
        t = (lo+hi)/2
        approx = t*sum(c*(1-t*t)**i for i,c in enumerate(coeffs))
        # 2 asin(t/sqrt(2)). Omitted positive series bounded by
        # sqrt(2) * sum_{k>=60} (1/2)^k. |error derivative| < 10.
        assert sum((1+2*i)*abs(c) for i,c in enumerate(coeffs))+2 < 10
        series = sum(F(comb(2*k,k),8**k*(2*k+1))*t**(2*k+1) for k in range(60))
        err = abs(approx-sq*series) + eps*series + F(4,2**60) + 10*(hi-lo)
        worst = max(worst,err)
    print(len(roots),'interior stationary candidates, ideal acos error <=',
          ceil(worst*10**12),'trillionths')
    assert worst < F('69e-6')


def pads():
    v,u = F(1,2**24), F(1,2**53)
    micro = F('1e-6')
    end = 31*10**9
    assert 8*3**20+1 < end < 10**11 < 10**12-1
    assert (10**12-1-end)**2 > 9*10**23
    # sin(t) >= t-t^3/6 for t small and nonnegative.
    t = F('4e-8')
    assert F(end,10**18)*(1+10*v) < t-t**3/6
    low = (1+10*u)*(1-micro)*(1+v)
    high = (1-10*u)*(1+micro)*(1-v)
    assert (1-2*v)*(1-v) > (1+F('6e-7'))*(low+F('1.01e-8'))*(1+v)
    assert (1+2*v)*(1+v) < (1-F('6e-7'))*high*(1-v)
    arith = 2*((1+v)**10-1)+7*v+F('4e-9')
    assert arith < 5*micro and 69*micro+arith+t+4*v < 80*micro
    width = 20*micro-2*F('3.15')*v
    slope = F('2.5')+2*F('19.1')*v/width
    assert width > 19*micro and slope < F('2.8')
    chord = (F('19.1')+4*F('2.8')*F('6.3')+2*9+3*21)*v
    assert chord < 11*micro and chord+12*v < 12*micro
    assert F('.26')*17 < F('4.5')
    assert 12*micro+56*v < 17*micro
    ind = 7*12*micro+5*micro
    path = 7*17*micro+6*185*v+5*micro
    assert ind < 90*micro and path < 191*micro
    print('independent and path overstatement allowances (millionths)',
          float(ind/micro),float(path/micro))
    print('slacks at B=.0009 (millionths)',float(100-ind/micro),float(200-path/micro))
    # Original 1024-bin indexing of mode 5, step 2.
    assert F(80*10**6,8*512**2) < 40
    for k in range(512,1024,2):
        assert 121+96000000//(k*k) >= 120+F(192*10**6,8*(k//2)**2)
    print('mode 5 reserve arithmetic OK')


if __name__=='__main__':
    geometry()
    acos_error()
    pads()
