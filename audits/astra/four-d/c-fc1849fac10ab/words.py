"""Exact rate check in Z[2 cos(2pi/7)]. Expects the sibling bounds.py."""
import sys
from pathlib import Path
from fractions import Fraction as F
from math import ceil
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-f72896c319ee8'))
from bounds import counts
Z=(0,0,0)
E=(1,0,0)
def t(p):
    a,b,c=p
    return c,a+2*c,b-c
def minus(p,q):
    return p[0]-q[0],p[1]-q[1],p[2]-q[2]
def plus(p,q):
    return p[0]+q[0],p[1]+q[1],p[2]+q[2]
def cubic(x):return x**3+x**2-2*x-1
D=10**15
l=1246979603717467
h=l+1
# t=2 cos(2pi/7) in (1,2), cubic strictly increasing there.
assert cubic(F(l,D))<0<cubic(F(h,D))
def low(p):
    a,b,c=p
    return a*D**2+b*(l if b>=0 else h)*D+c*(l if c>=0 else h)**2
def cosh_bounds(x):
    # Sum the first 41 terms, then twice the next term.
    assert 0<=x<=9
    a=b=F(1)
    y=x*x
    for i in range(1,41):
        b=b*y/((2*i)*(2*i-1))
        a+=b
    return a,a+2*b*y/(81*82)
assert cosh_bounds(F(1091,1000))[0]>F(h,2*D-h)
def below_acosh(a):
    i,j=0,90000
    while j-i>1:
        m=(i+j)//2
        if cosh_bounds(F(m,10000))[1]<a: i=m
        else: j=m
    return i

N=21
minima=[None]*(N+1)
num=[0]*(N+1)
def visit(w,x,y,z):
    n=len(w)
    if n and n%3==0:
        p=minus(plus(x,x),t(plus(y,z)))
        assert low(minus(Z,y))>0 and low(minus(Z,z))>0
        assert low(p)>2*D**2,(w,p,y,z)
        r=low(p),w,p
        if minima[n] is None or r<minima[n]: minima[n]=r
        num[n]+=1
    if n==N:return
    a=minus(t(plus(y,z)),x)
    if not w.endswith('LL'):visit(w+'L',z,y,a)
    if not w.endswith('RR'):visit(w+'R',y,a,z)
visit('',E,Z,Z)
assert num[3]==6 and minima[3][2]==(1,1,0)
rates={}
for i in range(3,N+1,3):
    a,w,p=minima[i]
    rates[i]=below_acosh(F(a,2*D**2))
    print(i,'words',num[i],'lower units 1e-4',rates[i],'witness for minimum lower bound',w,p)
assert rates[3]>=4919 and 2*10910*25 < 4919*111
cost=[0,0,0]
for i in range(3,600):
    cost.append(max(r+cost[i-m] for m,r in rates.items() if m<=i))
def result(k,M,P):
    return M,P,ceil(F(M,512*k)),ceil(F(M,512*k*P)),max(0,ceil(F(M,P))-512*k)
print('k, (M, cap, thin, paths, breaks) for published, new with old ellipse, new with incenter')
for k in [20,25,26,27,28,29,30]:
    _,_,M,U,T=counts(k)
    P=3*(111*k//25)+4
    n=next(i for i,d in enumerate(cost) if d>2*k*10910)
    print(k,result(k,M,P),result(k,U,n+1),result(k,T,n+1))
    if k==30:assert result(k,M,P)==(105821154,403,6890,18,247224)
