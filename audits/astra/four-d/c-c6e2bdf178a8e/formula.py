"""Independent point formula for K and the 177 transfer columns."""
from math import log,pi,cosh,sqrt,tanh

def term(t,theta,g):
    h=log(g)
    a,r=abs(t)/min(g,1),abs(t)/sqrt(g)
    x=theta/pi
    sign=(t>0)-(t<0)
    e=[1,1/cosh(h),1/cosh(h/4)]
    T=[tanh(h/j) for j in (4,2,1,1/3)]
    K=1+(9182*T[1]-482*T[2]+313*T[3]+a*(4732*T[0]-643*T[2])-4292*a*a*T[3]+
        sign*theta*(-10686*r**(19/12)+1436*r**4+1648*a+520*a**3
          -(14783*a*e[1]+(11094+4933*e[2])*a*a)/pi))/10000
    f=[]
    for w in (a,a*a,a**3,r,r**(19/12),r**2.5,r**4):
        for q in e:f.extend((sign*w*x*q,sign*w*q))
    for u in T:
        for w in [1,a,a*a,r]:f.extend([u*w,u*w*x])
    for u,v in zip([T[0],T[2],T[3]],[r*e[1],a,a**3*e[2]]):
        f.extend([x*x*b for b in (u,u*a,sign*v,u*r)])
    f.extend([0]*(108-len(f)))
    for j in range(3):
        f.extend(x**j*v*w for v in (1,a,a*a,r) for w in e)
        f.extend(sign*x**j*u*v for u in (T[0],T[2],T[3]) for v in (a,a*a,r))
    f.extend(sign*x*x*v*w for v in (a,r) for w in e)
    assert len(f)==177
    return K,f
