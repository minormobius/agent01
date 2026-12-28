"""Independent integer cover on the closed normalized edge domains.
Python 3.10+. Bisect both coordinates at once. No interval library."""
from math import isqrt
from functools import lru_cache
from itertools import product

M=1<<48
def ceil(a,b):return -(-a//b)
def frac(a,b):return (a*M//b,ceil(a*M,b))
def sumint(*args):return tuple(map(sum,zip(*args)))
def scale(a,t):
    x,y=a*t[0],a*t[1]
    return min(x,y),max(x,y)
def mul(*args):
    v=(M,M)
    for t in args:
        c=[x*y for x,y in product(v,t)]
        v=(min(c)//M,ceil(max(c),M))
    return v
def div(a,b):
    assert b[0]>0
    return mul(a,(M*M//b[1],ceil(M*M,b[0])))
def root12(x):
    l=0
    for i in reversed(range(49)):
        t=l+2**i
        if t**12<=x*M**11:l=t
    return l
def tanh(r,k):
    # tanh((k/2) log r)
    a,b=r
    n=M**k
    return ((a**k-n)*M//(a**k+n),ceil((b**k-n)*M,b**k+n))
def sech(r,k):
    a,b=r
    n=M**k
    assert 0<=a<=b<=M
    return ((2*a**k*n*M)//(a**(2*k)+n*n),ceil(2*b**k*n*M,b**(2*k)+n*n))
one=M,M
pi=3141592653589793*M//10**15,ceil(3141592653589794*M,10**15)
rho=(3*M-isqrt(5*M*M)-1)//2

h=isqrt(3*M*M//4)
@lru_cache(None)
def coeff(r):
    return [tanh(r,k) for k in [4,8,24,2]]+[sech(r,k) for k in [4,1]]
def passes(a,r,small,e):
    a2=mul(a,a)
    u=mul(r,r,r,r)
    x=mul(a,u)[0] if small else a[0]
    if not e and 2*x>2*ceil((h+1)*(u[1] if small else M),M)+eps:return True
    t,b,c,d,se,sr=coeff(r)
    P=sumint(scale(9182,t),scale(-482,b),scale(313,c),
             mul(a,sumint(scale(4732,d),scale(-643,b))),scale(-4292,mul(a2,c)))
    if not small:P=scale(-1,P)
    y=mul(a,r,r)
    twelfth=root12(y[0]),root12(y[1])+1
    Q=sumint(scale(-10686,mul(y,*([twelfth]*7))),
             scale(1436,mul(y,y,y,y)),scale(1648,a),scale(520,mul(a,a2)),
             scale(-1,div(sumint(scale(14783,mul(se,a)),scale(11094,a2),
                                 scale(4933,mul(sr,a2))),pi)))
    top=pi[1]
    if not e:
        if x<2*eps:top=ceil(pi[1],2)+anglepad
        else:
            v=(x-2*eps)*M*M//(2*(h+1)*(isqrt(M*M-x*x)+1))
            top=ceil(pi[1],2)-v-v**3//(6*M*M)
    lower=M+(P[0]+mul(Q,(-pi[1],top))[0])//10000
    if e:return lower*100>-loss*M
    if lower+rho<=0:return False
    if small and 1000*u[1]<68*M:return True
    weight=u if small else one
    if wide:return (lower+rho)*weight[0]*1000>12*M*M
    if weight[1]*1000>=182*M and (lower+rho)*weight[0]*1000<=24*M*M:return False
    return (lower+rho)*(r[0] if small else M)*10000>455*M*M

for wide in [False,True]:
    if wide:
        eps=ceil(M,200)
        limit=isqrt(isqrt(M**4//200))+1
        loss=56
        anglepad=ceil(12*M,1000)
    else:
        eps=ceil(M,42**4)
        limit=ceil(M,42)
        loss=34
        anglepad=ceil(M,10**6)
    assert anglepad*h>2*eps*M
    print('wide' if wide else 'tiny')
    for small,e in [(True,True),(True,False),(False,False)]:
        stack=[((0,M),(0,limit if e else M),0)]
        count=leaves=depth=area=0
        while stack:
            a,r,d=stack.pop()
            count+=1
            if passes(a,r,small,e):
                leaves+=1;depth=max(depth,d);area+=(a[1]-a[0])*(r[1]-r[0])
                continue
            assert d<23
            def halves(q):
                n=sum(q)//2
                return [(q[0],n),(n,q[1])]
            for u,v in product(halves(a),halves(r)):stack.append((u,v,d+1))
        assert area==M*(limit if e else M) and 4*leaves==3*count+1
        print('E' if e else 'W','g<=1' if small else 'g>=1','leaves',leaves,'depth',depth)
    cost=ceil(loss*M,100)+4*(rho+1)
    floor=12*M//1000-ceil(cost,200) if wide else 455*M//10000-ceil(cost,42)
    assert 10000*floor>(15 if wide else 10)*M
    print('spine margin in millionths >=',10**6*floor//M)
