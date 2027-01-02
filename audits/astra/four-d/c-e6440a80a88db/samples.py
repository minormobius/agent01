"""Construct all alternatives with Arb. Certify triangle gaps on a coarse grid."""
from pathlib import Path
from math import isqrt
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-421c45f11f160'))
from patch import (arb, ctx, value, slide, retract, names, edges, faces, product,
                   combinations, sub, add, mul, dot, cross)

assert __debug__
ctx.prec=352
one=arb(1)
H=arb(3).sqrt()/2
T=arb(3)/1000
tau=T/100
ref={v:tuple(value(c)*scale for c,scale in zip(w,(one,H,H))) for v,w in slide.items()}
norm2=lambda w:dot(w,w)


def length(x):
    assert x>0
    return x.sqrt()


def locate(a,b,c,target,radius):
    # Two circles at a fixed physical height, or trilateration in an
    # orthonormal frame constructed by Gram-Schmidt. Both signs checked.
    if isinstance(c,tuple):
        ab,ac=sub(b,a),sub(c,a)
        D=length(norm2(ab))
        u=mul(one/D,ab)
        z=dot(u,ac)
        residual=sub(ac,mul(z,u))
        h=length(norm2(residual))
        v=mul(one/h,residual)
        normal=cross(u,v)
        i=D/2
        j=(one+norm2(ac)-radius*radius-2*z*i)/(2*h)
        center=add(a,add(mul(i,u),mul(j,v)))
        height=length(one-i*i-j*j)
    else:
        origin=(*a[:2],c)
        dx,dy,_=sub(b,a)
        D=length(dx*dx+dy*dy)
        u=(dx/D,dy/D,arb(0))
        normal=(-u[1],u[0],arb(0))
        r1=one-(c-a[2])**2
        r2=one-(c-b[2])**2
        assert r1>0 and r2>0
        i=(r1-r2+D*D)/(2*D)
        center=add(origin,mul(i,u))
        height=length(r1-i*i)
    roots=[add(center,mul(s*height,normal)) for s in (-1,1)]
    lim=one/2500
    ans,=[x for x in roots if norm2(sub(x,target))<lim]
    assert sum(norm2(sub(x,target))>lim for x in roots)==1
    return ans


def solve(i,sgn,signed):
    lam=tau*(2*i+1)/16
    r=2 if signed else 1
    extra=one/(150000000 if signed else 160000000)
    radius=one+sgn*extra
    b=add(ref['B'],(lam,-H*lam*r/200,-H*T*lam))
    ylevel=H*lam*r/200
    pts={'B':b,'Y':(b[0]-length(one-(ylevel-b[1])**2),ylevel,b[2])}
    v=dict(C=-r*lam/10,X=-3*T+r*lam/20,U=-2*T+r*lam/200,y=-2*r*lam/25,
           N=-3*r*lam/400,z=-lam/5 if signed else -11*lam/100,B=-T*lam)
    a=T*T*tau/8
    for p in 'AZIV':
        shift=(a/9 if sgn==1 else -extra*34/100*(T if p=='V' else 1)
               if sgn==-1 else a*(T if p=='I' else 1))
        v[p]=v[retract[p]]+shift
    used={'BY'}
    for step in 'CBY XBY UBX yBC NBy zCy ACz ZCA IAZ VAI xBUN WCZY jAVx MAzj'.split():
        q,p,r,*rest=step
        c=pts[rest[0]] if rest else ref[q][2]+H*v[q]
        pts[q]=locate(pts[p],pts[r],c,ref[q],radius if q=='j' else one)
        used.update(''.join(sorted([q,x])) for x in step[1:])
    assert used==set(edges)|{'jx'} and len(used)==33
    for a,b in used:
        err=norm2(sub(pts[a],pts[b]))-(radius**2 if a+b=='jx' else one)
        assert err.contains(0) and abs(err)<one/10**43
    assert all(norm2(sub(pts[p],ref[p]))<one/2500 for p in names)
    assert all(norm2(sub(pts[p],pts[q]))<one/10000 for p,q in ('AU','VB','IX'))
    assert all(norm2(sub(pts[p],pts[q]))>1 for p,q in ('YU','ZB'))
    return pts


# Use integers for all gaps. Each rounded vertex differs by <1 in
# each grid coordinate. Axes are witnesses, no completeness assumption.
grid=10**28
gap=9*grid//10**9
def rounded(x):
    y=x*grid
    z=int((y.mid()+one/2).floor().unique_fmpz())
    assert abs(y-z)<1
    return z


def vectors(p):
    return [sub(p[i-1],p[i]) for i in range(3)]


def axes(p,q):
    a,b=vectors(p),vectors(q)
    yield cross(a[0],a[1])
    yield cross(b[0],b[1])
    for u,v in product(a,b):
        yield cross(u,v)
    for x,y in product(range(3),repeat=2):
        w=sub(p[x],q[y])
        yield w
        for d in (a[x],b[y]):
            yield cross(d,cross(w,d))


def away(p,q,required):
    for u in axes(p,q):
        if not any(u):
            continue
        a=[dot(u,v) for v in p]
        b=[dot(u,v) for v in q]
        margin=max(min(b)-max(a),min(a)-max(b))-2*sum(map(abs,u))
        if margin>0 and margin**2>required**2*norm2(u):
            return isqrt(margin**2//norm2(u))
    raise ArithmeticError('no certified separating axis')


def hemisphere(rays):
    def proposals():
        yield from rays
        for x,y in combinations(rays,2):
            d=sub(x,y)
            yield cross(d,cross(x,d))
        for x,y,z in combinations(rays,3):
            yield cross(sub(x,y),sub(x,z))
    for u in proposals():
        costs=[dot(u,d) for d in rays]
        if max(min(costs),-max(costs))>2*sum(map(abs,u)):
            return
    raise ArithmeticError('no strict plane through the vertex')


def within(x,z):
    for f,g in combinations(faces,2):
        shared=set(f)&set(g)
        if len(shared)==2:
            a,b=sorted(shared)
            p,=set(f)-shared
            q,=set(g)-shared
            det=dot(sub(x[q],x[a]),cross(sub(x[b],x[a]),sub(x[p],x[a])))
            assert not det.contains(0)
        elif shared:
            a,=shared
            hemisphere([sub(z[v],z[a]) for v in f if v!=a]+[sub(z[a],z[v]) for v in g if v!=a])
        else:
            away([z[v] for v in f],[z[v] for v in g],0)


def demo(signed):
    options=(-1,0,1) if signed else (1,)
    extra=one/(150000000 if signed else 160000000)
    lo,hi=(3134,3135) if signed else (2990,3000)
    x={key:solve(*key,signed) for key in product(range(8),options)}
    groups={}
    for k,pts in x.items():
        z={v:tuple(map(rounded,p)) for v,p in pts.items()}
        within(pts,z)
        groups[k]=[[z[v] for v in f] for f in faces]
    gaps={}
    diam={}
    for i,j in combinations(x,2):
        if i[0]==j[0]:
            continue
        assert x[i]['B'][0]<x[j]['B'][0]
        d=[length(norm2(sub(x[i][v],x[j][v]))) for v in names]
        # Store outward rounded bounds in 1e-14 units.
        m=max(int((u*10**14).mid().floor().unique_fmpz()) for u in d)
        assert any(u*10**14>m-1 for u in d) and all(u*10**14<m+2 for u in d)
        diam[i,j]=(m-1,m+2)
        gaps[i,j]=min(away(p,q,gap) for p,q in product(groups[i],groups[j]))
    total=0
    for signs in product(options,repeat=8):
        pairs=list(combinations(enumerate(signs),2))
        dl=max(diam[k][0] for k in pairs)
        dh=max(diam[k][1] for k in pairs)
        assert lo*10**6<dl<dh<hi*10**6 and dh<extra*4800*10**14
        assert all(gaps[k]>gap for k in pairs)
        total+=1
    assert total==len(options)**8
    print('signed' if signed else 'spread','layers, internal pairs, disk pairs, cross pairs, patterns',
          len(x),136*len(x),len(gaps),len(gaps)*289,total)
    # End-pair lower bound valid for every pattern, upper over all pairs.
    low=min(d[0] for (i,j),d in diam.items() if (i[0],j[0])==(0,7))
    high=max(d[1] for d in diam.values())
    assert lo*10**6<low<high<hi*10**6
    print('diameter bounds in 1e-14 units',low,high,'clearance > 9e-9')
    print('conservative lower bound on clearance in 1e-14 units',min(gaps.values())//10**14)


if __name__=='__main__':
    demo(False)
    demo(True)
