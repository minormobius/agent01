"""Additional test for locks.py at 92b25996. Different arc origin, uniform
mesh with outward interval bounds, signed affine cofactors and a covering DP.
Uses the owner's interval primitives and fixed realization, no locks imports.
"""
import sys,json
from pathlib import Path
from collections import defaultdict
from itertools import product
sys.path.insert(0,str(Path.cwd()))
from check import I, Q, rat, realize, one, cross, add, scale, sub, dot, norm2
X,_,F,move,_=realize(json.loads(Path('pulse.json').read_text()))
obstacles=json.loads(Path('obstacles.json').read_text())
used={74,102,103,104}
N=512

def circle_bounds(i):
    # 2N cells per half, parameter in [i/N,(i+1)/N].
    u=[rat(N*N-j*j,N*N+j*j) for j in (i,i+1)]
    v=[rat(2*j*N,N*N+j*j) for j in (i,i+1)]
    return tuple(I(min(a.lo,b.lo),max(a.hi,b.hi)) for a,b in (u,v))
cells=[(scale((a,b),rat(sign))) for sign in (-1,1)
       for a,b in map(circle_bounds,range(-N,N))]

def fits(t,left,right,pad):
    link=[]
    for f in F:
        for i,j in f:
            if i==t:
                link.append({(v,d-j) for v,d in f if v!=t})
    x=(left,0)
    assert len(link)==4
    seen={x}
    while link:
        e,=[e for e in link if x in e]
        link.remove(e)
        x,=e-{x}
        assert x not in seen
        seen.add(x)
    assert x==(right,0)
    support=set()
    def pos(label):
        v,j=label
        support.add(label)
        eps=pad*(Q//10**6)
        return tuple(I(x.lo-eps,x.hi+eps) for x in move(X[v],j))
    def survive(start,end):
        p,q=pos((start,0)),pos((end,0))
        k=sub(q,p)
        m=scale(add(p,q),rat(1,2))
        w=cross(k,(one,rat(0),rat(0)))
        u=scale(w,(rat(3,4)*norm2(w).inv()).root())
        v=cross(k,u)
        tests=[]
        for shift,idx,which in obstacles[str(start)]:
            old=[pos((x,j+shift)) for x,j in F[idx]]
            if which<3: pts=[old[which],old[(which+1)%3],p,q,None]
            else: pts=[(p,q)[which-3],None,*old]
            minors=[]
            for i in range(5):
                rest=pts[:i]+pts[i+1:]
                s=(-1)**i*(1 if i<2 else -1)
                free=None in rest
                if free:
                    s*=(-1)**(3-rest.index(None))
                    rest.remove(None)
                    rest.append(m)
                a,b,c,d=rest
                n=scale(cross(sub(b,a),sub(c,a)),rat(s))
                minors.append((dot(n,sub(d,a)),dot(n,u) if free else rat(0),dot(n,v) if free else rat(0)))
            tests.append(minors)
        def cuts(g,h):
            for test in tests:
                sign=0
                for c,a,b in test:
                    z=c+a*g+b*h
                    j=1 if z.lo>0 else -1 if z.hi<0 else 0
                    if not j or sign==-j: break
                    sign=j
                else: return True
            return False
        return [add(m,add(scale(u,g),scale(v,h))) for g,h in cells if not cuts(g,h)]
    a,b=survive(left,t),survive(t,right)
    margin=10*Q
    for x,y in product(a,b):
        d=norm2(sub(x,y))-one
        margin=min(margin,max(d.lo,-d.hi))
    assert margin>0
    shifts=defaultdict(set)
    for v,j in support:
        assert j in (-6,0,3,6)
        shifts[v].add(j)
    assert used.isdisjoint(shifts)
    used.update(shifts)
    expected={-6,0,3} if t==22 else {-6,0,3,6}
    assert set.union(*shifts.values())==expected and expected in shifts.values()
    print(t,'support',len(support),'offsets',sorted(expected),'arcs',len(a),len(b),
          'pairs',len(a)*len(b),'squared margin >=',margin*1000//Q,'/ 1000')
    return tuple(sorted((max(expected)-j)//3 for j in expected))

def bound(shape,num,den):
    # Last w binary decisions. State cost includes all external decisions.
    size=1<<max(shape)
    costs=list(map(int.bit_count,range(size)))
    mask=sum(1<<j for j in shape)
    history={}
    for n in range(20):
        m=min(costs)
        assert m==(n*num+den-1)//den
        key=tuple(c-m for c in costs)
        if key in history:
            a,b=history[key]
            assert n-a==den and m-b==num
            print(shape,'state repeats at lengths',a,n,'cost increment',m-b)
            return
        history[key]=(n,m)
        new=[float('inf')]*size
        for i,c in enumerate(costs):
            for bit in (0,1):
                j=2*i+bit
                if j & mask: new[j%size]=min(new[j%size],c+bit)
        costs=new
    raise AssertionError('no recurrence')

bound(fits(22,35,55,40),2,5)
for t,a,b,p in [(25,38,58,40),(29,73,36,15)]:
    bound(fits(t,a,b,p),1,3)
