"""Independent cut, variable split, support, and word checks on the bar solves."""
from pathlib import Path
import sys
from collections import Counter
from itertools import product
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-764652208a8ef'))
from steps import *
from tree import correction

R,C,M=rates3
rho,sigma=[ideal[k][10] for k in 'LT']
A,B1=[arb_mat(2,2,list(mat[k])) for k in 'LT']
letters='ESPQLTlt'
lo,hi=inputs('4.8 5.35')
axis=mul(-1,normal('BxN'))


def refit():
    for k in 'LT':
        change=inputs(correction[k])
        slack=lo*change[10]-change[11]
        assert slack>arb('.169')
        for label,t in [(k,lo),(k.lower(),hi)]:
            u,v=basis[k]
            w=ideal[label]=add(u,mul(t,v))
            strict=plus[label]=list(add(w,change))
            lim[label]=t
            drop[label]=drop[k]
            for z in (w,strict):
                speed=speeds(z)
                assert 4<z[10]<5 and z[11]>0
                assert all(dot(vel[q],speed[q])<0 for q in 'CzxMyA')
                checks=late(z,k=='T')
                checks[2]-=kappa*t
                if z is strict:
                    assert dot(vel['U'],speed['U'])<0
                    assert all(x>arb('.008') for x in checks)
                    assert checks[8]>3 and checks[9]>arb('.09')
                    print('strict',k,fmt(t,3),'minimum',fmt(min(checks,key=float)),
                          'J W split margin',*[fmt(x) for x in (checks[8],checks[9],slack)])
                else:
                    for x in checks:
                        vanishes(x)
                    assert dot(axis,speed['N'])>8 and dot(axis,speed['x'])>14
                    if k=='L':
                        j,x=add(speed['N'],O['j']),speed['x']
                        assert -dot(axis,j)>2 and j[0]>0 and x[0]>0
                    else:
                        vanishes(dot(axis,add(speed['N'],O['j'])))
            r,s=(arb_mat(2,2,list(mat[k]))*col([one,t])).entries()
            vanishes(w[10]-r)
            vanishes(w[11]+t-s)
            assert lo<s/r<hi
            assert (s/r)*strict[10]-t-strict[11]>arb('.169')
        for y in inputs('.044 .049'):
            a,b,c,d=mat[k]
            assert 4<a+c*y<5
            inside((b+d*y)/(a+c*y),'.044','.049')
    for t in (lo,hi):
        r,s=((B1-A)*col([one,t])).entries()
        assert r>arb('.19') and s>2
        print('skip dominance',fmt(t,3),fmt(r),fmt(s))


def geometry_checks(path):
    cases=[(k.upper(),*z[1:]) for k in letters for z in support.cases(k,True,lim)]
    assert len(cases)==24
    signs={n:v[2] for n,v in support.tilts(path).items()}
    signs.update({'AVI '+q:-1 for q in ('BUx','BNy','BxN')})
    tilts=[]
    weak=0
    for f,g in product(support.faces,repeat=2):
        name=('AVI '+support.key(g) if f=='AVI' and g in ('BNy','BUx','BxN')
              else support.key(f)+' '+support.key(g))
        if name in signs:
            tilts.append((f,g,name,signs[name]))
        else:
            kind=support.special(f,g,False,True)
            weak+=int(bool(kind))
            support.regular(f,g,kind,cases)
    assert (len(support.faces)**2-weak-len(tilts),weak,len(tilts))==(213,29,47)
    for y in inputs('.83 .855'):
        bb=[]
        sums=list(map(sum,zip(*(support.tilted(*p,letters,y,True,bb) for p in tilts))))
        assert sums==[32,17] and bb and len(bb)%64==0
        assert all(x>arb('1.37') for x in bb)
        print('24 cases, 213 strict, 29 weak, 47 tilted, ties',sums,'lift',fmt(y,3),'mixed BB min',fmt(min(bb,key=float)))


def direct(word):
    out=arb_mat([[1,0],[0,1]])
    for ch in word:
        out=(A if ch=='0' else B1)*out
    return out


def cuts():
    total=0
    for n in range(2,15):
        for bits in product('01',repeat=n-1):
            word=''.join(bits)
            y=arb('.046')
            D=one
            i=len(word)
            while i:
                a,b,c,d=mat['LT'[int(word[i-1])]]
                f=a+c*y
                if D*f>n:
                    break
                assert D*f<n
                y=(b+d*y)/f
                D*=f
                i-=1
            assert i and D*5>n and D<=n
            v=word[i:]
            p,q=(direct(v)*col([one,5*one])).entries()
            vanishes((p+arb('.046')*q)/D-(1+5*y))
            assert D/2<p<2*D
            v0=direct(word[i-1:])
            assert v0[0,0]+arb('.046')*v0[1,0]>n
            early=word[:i]
            j,b=early.count('1'),early.count('01')
            e=R**(i-j)*C**(j-b)*M**b
            e2=one
            for k in early.replace('01','PQ').translate(str.maketrans('01','ES')):
                e2*=ideal[k][10]
            vanishes(e2/e-one)
            total+=1
    print('forward vs backward cuts, prefix products, n=2..14:',total)


def trace(a):
    return a[0,0]+a[1,1]


def dominant(a):
    t=trace(a)
    return (t+(t*t-4*a.det()).sqrt())/2


def spectrum():
    lam=dominant(B1*A)
    vanishes(lam-dominant(A*B1))
    beta=1-(R*M).log()/lam.log()
    naive=1-(R*M).log()/(rho*sigma).log()
    inside(lam,'19.34611081859','19.34611081860')
    inside(beta,'.54441710085','.54441710086')
    inside(naive,'.54433654408','.54433654410')
    gamma,gamma1=abs(A.det())/rho**2,abs(B1.det())/sigma**2
    assert max(abs(A.det()),abs(B1.det()))<6
    comm=(A*B1-B1*A).det()
    inside(gamma,'.29417989925','.29417989926')
    inside(gamma1,'.28806230182','.28806230184')
    inside(comm,'-.298939','-.298938')
    print('alternating eigenvalue, exponent, naive',*[fmt(z,17) for z in (lam,beta,naive)])
    print('gamma, gamma1, commutator det',*[fmt(z,17) for z in (gamma,gamma1,comm)])
    for d in range(1,13):
        m=d+1
        u='1'+'0'*m+'1'+'0'*m
        v='1'+'0'*(m-1)+'1'+'0'*(m+1)
        for reps in (1,2,5):
            for size in range(1,d+2):
                def counts(block):
                    z='0'*(d//2)+block*reps
                    return Counter(z[i:i+size] for i in range(len(z)-size+1))
                assert counts(u)==counts(v)
        x,y=direct(u),direct(v)
        vanishratio=(trace(y)-trace(x))/(A.det()**d*comm)-1
        vanishes(vanishratio)
        # Multiply the single-letter determinants to avoid subtracting
        # nearly equal products of large entries. Cross-check both matrices.
        def determinant(word):
            return A.det()**word.count('0')*B1.det()**word.count('1')
        vanishes(determinant(u)/determinant(v)-1)
        for z in (x,y):
            assert (z.det()-determinant(u)).contains(0)
            vanishes((z.det()-determinant(u))/trace(z)**2)
        gap=(dominant(y)/dominant(x)).log()
        assert (-1)**(d+1)*gap>0
        print('d',d,'signed log gap',fmt(gap,11),'absolute / gamma^d',fmt(abs(gap)/gamma**d,10))


if __name__=='__main__':
    refit()
    geometry_checks(sys.argv[1])
    cuts()
    spectrum()
