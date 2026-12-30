"""Interval certificate for antiprism.md. Python 3.10+, standard library."""
from itertools import combinations
from math import isqrt

if not __debug__:
    raise RuntimeError("enable assertions")

D = 10**24


class I:
    """Inclusive integer bounds in units of 1/D."""
    def __init__(self, a=0, b=None):
        assert isinstance(a, int)
        self.lo, self.hi = (a*D, a*D) if b is None else (a, b)
        assert self.lo <= self.hi

    def __add__(self, v):
        b = real(v)
        return I(self.lo+b.lo, self.hi+b.hi)

    __radd__ = __add__

    def __neg__(self):
        return I(-self.hi, -self.lo)

    def __sub__(self, v):
        return self+(-v)

    def __rsub__(self, v):
        return v+(-self)

    def __mul__(self, v):
        b = real(v)
        prods = [x*y for x in (self.lo, self.hi) for y in (b.lo, b.hi)]
        return I(min(prods)//D, -((-max(prods))//D))

    __rmul__ = __mul__

    def reciprocal(self):
        assert self.lo*self.hi > 0
        return I(D*D//self.hi, -((-D*D)//self.lo))

    def __truediv__(self, b):
        return self*real(b).reciprocal()

    def __repr__(self):
        return f"[{self.lo},{self.hi}]/{D}"


def real(x):
    return x if isinstance(x,I) else I(x)


def root(t):
    assert t.lo > 0
    return I(isqrt(D*t.lo), isqrt(D*t.hi)+1)


def mul(k,p):
    return tuple(k*x for x in p)


def add(*args):
    return tuple(map(sum,zip(*args,strict=True)))


def sub(p,q):
    return add(p,mul(-1,q))


def dot(p,q):
    return sum(x*y for x,y in zip(p,q,strict=True))


def cross(p,q):
    a,b,c = p
    x,y,z = q
    return b*z-c*y,c*x-a*z,a*y-b*x


def rows(a,b,c,u,v,w):
    # Solve the three equations with these rows and right sides.
    d = dot(a,cross(b,c))
    assert d.lo*d.hi > 0
    return mul(d.reciprocal(),add(mul(u,cross(b,c)),mul(v,cross(c,a)),mul(w,cross(a,b))))


def unit(v):
    return mul(root(dot(v,v)).reciprocal(),v)


s = root(I(1)/2)
h = root(s)/2
r = I(1)/10
ex,ez = (I(1),I(0),I(0)),(I(0),I(0),I(1))


def G(i,p):
    x,y,z = p
    for _ in range(i%8):
        x,y,z = s*(x-y),s*(x+y),-z
    return x,y,z


def old():
    b = (s,I(0),h)
    def row(j):
        f = sub(G(j,b),b)
        return sub(f,mul(r if j==1 else r*r,G(-j,f)))
    v = cross(row(1),row(2))
    assert v[0].lo>0
    return b,v


def tip(delta, b, e, t):
    # b,e are unit perpendicular axes orthogonal to the unit baseline delta.
    return add(mul(I(1)/2,delta),
               mul(root(I(3)/4)/(1+t*t),add(mul(1-t*t,b),mul(2*t,e))))


def middle(q,z,sign):
    u = mul((I(2)+2*dot(q,z)).reciprocal(),add(q,z))
    return add(u,mul(sign*root(1-dot(u,u)),unit(cross(q,z))))


def build():
    b,v = old()
    f,g = G(2,b),G(-2,b)
    df,dg = mul(r*r,G(2,v)),mul((r*r).reciprocal(),G(-2,v))
    q = add(b,tip(sub(f,b),(s,s,I(0)),ez,I(179)/100))
    z = add(b,tip(sub(g,b),(s,-s,I(0)),ez,I(133)/100))
    m = add(b,middle(sub(q,b),sub(z,b),1))
    u = sub(q,f)
    axis = unit(cross(u,ez))
    w = add(f,tip(u,axis,cross(u,axis),I(-201)/500))

    def solve(x,pairs,axis=None,speed=None):
        eq = [(sub(x,p),dot(sub(x,p),d)) for p,d in pairs]
        if axis is not None:
            eq.append((axis,speed))
        return rows(*(a for a,_ in eq),*(k for _,k in eq))

    dq = solve(q,[(b,v),(f,df)],ex,20)
    dz = solve(z,[(b,v),(g,dg)],ex,990)
    dm = solve(m,[(b,v),(q,dq),(z,dz)])
    dw = solve(w,[(f,df),(q,dq)],cross(sub(w,f),sub(q,f)),1)
    pts = [G(i,b) for i in range(8)]
    vel = [G(i,v) for i in range(8)]  # Each vertex uses its own positive time scale.
    faces = [tuple((i+j)%8 for j in range(3))[::(-1)**i] for i in range(8)]
    for i in (0,1,4,5):
        a,c = (i+2)%8,(i-2)%8
        j = len(pts)
        pts.extend(G(i,x) for x in (q,m,z,w))
        vel.extend(G(i,x) for x in (dq,dm,dz,dw))
        for face in [(i,a,j),(i,j,j+1),(i,j+1,j+2),(i,j+2,c),(a,j+3,j)]:
            faces.append(face[::(-1)**i])
    return pts,vel,faces


def check_lengths(P,F):
    edges = set()
    for f in F:
        for i,j in combinations(sorted(f),2):
            e = sub(P[i],P[j])
            sq = dot(e,e)
            assert sq.lo<=D<=sq.hi and sq.hi-sq.lo<10**12
            edges.add((i,j))
    assert len(P)==24 and len(F)==28 and len(edges)==52


def check_rates(P,V,F):
    # Test every bar again using relative index offsets in its own lifted face.
    # In particular a forward old step from 7 to 0 uses r, not r**(-7).
    for j,face in enumerate(F):
        if j<8:
            offset = {(j+k)%8:k for k in range(3)}
        else:
            i = (0,1,4,5)[(j-8)//5]
            offset = {i:0,(i+2)%8:2,(i-2)%8:-2}
        def scaled(k):
            t = offset.get(k,0)
            a = I(1)
            for _ in range(abs(t)):
                a = a*r
            return mul(a if t>=0 else a.reciprocal(),V[k])
        for a,b in combinations(face,2):
            value = dot(sub(P[a],P[b]),sub(scaled(a),scaled(b)))
            assert value.lo<=0<=value.hi and value.hi-value.lo<10**13


def check_fans(P,V,F):
    counts = []
    least = D
    for i,(p,v) in enumerate(zip(P,V,strict=True)):
        links = [f[f.index(i)+1:]+f[:f.index(i)] for f in F if i in f]
        counts.append(len(links))
        arcs = dict(links)
        assert len(arcs)==len(links)==len(set(arcs.values()))
        start = set(arcs)-set(arcs.values())
        assert len(start)==(0 if i<8 and i%4<2 else 1)
        a = min(start or arcs)
        first = a
        rays = []
        while a in arcs:
            rays.append(sub(P[a],p))
            a = arcs.pop(a)
        assert not arcs and (a==first)==(not start)
        if start:
            rays.append(sub(P[a],p))
        direction = unit(v)
        for k in range(len(links)):
            det = dot(cross(rays[k],rays[(k+1)%len(rays)]),direction)
            least = min(least,det.lo)
            assert det.lo>D//1000
        if start:
            # Close the angle list by a dummy step. For these open fans
            # the dummy step is not necessarily shorter than a half turn.
            gap = dot(cross(rays[-1],rays[0]),direction)
            assert gap.lo*gap.hi>0
        # Count crossings of one ray. A negative determinant on the closing
        # step means the desired positive step there exceeds pi.
        ref = (I(2),I(3),I(5))
        signs = [dot(cross(ref,x),v) for x in rays]
        assert all(x.lo*x.hi>0 for x in signs)
        winding = 0
        for j,x in enumerate(signs):
            y = signs[(j+1)%len(signs)]
            if start and j==len(signs)-1 and gap.hi<0:
                winding += int(not (x.lo>0 and y.hi<0))
            else:
                winding += int(x.hi<0 and y.lo>0)
        assert winding==1,(i,winding)
    assert counts[:8]==[7,7,6,6]*2
    print("fan sizes",counts,"all normal products > ",(least*10**6-1)//D,"/10^6")


def check_separation(P,F):
    def axes(A,B):
        E,H = [[sub(f[(i+1)%3],f[i]) for i in range(3)] for f in (A,B)]
        yield cross(E[0],E[1])
        yield cross(H[0],H[1])
        for x in E:
            for y in H:
                yield cross(x,y)
    count = 0
    for f,g in combinations(F,2):
        if set(f)&set(g):
            continue
        A,B = [tuple(P[i] for i in face) for face in (f,g)]
        for n in axes(A,B):
            x,y = [[dot(p,n) for p in tri] for tri in (A,B)]
            if (max(t.hi for t in x)<min(t.lo for t in y) or
                max(t.hi for t in y)<min(t.lo for t in x)):
                break
        else:
            raise AssertionError((f,g))
        count += 1
    print("separated disjoint face pairs",count)


def check_block(P):
    # At p2 delete the sixth face. The gap runs from Z4 to Q0.
    p = P[2]
    q,z = sub(P[8],p),sub(P[18],p)
    for sign in (1,-1):
        m = middle(q,z,sign)
        fan = [sub(P[i],p) for i in (0,1,3,4,18)]+[m,q]
        test(p,P[4],fan,(1,4,6) if sign==1 else (0,2,5))
    fan = [sub(P[i],P[4]) for i in (2,3,5,6,16,17,18)]
    test(P[4],p,fan,(0,2,4))
    d = sub(P[11],P[18])
    assert dot(d,d).hi*16<9*D


def test(p,b,fan,ids):
    normal = []
    for i,x in enumerate(fan):
        u = sub(fan[i-1],fan[(i+1)%7])
        assert dot(u,u).lo>0
        normal.append(cross(x,fan[(i+1)%7]))
    a,c,d = [normal[i] for i in ids]
    solution = rows(*zip(a,c,d),*sub(p,b))
    print("cone basis",ids,"lower bounds in thousandths",[v.lo*1000//D for v in solution])
    assert all(v.lo>D//2 for v in solution)

if __name__=="__main__":
    P,V,F = build()
    check_lengths(P,F)
    check_rates(P,V,F)
    check_fans(P,V,F)
    check_separation(P,F)
    check_block(P)
