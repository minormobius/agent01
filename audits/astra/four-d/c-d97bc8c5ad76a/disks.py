"""Outward rounded constructions and full closed-simplex checks."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-e6440a80a88db'))
import samples as old
import patch
from samples import arb,ctx,length,locate,norm2,add,sub,mul,dot,cross,faces,edges,names,combinations,product

assert __debug__
ctx.prec=640
patch.root=arb(2).sqrt()+arb(5).sqrt()
patch.value.cache_clear()
one=arb(1)
h=arb(3).sqrt()/2
ref={v:tuple(patch.value(c)*s for c,s in zip(w,(one,h,h))) for v,w in patch.slide.items()}
old.grid=10**62
outer=faces+['Bxj']
internal=faces+['xj']


def norm(w):
    return length(norm2(w))


def distance(x,ab):
    return norm(sub(x[ab[0]],x[ab[1]]))


def template(s):  # s is sin(pi-theta)
    c=length(1-s*s)
    x=ref.copy()
    x['j']=x['N']=(arb(0),-h*(1+c),h*s)
    x['x']=(arb(0),-h*(1+(c+2*arb(2).sqrt()*s)/3),h*(s-2*arb(2).sqrt()*c)/3)
    x['M']=locate(x['A'],x['z'],x['j'],ref['M'],one)
    assert all((distance(x,e)-1).contains(0) for e in edges+['jx'])
    return x


def build(x,v,steps,radius=one):
    for u,p,q,*r in (tuple(step) for step in steps.split()):
        c=x[r[0]] if r else ref[u][2]+h*v[u]
        x[u]=locate(x[p],x[q],c,ref[u],radius if u=='j' else one)


def base(t,lam,s,fast=False):
    # s measured from pi downwards, before the lambda perturbation.
    bu,yu,cv,yv,nv,zv=(0,40,-800,-640,-10,-800) if fast else (-700,8,-7170,-7160,-260,-7820)
    u=lam/4000
    b=add(ref['B'],(lam,h*bu*u,-h*t*lam))
    y=h*yu*u
    x={'B':b,'Y':(b[0]-length(one-(y-b[1])**2),y,b[2])}
    v=dict(C=cv*u,X=-3*t+lam/10,U=-2*t+lam/100,y=yv*u,N=s+nv*u,z=zv*u,B=-t*lam)
    build(x,v,'CBY XBY UBX yBC NBy xBUN zCy')
    return x,v


def root(f,lo,hi):
    # Signs on both ends and continuity on the final bracket are essential.
    flo,fhi=f(lo),f(hi)
    assert flo*fhi<0,(lo,hi,flo,fhi)
    while hi-lo>one/10**95:
        m=((lo+hi)/2).mid()
        y=f(m)
        assert not y.contains(0)
        if flo*y>0:
            lo=m
        else:
            hi=m
    assert f(lo)*f(hi)<0
    bracket=lo.union(hi)
    assert f(bracket).contains(0)
    return bracket


def centroid(x):
    r,u,v=[x[name] for name in 'ByC']
    e,d=sub(u,r),sub(v,r)
    w=sub((arb(0),-2*h/3,arb(0)),r)
    det=cross(e,d)[2]
    assert not det.contains(0)
    a,b=cross(w,d)[2]/det,cross(e,w)[2]/det
    assert a>0 and b>0 and a+b<1
    return r[2]+a*e[2]+b*d[2]


def certify(family,power,bounds=None,ordered=True):
    rounded=[]
    for i,x in enumerate(family):
        assert set(x)==set(names)
        assert all((distance(x,e)-1).contains(0) and abs(distance(x,e)-1)<one/10**65 for e in edges)
        if ordered and i:
            assert centroid(family[i-1])>centroid(x)
        z={v:tuple(map(old.rounded,p)) for v,p in x.items()}
        old.within(x,z)
        for f in faces:
            common=set(f)&set('xj')
            if common:
                a,=common
                old.hemisphere([sub(z[v],z[a]) for v in f if v!=a]+[sub(z[a],z[v]) for v in 'xj' if v!=a])
            else:
                old.away([z[v] for v in f],[z['x'],z['j'],z['j']],0)
        rounded.append([[z[v] for v in f] for f in outer])
    n=len(family)
    if n==1:
        print('one disk, 153 internal checks')
        return
    lengths=[norm2(sub(x[v],y[v])) for x,y in combinations(family,2) for v in names]
    if bounds:
        lo,hi=map(arb,bounds)
        assert any(a>lo*lo for a in lengths) and all(a<hi*hi for a in lengths)
    best=max(lengths,key=lambda y:float(y.mid())).sqrt()
    lo=arb(best.str(13,radius=False))
    assert all(y<(lo*(1+one/10**11))**2 for y in lengths) and best>lo*(1-one/10**11)
    limit=old.grid//10**power
    margin=min(old.away(p,q,limit) for x,y in combinations(rounded,2) for p,q in product(x,y))
    assert margin>limit
    print('internal',153*n,'cross',324*n*(n-1)//2,'D ~',best.str(12,radius=False),
          'gap >=',str(margin*10000//limit),'x 10^(-%d)'%(power+4))


def example(case,index):
    t=one/10**(3+case)
    lam=(index+1)*t/1000
    P=[arb(0),one/100,one/1000][case]
    c=length(1-P*P)
    x,v=base(t,lam,-P,case!=0)
    if case<2:
        target=one/2000000 if case==0 else one/(10**10 if index else 50000000)
        def residual(a):
            v.update(A=v['y']+a,Z=v['z']+a,I=v['C']+(t+P/20)*a,V=v['B']+(t+6*P)*a)
            build(x,v,'ACz ZCA IAZ VAI jAVx')
            return distance(x,'jN')-target
        a=root(residual,target/16,target/10)
        assert (distance(x,'jx')-1).contains(0)
        lo,hi,scale=(2906,2907,13) if case==0 else ((3488,3489,17) if index else (6977,6978,15))
        assert lo<distance(x,'IC')*10**scale<hi
    else:
        F=length(3+(3+12*arb(5).sqrt()/(2*arb(5).sqrt()*c-P))**2)
        assert arb('9.16647210')<F<arb('9.16647211')
        a=one*(-1)**index/10**11
        target=F+(index//4)*one/1000
        def turn(x,s):
            return x[0],c*x[1]+s*x[2],c*x[2]-s*x[1]
        def residual(b):
            v.update(A=v['y']+(2+b)*a,Z=v['z']+(2+b)*a,I=v['C']+a,V=v['B']+t*a)
            build(x,v,'ACz ZCA IAZ VAI')
            A,V,N=[turn(x[q],P) for q in 'AVN']
            j=locate(A,V,N[2]+h*c*t*a,turn(ref['j'],P),one)
            x['j']=turn(j,-P)
            error=distance(x,'jx')-1
            assert 223<100*error/a<224
            return distance(x,'jN')-target*abs(error)
        root(residual,-t/(20*P),t/(20*P))
    build(x,v,'MAzj WCZY')
    assert all(distance(x,e)<one/100 for e in ['AU','VB','IX'])
    assert all(distance(x,e)>1 for e in ['YU','ZB'])
    return x


if __name__=='__main__':
    for case,(name,gap,bounds) in enumerate([
            ('split',10,('0.0000205009','0.0000205010')),
            ('bearing',12,('8.24609e-7','8.24610e-7')),
            ('price',14,('8.25578e-8','8.25579e-8'))]):
        print(name)
        certify([example(case,i) for i in range(8)],gap,bounds)
