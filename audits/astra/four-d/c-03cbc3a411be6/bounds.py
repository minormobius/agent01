"""Velocity space from the bar system, certified ball extrema and loss dual."""
import sys
from pathlib import Path
from flint import arb_mat
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-d97bc8c5ad76a'))
from planes import *

one=arb(1)
h=arb(3).sqrt()/2
l=9*h
def physical(x):
    return tuple(value(z)*s for z,s in zip(x,(one,h,h)))
P={q:physical(x) for q,x in slide.items()}
O={q:physical(x) for q,x in W.items()}
assert (dot(O['A'],O['A'])-l*l).contains(0)


def field(r=0,s=0,t=0,C=0,U=0,y=0,N=0,z=0,p1=0,p2=0,*,X=0,Y=0,Zsplit=0):
    prescribed={('B',0):r,('B',1):s,('B',2):0,('Y',1):t,('Y',2):Y}
    v=[C,X,U,y,N,z,y+p1-p2,z-Zsplit,C,0,N]
    prescribed.update({(q,2):x for q,x in zip('CXUyNzAZIVj',v,strict=True)})
    D=rates(slide,slide_metric,prescribed)
    assert D['Y'][:2]==vec(Q(3,2)*(t-s)+r,t)
    assert sub(D['A'],D['y'])==mul(p1-p2,R)
    assert sub(D['j'],D['N'])==mul(p1-p2,W['j'])
    assert not dot(metric_row(sub(slide['x'],slide['j'])),sub(D['x'],D['j']))
    return D


def ray():
    return field(Q(249,10),Q(-453,100),Q(1,100),Q(-47095,1000),Q(3655,1000),
                 Q(-4326,1000),Q(-1,100),Q(-24222,1000),0,Q(11,10),X=1,Zsplit=Q(11,1000))


def cols(single):
    basis=[tuple(arb(int(i==j)) for i in range(3)) for j in range(3)]
    drop=field(X=Q(-3,5) if single else Q(-3,4),Y=Q(43,100) if single else 0,U=-1)
    fields=[drop,field(N=1),field(z=1)]
    assert all(f[k]==zero for k in 'BCy' for f in fields)
    if single:
        fields.append({q:mul(-1,w) for q,w in W.items()})
    mats={}
    for q,pos in P.items():
        rows=basis+[cross(axis,pos) for axis in basis]+[physical(f[q]) for f in fields]
        mats[q]=arb_mat([list(v) for v in rows]).transpose()
    return mats


def col(x):
    return arb_mat(len(x),1,list(x))


def diag(n):
    return arb_mat([[int(i==j) for j in range(n)] for i in range(n)])


def solve(single):
    # Low precision starting guesses, independent of the sample replay.
    guess=(' .171 .08959 .32747 .33751 -1.73175 -.62646 2.08092 -.15975 -.12225 .13627'
           ' 1.87864 10.35274 .47699 13.96015 .45940 1.67348 24.40934 .89747 1.77227' if single else
           ' .47371 .25647 .84251 .43132 -1.03031 -.36164 2.27275 .44194 -.05052'
           ' .02464 12.10397 19.40712 5.22190 2.92266 3.22108')
    g=[arb(0)]*6+[12*arb(10).sqrt(),-one,arb(0)]+([479*one/2] if single else [])
    d=len(g)
    active='yUzxMNAVj' if single else 'CyUzxM'
    n=d+len(active)
    mats=cols(single)
    grams=[mats[k].transpose()*mats[k] for k in active]

    def eqs(x):
        w=col(x[:d])
        H=arb_mat(d,d)
        J=arb_mat(n,n)
        F=[]
        for i,(G,mu) in enumerate(zip(grams,x[d:],strict=True)):
            u=G*w
            H+=G*(2*mu)
            F.append(dot(u.entries(),x[:d])-1)
            for j,a in enumerate(u.entries()):
                J[j,d+i]=2*a
                J[d+i,j]=2*a
        for i,j in product(range(d),repeat=2):
            J[i,j]=H[i,j]
        return col((H*w-col(g)).entries()+F),J

    x=list(map(arb,guess.split()))
    for _ in range(5):
        F,J=eqs(x)
        x=[a.mid() for a in (col(x)-J.solve(F)).entries()]
    F,J=eqs(x)
    # Krawczyk test with a point preconditioner in the infinity norm.
    C=arb_mat(n,n,[z.mid() for z in J.inv().entries()])
    r=one/10**33
    X=[a+arb(0,r) for a in x]
    E=diag(n)-C*eqs(X)[1]
    err=[abs(u)/r+sum(abs(E[i,j]) for j in range(n)) for i,u in enumerate((C*F).entries())]
    assert all(v<one/10**15 for v in err)
    v={k:(D*col(X[:d])).entries() for k,D in mats.items()}
    mu=dict(zip(active,X[d:],strict=True))
    M=dot(g,X[:d])
    assert (M-2*sum(mu.values())).contains(0) and all(u>0 for u in mu.values())
    assert all((dot(v[k],v[k])-1).contains(0) for k in active)
    assert X[6]>2
    print('H' if single else 'L',M.str(22),'positive multipliers',len(mu),'contraction < 1e-15')
    if single:
        p=X[9]
        assert arb('111.7609825508050')<M<arb('111.7609825508052')
        assert -1<X[7]<0 and arb('.1362')<p<arb('.137') and 15<X[6]/p<16
        assert all(dot(v[k],v[k])<arb('.995') for k in 'CBXYZW')
        assert mu['y']>arb('1.878') and mu['A']>arb('24.4')
        assert M-(l*p)**2/(2*(1/mu['y']+1/mu['A']))<arb('110.78')
    else:
        assert arb('85.8027261959907')<M<arb('85.8027261959908') and X[7]>arb('.4')
        assert all(dot(v[k],v[k])<arb('.9') for k in 'BNXYW')
        m=2*mu['M']*dot(v['M'],O['M'])
        a=2*mu['y']*dot(v['y'],O['A'])
        assert arb('67.54')<m<arb('67.55') and arb('-12.54')<a<arb('-12.52')
        assert dot(v['z'],O['Z'])>0 and mu['y']>arb('12.1')
        b=479*one/2+m+a
        assert arb('294.51224432248')<b<arb('294.51224432249')
        assert 2*b/l<arb('75.6') and (arb.pi()*arb('307.05')/l)**2/arb('12.1')<1266
        print('m, a, opening derivative',*[w.str(17) for w in (m,a,b)])
    return mu,v


def normal(f):
    a,b,c=map(P.get,f)
    return mul(1/h,cross(sub(b,a),sub(c,a)))


def dual(mu,v):
    rows=[]
    loss=[]
    for i in range(10):
        x=[int(i==j) for j in range(10)]
        r,s,t,C,U,y,N,z,p,q=x
        D={k:physical(w) for k,w in field(*x).items()}
        rows.append([dot(normal('AMj'),D['M']),-h*(y+p),-h*N,dot(normal('AzM'),D['z']),
                     h*U,-dot(normal('CWY'),D['C']),-dot(normal('CWY'),D['Y']),
                     arb('.081')*r-s-arb('3.86')*p])
        loss.append(-sum(2*mu[k]*dot(v[k],D[k]) for k in 'CzxM'))
    weights=arb_mat(rows[:8]).solve(col(loss[:8])).entries()
    assert all(z>0 for z in weights)
    a,b=[loss[i]-dot(rows[i],weights) for i in (8,9)]
    assert a>137 and b>arb('14.9')
    assert 6/(arb('85.8')*h)<arb('.081') and (2-20/(arb('85.8')*h))*arb(5).sqrt()>arb('3.86')
    ratio=(arb('294.52')+137)/(arb('294.52')-arb('14.9'))
    assert ratio>arb('1.54')
    print('dual weights',*[w.str(10,radius=False) for w in weights])
    print('opening gains and rounded growth bound',*[w.str(18) for w in (a,b,ratio)])
    D=ray()
    assert all(dot(v[k],physical(D[k]))<0 for k in 'CyAIUzZxM')
    assert all(dot(v[k],v[k])<arb('.9') for k in 'BVNjXYW')
    C,U,y,N=[value(D[k][2]) for k in 'CUyN']
    gain=12*arb(10).sqrt()*(y-U)-(N-y+C)+479*one/2*(y-value(D['A'][2]))-arb(5).sqrt()/25
    assert arb('3.28')<gain<arb('3.29')
    print('growing opening gain',gain.str(20))


if __name__=='__main__':
    L=solve(False)
    solve(True)
    dual(*L)
