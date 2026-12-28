"""Verify proposed reserves by endpoint inequalities, without optimizing a quotient."""
from fractions import Fraction as F
from math import isqrt
q=F('1.158')
r0=F('.182')
r1=F('1.370')
v=F('.867')
h2=F(3,4)
assert F(47,16)<(2*F('.866')-F('.01'))**2
assert F('.866')**2<h2<v*v
def H(r):
    return max(F('.960')-v*r,(F('1.005')-v*r)/F('1.4'))
joint=(F('1.4')*F('.960')-F('1.005'))/(F('.4')*v)
assert r0<joint<1<q and H(q)>0
assert F('3.2')**2<F('3.7')**2*h2 and v*(r1+F('.0017'))<F('1.190')
def down(x):
    return F(isqrt(int(x*10**32)),10**16)
for f in (F(0),r0/2):
    d=(2*down(2)-down(3)-F(1,10**16))/6
    assert d*down(1-f*f)+f/(100*v)>r0
for s in (4,1):
    def pow_s(x):return down(down(x)) if s==4 else x
    def p(x):return pow_s(x) if x<=1 else 1+pow_s(x-1)
    donor=min([p(r1)]+[p(q-2*b)+2*pow_s(b)
                         for b in [F('.001'),(q-1)/2,(q-F('.137'))/2]])
    if s==4:
        assert donor==p(r1) and F('.7799')**4<F('.37')<F('.7800')**4
    for pool in (p(q),donor):
        def works(ppm):
            B=F(2*ppm,10**6-ppm)
            return B<=p(q) and all(p(r)+2*pow_s(H(r))*(pool-B)>=B
                                    for r in [r0,joint,F(1),q])
        k=0
        for j in reversed(range(19)):
            if works(k+(1<<j)): k+=1<<j
        print('power 1/'+str(s),'nonquiet lower ppm',int(pool*10**6),'off-line lower ppm',k)
        assert k>=(281400 if s==1 else 392500 if pool==p(q) else 410100)
