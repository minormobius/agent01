"""Independent fan exclusions. Run in the pinned screw/ directory.
Read only the row selections from wheel.cpp and four.cpp, as untrusted hints.
Use integer intervals with arbitrary precision products, a different determinant
expansion and a stack partition. No C++ calls. Python 3.10+.
"""
from math import isqrt
from itertools import product,combinations
from collections import Counter,defaultdict
import re
from pathlib import Path

hints=defaultdict(list)
for src in ('wheel.cpp','four.cpp'):
    for signs,i,pick in re.findall(r'\{"([-+]+)",\s*(?:(\d+),\s*)?\{([0-9, ]+)\}',Path(src).read_text()):
        hints[signs].append((int(i or 0),list(map(int,pick.split(',')))))

Q=100*(1<<40)
class I:
    __slots__='a','b'
    def __init__(self,a,b=None):
        self.a,self.b=a,(a if b is None else b)
        assert self.a<=self.b
    def __neg__(p):return I(-p.b,-p.a)
    def __add__(p,q):return I(p.a+q.a,p.b+q.b)
    def __sub__(p,q):return I(p.a-q.b,p.b-q.a)
    def __mul__(p,q):
        v=(p.a*q.a,p.a*q.b,p.b*q.a,p.b*q.b)
        return I(min(v)//Q,-(-max(v)//Q))
    def inv(p):
        assert p.a*p.b>0
        return I(Q*Q//p.b,-(-Q*Q//p.a))
    def sqrt(p):return I(isqrt(max(0,p.a)*Q),1+isqrt(p.b*Q))
    def sign(p):return (p.a>0)-(p.b<0)
O,H,J=I(0),I(Q//2),I(Q)
def add(a,b):return tuple(x+y for x,y in zip(a,b))
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def neg(a):return tuple(-x for x in a)
def scale(a,r):return tuple(x*r for x in a)
def dot(a,b):return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
def cross(a,b):return tuple(a[i]*b[j]-a[j]*b[i] for i,j in ((1,2),(2,0),(0,1)))
def vol(a,b,c):return dot(a,cross(b,c))
def det(a,b,c,d):
    # Laplace expansion on the first two columns
    out=O
    rows=a,b,c,d
    for i,j in combinations(range(4),2):
        k,l=[r for r in range(4) if r!=i and r!=j]
        p,q,r,s=rows[i],rows[j],rows[k],rows[l]
        v=(p[0]*q[1]-p[1]*q[0])*(r[2]*s[3]-r[3]*s[2])
        out=out+v if (i+j)%2 else out-v
    return out.sign()
def check(S,z,outer):
    N=len(S)
    t=[(-z if j%2 else z) for j in range(N+1)]
    x,u={},{}
    pivot=N//2
    u[pivot]=(t[pivot],(J-z*z).sqrt(),O)
    x[pivot]=(J,O,O)
    for s,end in ((-1,0),(1,N)):
        for j in range(pivot,end,s):
            k=j+s
            v,h=(x[j],t[j]) if s==1 else (neg(x[j]),-t[j])
            a=((H-h)*(J+h).inv()).sqrt()
            if (S[min(j,k)]=='-')==(s==1):a=-a
            f=scale(add(scale(sub(v,u[j]),H),scale(cross(v,u[j]),a)),(J-h).inv())
            u[k]=add(f,u[j])
            x[k]=sub(f,v) if s==1 else sub(v,f)
    if N==6 and (dot(u[0],u[6])-H).sign():return 'closure'
    wind=N==5 and '-' not in S and not outer
    if wind:
        m=dot(u[5],u[0])
        if m.a<0 or m.b>3*Q//4:return
        p=scale(add(u[0],u[5]),H)
        b=scale(cross(u[0],u[5]),((H+m)*(J-m).inv()).sqrt())
        u[6]=scale(sub(p,b),(J+m).inv())
        axis=neg(add(add(u[0],u[1]),u[2]))
        if not all(vol(axis,u[j],u[(j+1)%7]).a>0 for j in range(7)):return
        u[6]=scale(add(p,b),(J+m).inv())
    normals={}
    for j in x:
        a,b=(j-1)%7,(j+1)%7
        rays=[x[j],sub(u[b],u[j]) if b in u else None,neg(u[j]),
              sub(u[a],u[j]) if a in u else None,neg(x[j])]
        if j==0:rays[-1]=None
        if j==N:rays[0]=None
        normals[j]={i:cross(r,s) for i,(r,s) in enumerate(zip(rays,rays[1:])) if r and s}
    def forced(j,e):
        for a,b in combinations(normals[j].values(),2):
            s=vol(x[j],a,b).sign()
            if s and vol(x[j],e,b).sign()==vol(x[j],a,e).sign()==s:return True
        return False
    if N!=6 and not wind:
        for j in range(1,N-1):
            f=sub(u[j],u[j+1])
            for v in (f,neg(f)):
                if forced(j,v) and forced(j+1,neg(v)):return 'edge'
    if outer:return
    for i,pick in hints[S]:
        stop=i+1 if N==6 else N
        assert (1<=i<5 if N==6 else i==0)
        rows={k:cross(u[(k-1)%7],u[k])+(O,) for k in u if (k-1)%7 in u}
        # Carry the transverse coordinate as a four-entry linear form.
        form=(O,O,O,J)
        for j in range(i,stop+1):
            w=cross(x[j],u[j])
            r=sub(u[j],scale(x[j],t[j]))
            for k,n in normals[j].items():
                rows[7+4*(j-i)+k]=add(scale(u[j]+(O,),dot(r,n)),scale(form,dot(w,n)))
            if j<stop:
                f=dot(w,sub(u[j+1],u[j]))
                if not f.sign():break
                form=sub(scale(add(u[j],u[j+1])+(O,),(J+t[j])*H*f.inv()),form)
        else:
            if not all(p in rows for p in pick):continue
            assert len(set(pick))==5
            selected=[rows[p] for p in pick]
            signs={(-1)**k*det(*(selected[:k]+selected[k+1:])) for k in range(5)}
            if len(signs)==1 and 0 not in signs:return 'winding+dual' if wind else 'dual'

for size in (4,5,6):
    stats=Counter()
    for tail in product('+-',repeat=size-1):
        S='+'+''.join(tail)
        cut=26*Q//100
        todo=[(-Q//2,Q//2,False)] if size==6 else [(-Q//2,-cut,True),(cut,Q//2,True)]
        if size==5 or size==4 and '-' in S:todo.append((-cut,cut,False))
        width=sum(b-a for a,b,_ in todo)
        while todo:
            a,b,out=todo.pop()
            reason=check(S,I(a,b),out) if b-a<=Q//128 else None
            if reason:
                stats[reason]+=1
                width-=b-a
            else:
                mid=(a+b)//2
                assert a<mid<b,(S,a,b)
                todo.extend(((a,mid,out),(mid,b,out)))
        assert width==0
    print(size,'steps',dict(stats))
print('4-step ++++ central interval reserved for the analytic argument.')
