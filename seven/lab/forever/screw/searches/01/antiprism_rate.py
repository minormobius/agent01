"""Exact identities and root bounds for antiprism_rate.md. Python 3.10+."""
from fractions import Fraction as F

if not __debug__:
    raise RuntimeError("enable assertions")


class Q:
    """Coefficients in the basis 1,t,t²,t³ with t the real positive fourth root of 2."""
    def __init__(self,*coeff):
        assert len(coeff)<=4
        self.c = tuple(map(F,coeff))+(F(0),)*(4-len(coeff))

    def __add__(self,b):
        return Q(*(x+y for x,y in zip(self.c,field(b).c,strict=True)))

    __radd__ = __add__

    def __neg__(self):
        return Q(*(-x for x in self.c))

    def __sub__(self,b):
        return self+(-b)

    def __rsub__(self,b):
        return b+(-self)

    def __mul__(self,b):
        v = [F(0)]*4
        for i,x in enumerate(self.c):
            for j,y in enumerate(field(b).c):
                v[(i+j)%4] += x*y*(2 if i+j>=4 else 1)
        return Q(*v)

    __rmul__ = __mul__

    def __eq__(self,b):
        return self.c==field(b).c

    def quadratic_sign(self):
        # Rational plus rational times sqrt(2).
        x,y,z,w = self.c
        assert not y and not w
        if x*z>=0:
            return sign(x+z)
        return sign(x)*sign(x*x-2*z*z)


def sign(x):
    return int(x>0)-int(x<0)


def field(x):
    return x if isinstance(x,Q) else Q(x)


def sub(a,b):
    return tuple(x-y for x,y in zip(a,b,strict=True))


def scale(k,a):
    return tuple(k*x for x in a)


def dot(a,b):
    return sum(x*y for x,y in zip(a,b,strict=True))


def cross(a,b):
    x,y,z = a
    u,v,w = b
    return y*w-z*v,z*u-x*w,x*v-y*u


def R(v):
    x,y,z = v
    return s*(x+y),s*(y-x),-z


t = Q(0,1)
half = F(1,2)
s = half*t*t
a,c = (-s,s,0),(-s,-s,0)
p,b = (half-s,half,-s*t),(half-s,-half,-s*t)
A,B,M = 3*half+2*s,s-half,3*half+3*s
N = (cross(c,b),cross(b,p),cross(p,a))
g = t*B
rows = ((-A,B,-1),(-A,3*half+s,1),(half,M,-1))
for n,row in zip(N,rows,strict=True):
    assert n==tuple(g*(row[0]*x-row[1]*y+row[2]*z) for x,y,z in zip(a,c,p,strict=True))
assert sub(p,b)==scale(s,sub(a,c))
assert dot(cross(N[0],N[1]),N[2])!=0
assert tuple(x+2*y+z for x,y,z in zip(*rows,strict=True))==(-(4+6*s),4+6*s,0)


def gap(r):
    return B-half*r-A*r*r-M*r**3


# The following identities have degree at most three in r.
for r in map(F,range(4)):
    w = cross(sub(p,scale(r,R(p))),sub(a,scale(r*r,R(R(a)))))
    assert -dot(c,w)==s*t*(1+r)
    assert w[2]==B*(1-r)*(1-2*s*r+r*r)
    assert dot(N[0],w)==g*s*t*gap(r)

lo = F("0.18082237574069650")
hi = F("0.18082237574069651")
assert gap(lo).quadratic_sign()==1 and gap(hi).quadratic_sign()==-1
assert F("0.00000114292403956753") < lo**8 < hi**8 < F("0.00000114292403956754")
print("three normal identities, radial bound and four polynomial samples passed")
print(".18082237574069650 < rate < .18082237574069651")
