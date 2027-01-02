"""Derive the two transfer matrices before taking eigenvalues or choosing a word."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-5b552d025d6bc'))
import support
from model import *

plus['E'][11]=arb('.00008')
plus['S'][11]=arb('.0001')
plus.update(P=plus['E'],Q=plus['S'][:11]+[arb('.00007')],
 L=inputs('21.87396 -3.955015 .01 -69.45617 1 3.21681 -20.26699 -.01 -49.84060 1 4.52964 17.34455'),
 T=inputs('23.36842 -3.91605 .01 -73.06623592 1 3.50724 -20.88356928 -.01 -51.96788896 1 4.66097844 18.60869737'))
drop.update(L=(46,38),T=(50,42),P=(45,34),Q=(50,42))

f,g=normal('CzA'),normal('AzM')
o=O['A']
kappa=-dot(g,o)
for z in add(f,mul(1/(9*h),o)):
    vanishes(z)
assert dot(f,g)>arb('.86')
assert dot(g,sub(P['C'],P['z']))<arb('-.44') and dot(f,sub(P['M'],P['z']))<arb('-.44')
assert dot(normal('CZW'),normal('CWY'))>arb('.77') and dot(vel['z'],o)>2


def late(v,skip):
    w=speeds(v)
    return contact(v,skip,True)+[-dot(normal('CWY'),w['W']),loss(w)['U'],gain(v),-dot(Wstar,w['W'])]


def unit(n,j):
    return col([int(m==j) for m in range(n)])


def derivation(k):
    skip=k=='T'
    A=op(lambda v:late(v,skip))
    assert all(x.contains(0) for x in column(A,4).entries())
    M=submat(A,range(10),slots+[10,11])
    # Independent inputs p and current Z opening b. Third row has
    # RHS kappa*b. Output is (next p, b+increment).
    inv=M.inv()
    u=put((inv*(-column(A,9))).entries(),{4:one,9:one})
    v=put((inv*unit(10,2)*kappa).entries(),{4:one*0,9:one*0})
    a,b,c,d=u[10],v[10],u[11],v[11]+1
    assert a*d-b*c<0 and a+d>0 and b>0 and c>0
    rho=(a+d+((a-d)**2+4*b*c).sqrt())/2
    ratio=(rho-a)/b
    step=ideal[k]=add(u,mul(ratio,v))
    vanishes(step[10]-rho)
    vanishes(step[11]-(rho-1)*ratio)
    beta=1-ideal['S' if skip else 'E'][10].log()/rho.log()
    if skip:
        inside(rho,'4.51406379928931','4.51406379928933')
        inside(beta,'.53061235281','.53061235283')
        inside(ratio,'5.1630285','5.1630286')
        for i in range(3):
            vanishes(step[i]-ideal['S'][i])
    else:
        inside(rho,'4.28349753540','4.28349753541')
        inside(beta,'.55631454849','.55631454851')
        inside(ratio,'4.9741317469','4.9741317470')
        inside(step[11],'16.33254933','16.33254934')
    # In the original ten-row formulation, test the endpoint signs
    # and regularity throughout the bracket, then get the dual.
    def trial(x):
        t=arb_mat(M)
        t[2,9]-=kappa/(x-1)
        return t
    lo,hi=inputs('4.51406379928931 4.51406379928933' if skip else '4.28349753540 4.28349753541')
    assert not trial(lo.union(hi)).det().contains(0)
    for x,side in [(lo,1),(hi,-1)]:
        assert side*(trial(x).solve(-column(A,9))[8,0]-x)>0
    prices=trial(rho).transpose().solve(unit(10,8)).entries()
    assert all(x>0 for x in prices)
    xi=prices[2]*kappa/(rho-1)
    vanishes(a+xi*c-rho)
    vanishes(b+xi*d-rho*xi)
    # The second eigenvalue is the transverse multiplier for b-Bp.
    transverse=d-b*ratio
    if not skip:
        inside(transverse,'-1.27','-1.25')
        assert abs(transverse)/rho<arb('.30')
    print(k,'matrix',*[fmt(z,13) for z in (a,b,c,d)])
    print('growth, beta, split ratio, transverse',*[fmt(z,17) for z in (rho,beta,ratio,transverse)])
    print('dual',*[fmt(z,8) for z in prices])
    for z in inputs('4.8 5.35'):
        assert a+b*z>4
        inside((c+d*z)/(a+b*z),*(('5.10','5.28') if skip else ('4.86','5.03')))
    for y in inputs('.044 .049'):
        assert a+c*y>4
        inside((b+d*y)/(a+c*y),*(('.044','.0455') if skip else ('.047','.049')))
        weights=(inv.transpose()*(unit(10,8)+unit(10,9)*y)).entries()
        assert all(z>0 for z in weights)
        for z,bracket in zip(weights[7:],[('.0027','.0028'),('.0023','.0025'),('.55','1.21')]):
            inside(z,*bracket)
    return ratio,(a,b,c,d),(u,v)


lim,mat,basis={},{},{}
for k in 'LT':
    lim[k],mat[k],basis[k]=derivation(k)
assert lim['L']<lim['T']


def paired():
    # Sensitivity to F -> F + a*s from the derivative of the inverse.
    zz=[]
    slopes=[]
    direction=[]
    for k in 'ES':
        A=early_ops[k]
        m=submat(A,range(9),slots+[10])
        inv=m.inv()
        z=(inv.transpose()*unit(9,8)).entries()
        assert all(a>0 for a in z)
        d=put(column(inv,8).entries(),{4:one*0,9:one*0,11:one*0})
        direction.append(d)
        zz.append(z[6:])
        slopes.append([-z[5]*w[1] for w in (ideal[k],d)])
    R,C=[ideal[k][10] for k in 'ES']
    x,y=[z[2] for z in zz]
    # Solve the cancellation directly for M. M*x and z_A(M) must agree.
    slope=(y-x)/(C-R)
    M=(slope*R-x)/(slope-x)
    theta=(M-R)/(C-R)
    inside(M,'2.02222866653','2.02222866654')
    inside(theta,'.94586344706','.94586344707')
    assert C*x<y and y-x-(C-R)*x>0 and R-B*max(zz[0])>arb('.7')
    (dr,dx),(dc,dy)=slopes
    ds=(dy-dx-slope*(dc-dr))/(C-R)
    dm=(ds*(R-M)+slope*dr+(M-1)*dx)/(slope-x)
    assert min(dr,dc,dm)>arb('.0027')
    zz.append(add(mul(1-theta,zz[0]),mul(theta,zz[1])))
    for pair in ['00','02','10','11','20','21']:
        i,j=map(int,pair)
        diff=sub(mul([R,C,M][j],zz[i]),zz[j])
        if pair=='02':
            vanishes(diff[-1])
            diff=diff[:-1]
        assert all(z>0 for z in diff)
    # Simultaneously enforce g(Q)=0 and exact consumption of the A loss.
    g0=lambda t:contact(t,False)[3]
    assert g0(direction[1])>0
    alpha=g0(ideal['S'])/g0(direction[1])
    delta=alpha*R/(1-alpha*x)
    inside(alpha,29,30)
    inside(delta,62,63)
    p=ideal['P']=add(ideal['E'],mul(delta,direction[0]))
    q=ideal['Q']=sub(ideal['S'],mul(alpha,direction[1]))
    vanishes(g0(q))
    vanishes(p[10]*q[10]-R*M)
    vanishes(delta-alpha*p[10])
    vanishes(loss(speeds(p))['A']-delta)
    vanishes(loss(speeds(q))['A']+alpha)
    assert p[10]>plus['P'][10]
    assert dot(vel['y'],speeds(p)['y'])<0 and dot(vel['y'],speeds(add(p,mul(p[10],q)))['y'])<0
    rho,sigma=ideal['L'][10],ideal['T'][10]
    assert sigma/rho<M/R
    D0=((sigma/rho).log()*R.log()/rho.log()).exp()
    print('theta, M, alpha, delta',*[fmt(t) for t in (theta,M,alpha,delta)])
    print('derivatives',*[fmt(t) for t in (dr,dc,dm)])
    print('transition factors',*[fmt(t) for t in (1/D0,R/M,R*M/C**2)])
    return R,C,M


rates3=paired()


def tests():
    a,b,c,d=inputs('.0455 .047 5.03 5.10')
    ratio=(1+b*d)*(1+a*c)/((1+a*d)*(1+b*c))
    assert ratio>arb('1.00006') and Q(121,100)==Q(22,10)*Q(55,100)
    assert 4*arb('.044')/arb('.049')>arb('2.2')
    print('switch pair lower comparison',fmt(ratio))
    assert 10<dot(normal('BxN'),O['j'])<11
    for k in 'ESLTPQ':
        v,w=ideal[k],plus[k]
        assert arb('1.79')<v[10]<5 and arb('1.79')<w[10]<5
        assert gain(w)>3
        vanishes(gain(v))
        a,b=speeds(v),speeds(w)
        assert all(dot(vel[q],a[q])<0 for q in 'CzxM')
        assert all(dot(vel[q],b[q])<0 for q in 'CzxMyAU')
        vanishes(dot(vel['U'],a['U']))
        if k in 'LT':
            assert dot(vel['A'],a['A'])<0
            vanishes(dot(Wstar,a['W']))
            checks=late(w,k=='T')
            checks[2]-=kappa*lim[k]
            assert all(z>0 for z in checks) and checks[9]>arb('.09')
            assert w[11]<lim[k]*(w[10]-1)
        else:
            assert w[11]*10000<min(v[10],w[10])-1
        if k!='Q':
            assert dot(vel['y'],a['y'])<0
        assert -dot(normal('BxN'),a['N'])>5 and -dot(normal('BxN'),a['x'])>10
        if k in 'ELP':
            j,x,t,r=crossing(v)
            assert j<0<x and r>0
            if k!='P':
                assert -j>arb('1.7') and x>14 and (x-j)*r>63
                assert -dot(normal('BxN'),a['N'])>8
            print(k,'hit',fmt(t), 'D,E,F',*[fmt(t) for t in (-j,x,(x-j)*r)])
        else:
            vanishes(contact(v,True)[3])
            assert contact(w,True)[3]>0


if __name__=='__main__':
    tests()
    for types,path in zip(['ST','EL','ESLTPQ'],sys.argv[1:],strict=True):
        support.run(types,path,lim)
