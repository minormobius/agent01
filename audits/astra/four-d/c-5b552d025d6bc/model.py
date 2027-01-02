"""Differentiate the complete patch. Solve the contact and loss systems separately."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-03cbc3a411be6'))
from bounds import *

def fmt(x,n=15):
    return x.str(n,radius=False)


def inside(x,a,b):
    assert arb(str(a))<x<arb(str(b)),(x,a,b)


def vanishes(x):
    assert x.contains(0) and abs(x)<arb('1e-16'),x


def inputs(s):
    return list(map(arb,s.split()))


def combo(xs,ws):
    return tuple(dot(t,ws) for t in zip(*xs,strict=True))


def axes(n):
    return [[int(i==j) for j in range(n)] for i in range(n)]


# The full solve has the 32 bar equations and 16 gauge or input equations.
# X is an independent input. Slot 11 is the increase in the Z split.
def patch_column(v):
    r,s,t,c,x,u,y,n,z,p,q,d=v
    return field(r,s,t,c,u,y,n,z,p,q,X=x,Zsplit=d)


rawcols=[patch_column(e) for e in axes(12)]
cols=[{k:physical(u) for k,u in w.items()} for w in rawcols]
mu,vel=solve(False)
mu['A']=mu.pop('y')
D=(vel['y'][2]-vel['U'][2])/h
rise=12*arb(10).sqrt()*D
B=479*one/2+sum(2*mu[k]*dot(vel[k],O[k]) for k in 'AM')
dW=physical(field(Y=1)['W'])
a,b,c=dot(dW,dW),dot(dW,vel['W']),dot(vel['W'],vel['W'])-1
assert a>0 and c<0
cap=(-b+(b*b-a*c).sqrt())/a
inside(cap,'.854433998773','.854433998774')
Wstar=add(vel['W'],mul(cap,dW))
vanishes(dot(Wstar,Wstar)-1)
assert dot(Wstar,dW)>0
for H in [cap,arb('.83')]:
    for k,inc in [('X',H-D/4),('Y',H)]:
        v=add(vel[k],(0,0,h*inc))
        assert dot(v,v)<arb('.95')
print('Y cap',cap.str(20),'D',D.str(19),'B',B.str(19))


def speeds(w):
    return {k:combo([z[k] for z in cols],w) for k in names}


def state(w):
    return [dot(v,w[k]) for k,v in vel.items()]


def loss(w):
    return {k:-2*mu[k]*dot(vel[k],w[k]) for k in mu}


def gain(v):
    r,s,t,c,x,u,y,n,z,p,q,d=v
    return 12*arb(10).sqrt()*(y-u)-(n-y+c)+479*one/2*(q-p)


def contact(v,clear,late=False):
    r,s,t,c,x,u,y,n,z,p,q,d=v
    w=speeds(v)
    axis=normal('BxN')
    J=add(w['N'],mul(p,O['j']))
    fourth=-dot(axis,J) if clear else -dot(normal('CZW' if late else 'CWY'),w['C'])
    return [dot(normal('AMj'),w['M']),-h*n,dot(normal('AzM'),w['z']),fourth,
            -dot(normal('CWY'),w['Y']),D*(r+s*one/2)-cap*s-rise*(s+2*arb(5).sqrt()*p)]


def early(v,clear):
    L=loss(speeds(v))
    vanishes(sum(L.values())+gain(v)-B*(v[10]-v[9]))
    return contact(v,clear)+[L['U'],gain(v),L['A']]


def op(func):
    return arb_mat([func(v) for v in axes(12)]).transpose()


def submat(A,rows,columns):
    return arb_mat([[A[i,j] for j in columns] for i in rows])


def column(A,j):
    return col([A[i,j] for i in range(A.nrows())])


def put(x,fixed):
    it=iter(x)
    return [fixed[i] if i in fixed else next(it) for i in range(12)]


slots=[0,1,2,3,5,6,7,8]
plus=dict(E=inputs('21.36059 -3.96915 .01 -40.36785 1 3.11682 -3.69055 -.01 -20.74374 1 1.93973 0'),
          S=inputs('23.36842 -3.91605 .01 -44.35724 1 3.50724 -4.15420 -.01 -22.89885 1 2.06033 0'))
drop={'E':(45,38),'S':(50,42)}
ideal={}
early_ops={}
for k in 'ES':
    clear=k=='S'
    A=early_ops[k]=op(lambda v: early(v,clear))
    # Unit input p = X = 1. X has zero contribution to all rows.
    assert all(x.contains(0) for x in column(A,4).entries())
    response=submat(A,range(9),slots+[10]).solve(-column(A,9))
    w=ideal[k]=put(response.entries(),{4:one,9:one,11:0*one})
    # Project the four losses onto the first six contacts and -Delta T_A,U.
    L=op(lambda v:[sum(loss(speeds(v))[q] for q in 'CzxM')])
    basis=arb_mat([[A[i,j]*(1 if i<6 else -1) for i in [0,1,2,3,4,5,8,6]]
                   for j in slots+[9,10]])
    prices=submat(basis,range(8),range(8)).solve(col([L[0,j] for j in slots])).entries()
    assert all(z>0 for z in prices[:6])
    assert all(arb('-.807' if clear else '-.155')<z<0 for z in prices[6:])
    a,b=[L[0,j]-dot([basis[i,m] for m in range(8)],prices) for i,j in enumerate([9,10],8)]
    rate=(B+a)/(B-b)
    vanishes(rate-w[10])
    if clear:
        inside(rate,'2.028831547118','2.028831547119')
        inside(a,'162.30545','162.30546')
        inside(b,'69.34929','69.34930')
        assert a+b-2>229 and 137/(B-arb('14.9'))>arb('.48')
        start=229*arb('1.48')-arb('.807')*B-b
        assert start>30
    else:
        inside(rate,'1.906864406133','1.906864406134')
        inside(a,'276.54058','276.54059')
        inside(b,'-4.95993','-4.95992')
        start=a+b-2-arb('.155')*B
        assert start>200
    print(k,'growth',rate.str(19),'start >',int(float(start)),'a,b',fmt(a),fmt(b))
    print(k,'weights',*[fmt(u,10) for u in prices])
    assert gain(plus[k])>3 and all(z>0 for z in contact(plus[k],clear))
    for w1,tests in [(w,'CzxMy'),(plus[k],'CzxMyAU')]:
        ww=speeds(w1)
        assert all(dot(vel[q],ww[q])<0 for q in tests)


def crossing(w):
    n=mul(-1,normal('BxN'))
    u=speeds(w)
    j=add(u['N'],O['j'])
    x=u['x']
    a,b=dot(n,j),dot(n,x)
    t=-a/(b-a)
    return a,b,t,j[0]+t*(x[0]-j[0])


def check_crossing():
    # Exact auxiliary-coordinate identities, including all free directions.
    for v,w in zip(axes(12),rawcols):
        r,s,t,C,X,U,y,N,z,p,q,d=map(Q,v)
        u=-s+t/2
        v0=U/(2*two)
        m=-N/(2*two)
        def aux(k):
            a,b,c=w[k]
            return a,b,c/(2*two)
        j,x=aux('N'),aux('x')
        assert j==(r+3*(s-t)/2,2*s-t,-m)
        assert x==(r+(s-t)/2+2*v0,2*s-t+4*(v0+2*m)/3,(v0-m)/3)
        axis=vec(1,Q(1,2),1)
        for k,n,row in [('N','BxN',axis),('x','BxN',axis),('x','BUx',vec(0,-1,1))]:
            vanishes(-dot(normal(n),physical(w[k]))-(2*one/3).sqrt()*value(dot(row,aux(k))))
        assert dot(axis,j)==r+5*s/2-2*t-m
        assert j[0]-dot(axis,j)==u+m and dot(axis,x)-x[0]==v0+m-u
        assert -x[1]+x[2]==2*u-v0-3*m
        assert dot(axis,x)-dot(axis,j)==u+t/2+3*v0+2*m
    contradiction=6*arb(5).sqrt()*(arb('.081')+one/7)
    assert contradiction<arb('3.86')
    a,b,t,r=crossing(ideal['E'])
    assert a<0<b and r>arb('3.81')
    inside(t,'.1051','.1052')
    print('crossing fraction',fmt(t),'horizontal reading',fmt(r),'escape cap',fmt(contradiction))


if __name__=='__main__':
    check_crossing()
