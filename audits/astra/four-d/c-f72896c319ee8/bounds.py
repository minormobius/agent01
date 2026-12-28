"""Exact postprocessing. Analytic inequalities are in README.md.
No imported witness modules. All lower bounds rounded down before ceilings.
"""
from fractions import Fraction as F
from math import isqrt, ceil

scale=10**18
def root(q):
    k=isqrt(q*scale**2)
    return F(k,scale),F(k+1,scale)
rl,rh=root(2)
sl,sh=root(3)
pl=F(3141592653589793238,scale)
ph=pl+F(1,scale)

def atan_inv(q):
    a=sum(F((-1)**i,(2*i+1)*q**(2*i+1)) for i in range(18))
    return a,a+F(1,37*q**37)
a,b=atan_inv(5)
c,d=atan_inv(239)
assert pl < 16*a-4*d < 16*b-4*c < ph
def fib(i):
    p,q=0,1
    for _ in range(i): p,q=q,p+q
    return p

def counts(k):
    # s_i=7 F_(2i). Sum s_i for i=1..k-1 and use face incidence.
    V=7*fib(2*k-1)-6
    f=2*V+7*fib(2*k)-2
    r=F(1,64)
    old=F(91,10)
    published=F(V,2*k*k)/old*max(0,1-3*r*old*f/(F(314159,10**5)*V))**2
    slope=F(V,4*k*k)/(rh*ph)*max(0,1-6*r*rh*f/V)**2
    tight=V*max(0,1-2*r/sl-4*r*rh*f/V)**2/(4*rh*ph*(k-r)**2)
    return V,f,ceil(published),ceil(slope),ceil(tight)

if __name__=='__main__':
    for den in (500,520):
        h=F(1,den)
        # cos(2pi/3 + h/250) < cos(theta) via Taylor bounds.
        x=h/250
        assert -(1-x*x/2)/2 - sl*(x-x**3/6)/2 < -(1+2*h*h)/(2*(1-h*h))
    for k in (7,8):
        V=3*sum(fib(2*i+1) for i in range(1,k))
        R=k+1/sl
        upper=ph*R**2
        if k==8:
            assert V/(6*rh)>upper
            print('width',k,'V',V,'one-sign lower',float(V/(6*rh)),'upper',float(upper))
            continue
        for w in (F(1,40),F(1,250)):
            # Rational upper bound on sqrt(1+x) using its tangent at zero.
            per=sh/4*(1+(w*R)**2/2)
            old=V*(pl-14*w/sl)/F(182,10)
            new=V/(4*rh)*(1-14*w/(pl*sl))
            print('width',k,'V',V,'twist <=',w,'upper',float(upper),
                  'absolute lower',float(new),'negative orbit counts',
                  ceil((old-upper)/(6*per)),ceil((new-upper)/(6*per)))
            if w==F(1,250): assert new-upper>36*per
    print('k V f published sharper-angle eroded-incenter')
    for k in (10,12,15,20,25,27,28,29,30): print(k,*counts(k))
