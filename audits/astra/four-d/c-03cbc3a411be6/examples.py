"""Reconstruct the six examples, including the test that must intersect."""
import sys,ast
from pathlib import Path
from flint import arb_mat
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-d97bc8c5ad76a'))
from disks import *


def seed(file,single):
    var='SINGLE_SEED' if single else 'SEED'
    src,=[a for a in ast.parse(Path(file).read_text()).body if isinstance(a,ast.Assign)
          and getattr(a.targets[0],'id',None)==var]
    return list(map(arb,ast.literal_eval(src.value).split()))


def ball(family,s,eta,cap):
    target=template(s)
    d2=[norm2(sub(x[v],target[v]))/(eta*eta) for x in family for v in names]
    assert all(w<arb(cap)**2 for w in d2)
    print('sin(q)/eta ~', (s/eta).str(13,radius=False),'max move/eta ~',
          max(d2,key=lambda t:float(t.mid())).sqrt().str(13,radius=False))


def turn(x,motion):
    # Cayley transform, acting on the physical coordinates.
    i,j,k=motion[3:6]
    P=arb_mat([[2,-k,j],[k,2,-i],[-j,i,2]])
    R=P.transpose().inv()*P
    assert (R.det()-1).contains(0)
    return {v:add(motion[:3],(R*arb_mat(3,1,list(p))).entries()) for v,p in x.items()}


def angle(x,s,a):
    d=sub(x['j'],x['N'])
    assert a*(x['A'][2]-x['y'][2])>0
    return (d[2]+s/length(1-s*s)*d[1])/(h*a)


def below(unit):
    t,eta=arb('1e-5'),arb('1.4e-5')
    cot=(length(1/(eta*eta)-3)-3)/(12*arb(5).sqrt())
    s=2*cot/(1+cot*cot) if unit else one/100
    g=s/length(3*s*s+(3*s+12*arb(5).sqrt()*(1+length(1-s*s)))**2)
    if unit:
        assert (g-eta).contains(0) and arb('53.66787')<s/eta<arb('53.66788')
    else:
        assert arb('.00018623953')<g<arb('.00018623954')
    family=[]
    S=arb('2.4e-10')
    for i in range(8):
        sn=s+t/100
        x,v=base(t,(i+1)*one/10**9,sn)
        side=(-1)**i
        radius=one if unit else 1+side*S*(g-(i>=4)*eta)
        def residual(mag):
            a=side*mag
            v.update(A=v['y']+a,Z=v['z']+a,I=v['C']+t*a/50,V=v['B']+t*a)
            build(x,v,'ACz ZCA IAZ VAI jAVx',radius)
            return distance(x,'jN')-S
        a=side*root(residual,S/16,S/10)
        assert t/10<angle(x,sn,a)<27*t
        assert (distance(x,'jx')-radius).contains(0)
        build(x,v,'MAzj WCZY')
        family.append({q:add(p,(2*t/5,h*t/4,3*h*t/2)) for q,p in x.items()})
    ball(family,s,eta,'.993')
    certify(family,15,('2.04306e-8','2.04308e-8'))


def stack(n,eta,ratio,last=None):
    s=arb(ratio)*eta
    single=n==1
    rho=eta if last else eta*99999/100000
    motion=[u*rho for u in seed(sys.argv[2 if last else 1],single)]
    d,b,f=motion[6:9]
    t=d/4
    def disk(index,div=60):
        if last:
            lam=eta*arb(last)/arb('2.1')**(n-1-index)
            r,u,w,c,X,U,y,N,z,drop=map(arb,'24.9 -4.53 .01 -47.095 1 3.655 -4.326 -.01 -24.222 18.675'.split())
            a=-11*lam/10
        else:
            step=one/10**15
            lam=0*one if single else step*(index+1)
            r,u,w,c,X,U,y,N,z,drop=map(arb,'1 -.175 .002 -1.7925 .1 .01 -1.79 -.065 -1.955 1'.split())
            a=-motion[9] if single else (-1)**index*step/div
        v=dict(B=-t*drop*lam,C=c*lam,X=X*lam-(3*d/5 if single else 3*t),U=U*lam-d,
               y=y*lam,N=s+b+N*lam,z=f+z*lam)
        v.update(A=v['y']+a,Z=v['z']+(a/100 if last else a),V=v['B']+t*a,
                 I=v['C']+a*(lam/100 if last else eta/100000))
        B=add(ref['B'],(r*lam,h*u*lam,h*v['B']))
        x={'B':B}
        if single:
            x['C']=ref['C']
            build(x,{'Y':43*d/100},'YBC')
        else:
            x['Y']=(B[0]-length(1-(h*w*lam-B[1])**2),h*w*lam,B[2])
            build(x,v,'CBY')
        build(x,v,'XBY UBX yBC NBy xBUN zCy ACz ZCA IAZ VAI jAVx MAzj WCZY')
        assert (distance(x,'jx')-1).contains(0) and angle(x,s+b,a)>0
        return turn(x,motion)
    family=[disk(i) for i in range(n)]
    ball(family,s,eta,'1' if last else '.999995')
    certify(family,(28 if n==2 else 38) if last else 26)
    if not (single or last):
        x,y=[disk(i,40) for i in (1,2)]
        ball([x,y],s,eta,'1')
        # Intersect VA with the plane, then test the three oriented subareas.
        A,B,C=[y[k] for k in 'VjA']
        normal=cross(sub(B,A),sub(C,A))
        t=dot(normal,sub(A,x['V']))/dot(normal,sub(x['A'],x['V']))
        assert 0<t<1
        p=add(x['V'],mul(t,sub(x['A'],x['V'])))
        bary=[dot(normal,cross(sub(a,p),sub(b,p)))/norm2(normal) for a,b in [(A,B),(B,C),(C,A)]]
        assert all(u>0 for u in bary) and (sum(bary)-1).contains(0)
        print('step/40 intersection VA with VjA, t and weights on A,V,j',
              [u.str(10,radius=False) for u in [t,*bary]])


if __name__=='__main__':
    for unit in (True,False):
        below(unit)
    stack(1,arb('1e-8'),'111.75')
    stack(8,arb('1e-8'),'85.80')
    stack(2,arb('1e-10'),'85.80275','.000018')
    stack(8,arb('1e-14'),'85.80272625','.00001')
