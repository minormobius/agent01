"""Physical intersections, integer separation and independent directed plane tests."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-03cbc3a411be6'))
from examples import *

old.grid=10**96

def dec(s):
    return tuple(map(arb,s.split()))


# Printed sample inputs. No motion, sign or separation routines from the owner.
rounded={
 'E':dec('21.07557120032618 -3.92959197221746 0 -39.80279859424094 1 3.06325651104654 -3.61396802630791 0 -20.42692841694639 1 1.90686440613326 0'),
 'S':dec('23.10617149349846 -3.875905451399889 0 -43.837432972900146 1 3.458096046342774 -4.082874542919015 0 -22.60647181211883 1 2.028831547118709 0')}
end={
 'E':dec('21.36059 -3.96915 .01 -40.36785 1 3.11682 -3.69055 -.01 -20.74374 1 1.93973 .00008'),
 'S':dec('23.36842 -3.91605 .01 -44.35724 1 3.50724 -4.15420 -.01 -22.89885 1 2.06033 .0001')}
falls={'E':('46.79152420971668',45,38),'S':('51.42170022916002',50,42)}


def disk(w,S,bv,yv,lift,eta,eps,lam,rot,short):
    r,s,t,c,X,U,y,n,z,left,right,Z=w
    assert (right-left-lam).contains(0)
    d,b,f=rot[6:9]
    if short:
        Z=eps*lam/10000
    B=add(ref['B'],(r,s*h,bv*h))
    Y=(B[0]-length(1-h*h*((1+t-s)**2+(yv-bv)**2)),h*t,h*yv)
    x={'B':B,'Y':Y}
    v=dict(C=c,X=X+lift*eta-d,U=U-d,y=y,N=S+b+n,z=z+f,A=y-lam,Z=z+f-Z,
           I=c-eps*lam**2/10000,V=bv-eps*eta*lam/100)
    build(x,v,'CBY XBY UBX yBC NBy xBUN zCy ACz ZCA IAZ VAI jAVx MAzj WCZY')
    assert all((distance(x,e)-1).contains(0) for e in edges+['jx'])
    return turn(x,rot)


def pierces(x,y):
    base=y['N']
    b,c=sub(y['B'],base),sub(y['x'],base)
    n=cross(b,c)
    offsets=[sub(x[k],base) for k in 'jx']
    a,d=[dot(n,u) for u in offsets]
    if a*d>0:
        return None
    assert a*d<0
    t=a/(a-d)
    u=add(mul(1-t,offsets[0]),mul(t,offsets[1]))
    wb=dot(cross(u,c),n)/norm2(n)
    wx=dot(cross(b,u),n)/norm2(n)
    assert 0<t<1 and wb>0 and wx>0 and wb+wx<1
    return t,wb


def sample(word,pin):
    n=len(word)+1
    short=n==4
    full=all(k in 'ST' for k in word)
    eta=one/10**(17 if short else 20)
    base=2*one if full else 3*one/2
    eps=[one/100 if short else max(one/n,base**(i+1-n))/25 for i in range(n)]
    lift=arb('.8544339987731782')*(1-eps[0])+arb('.83')*eps[0]
    steps=[add(mul(1-e,rounded[k]),mul(e,end[k])) for k,e in zip(word,eps)]
    lambdas=[eta/10**7]
    for step in reversed(steps):
        lambdas.insert(0,lambdas[0]/step[10])
    first=lambdas[0]
    S=eta*arb('85.80272621') if short else eta*arb('85.802726195994')+first
    w0=end['S' if full else 'E']
    data=(*mul(first/(w0[10]-1),w0[:11]),eps[0]*first/10000)
    bv,yv=0*one,lift*eta
    rot=mul(eta,seed(Path(pin)/'unit334.py',False))
    family=[]
    for i,(lam,e) in enumerate(zip(lambdas,eps,strict=True)):
        family.append(disk(data,S,bv,yv,lift,eta,e,lam,rot,short))
        if i<n-1:
            drop,final,dy=falls[word[i]]
            bv-=eta*lam*((1-e)*arb(drop)+e*final)
            yv-=eta*lam*dy
            data=add(data,mul(lam,steps[i]))
    print('steps',word,'sin(q)/eta',(S/eta).str(18,radius=False))
    assert all(centroid(family[i])>centroid(family[i+1]) for i in range(n-1))
    target=template(S)
    margins=[1-norm2(sub(x[k],target[k]))/eta**2 for x in family for k in names]
    assert all(m>0 for m in margins)
    simplices=outer if full else faces
    grid=[]
    for x in family:
        z={k:tuple(map(old.rounded,p)) for k,p in x.items()}
        old.within(x,z)
        if full:
            for f in faces:
                common=set(f)&set('jx')
                if common:
                    a,=common
                    old.hemisphere([sub(z[k],z[a]) for k in f if k!=a]+[sub(z[a],z[k]) for k in 'jx' if k!=a])
                else:
                    old.away([z[k] for k in f],[z['j'],z['x'],z['x']],0)
        grid.append([[z[k] for k in f] for f in simplices])
    req=old.grid//10**(46 if short else 57)
    gap=min(old.away(p,q,req) for a,b in combinations(grid,2) for p,q in product(a,b))
    assert gap>req
    print('internal',n*(153 if full else 136),'cross',n*(n-1)//2*len(simplices)**2,
          'gap >=',gap,'* 1e-96, min squared ball slack ~',min(margins).str(9,radius=False))
    hits=[]
    for i,j in product(range(n),repeat=2):
        if i==j:
            continue
        hit=pierces(family[i],family[j])
        if hit:
            t,wb=hit
            assert j==i+1 and word[i] in 'ELP'
            if short:
                assert arb('.10502')<t<arb('.10504')
            elif 'E' in word and 'P' not in word:
                assert arb('.10')<t<arb('.13')
            hits.append((i+1,t.str(10,radius=False),wb.str(8,radius=False)))
    assert [z[0] for z in hits]==[i+1 for i,k in enumerate(word) if k in 'ELP']
    print('piercings (step, fraction, B weight)',hits,'whole plane misses',n*(n-1)-len(hits))


if __name__=='__main__':
    sample('EEE',sys.argv[1])
    sample('SSS',sys.argv[2])
