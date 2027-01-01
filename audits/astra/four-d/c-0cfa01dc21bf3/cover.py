"""Independent enclosure of flat334 §§5–6. Standard library, no floats.

Use a right-handed (i,k,f) frame. Build the two possible M directions
directly. Test relaxed direction cones by clipping a normalized triangle.
"""
from collections import Counter
from math import gcd, isqrt

D = 1 << 52


class Box:
    def __init__(self, lo, hi=None):
        self.lo = lo
        self.hi = lo if hi is None else hi
        assert self.lo <= self.hi

    def __add__(self, x):
        if isinstance(x,int):
            x = Box(x*D)
        return Box(self.lo+x.lo,self.hi+x.hi)

    __radd__ = __add__

    def __neg__(self):
        return Box(-self.hi,-self.lo)

    def __sub__(self, x):
        return self+(-x)

    def __rsub__(self, x):
        return -self+x

    def __mul__(self, x):
        if isinstance(x,int):
            return Box(min(self.lo*x,self.hi*x),max(self.lo*x,self.hi*x))
        products = [a*b for a in (self.lo,self.hi) for b in (x.lo,x.hi)]
        return Box(min(products)//D,-(-max(products)//D))

    __rmul__ = __mul__

    def square(self):
        lo = 0 if self.lo<=0<=self.hi else min(abs(self.lo),abs(self.hi))
        hi = max(abs(self.lo),abs(self.hi))
        return Box(lo**2//D,-(-hi**2//D))

    def root(self):
        assert self.lo >= 0
        return Box(isqrt(self.lo*D),isqrt(self.hi*D)+1)

    def inv(self):
        assert self.lo>0
        return Box(D*D//self.hi,-(-D*D//self.lo))

    def halves(self):
        m = (self.lo+self.hi)//2
        assert self.lo<m<self.hi
        return Box(self.lo,m), Box(m,self.hi)


def plus(a,b):
    return tuple(x+y for x,y in zip(a,b))


def mul(q,a):
    return tuple(q*x for x in a)


def cross(a,b):
    x,y,z = a
    r,s,t = b
    return y*t-z*s,z*r-x*t,x*s-y*r


def dot(a,b):
    return sum(x*y for x,y in zip(a,b))


def clip(rows,sign):
    # Homogeneous integer vertices in |i.V|+|k.V|+|f.V|=1.
    # The first two signs are positive or zero. Relax each coefficient
    # upwards for this orthant, then retain even a point or a segment.
    poly = [(1,0,0),(0,1,0),(0,0,1)]
    for x,y,z in rows:
        row = x.hi,y.hi,z.hi if sign>0 else -z.lo
        new = []
        prev = poly[-1]
        f0 = dot(prev,row)
        for pt in poly:
            f1 = dot(pt,row)
            if f0*f1 < 0:
                r = plus(mul(abs(f0),pt),mul(abs(f1),prev))
                assert dot(r,row)==0 and min(r)>=0 and max(r)>0
                new.append(tuple(v//gcd(*r) for v in r))
            if f1>=0:
                new.append(pt)
            prev,f0 = pt,f1
        if not new:
            return False
        poly = new
    return True


zero,half = Box(0),Box(D//2)
h = Box(3*D//4).root()
cos_delta = Box(3*D).inv()
sin_delta = Box(8*D).root()*cos_delta
a = half,zero,-h
b = -half,zero,-h
i = plus(a,mul(-1,b))


def reject(y,t,sign,control=False):
    # y = tan((S-pi/2)/2). Reconstruct p and x, then solve for M-a.
    scale = (1+y.square()).inv()
    r,s = 2*y*scale,(1-y.square())*scale
    factor = (1+t.square()).inv()
    c,d = (t.square()-1)*factor,2*t*factor
    p = plus(plus(mul(half*(1+r),a),mul(-r,b)), (zero,h*s,zero))
    j = half,h*d,h*c
    u = plus(p,mul(-1,a))
    v = plus(j,mul(-1,i))
    g = dot(u,v)
    if g.hi < -D//2:
        return 'no M'
    if g.hi>=D:
        return
    if control:
        assert g.lo > -D//2 and 3*r.hi < D and t.lo>0 and t.hi<D
    g = Box(max(g.lo,-D//2),g.hi)
    # M-a has dot 1/2 with both u,v. Orthogonal component along
    # u x v has squared length 1 - 1/(2+2g).
    H = half*(1+g).inv()
    amp = ((1-H)*(1-g.square()).inv()).root()
    w = plus(mul(H,plus(u,v)),mul(sign*amp,cross(u,v)))
    n = cross(w,v)
    rows = [cross(p,a),cross(u,w),n,(zero,-c,d)]
    if t.lo>0:
        rows.append(plus(mul(Box(5*D//4),i),mul(-1,j)))
    if t.lo >= -D//4 and n[0].hi<0:
        ct = c*cos_delta + d*sin_delta
        st = d*cos_delta - c*sin_delta
        L = dot(n,(zero,h*st,h*ct))
        if control:
            # A witness in the relaxed direction test. The physical frame
            # here reads i,k,f, so this ray has f component 18.
            assert ct.lo>0 and st.lo>0 and len(rows)==5
            assert all(dot((1,35,18),r0).lo>0 for r0 in rows)
            assert clip(rows,1)
            assert 100*(3*n[0]+4*L).lo > 17*D
            assert 100*(3*n[0]+2*L).hi < -68*D
            return 'witness'
        if (3*n[0]+4*L).hi<0:
            return 'xN'
        if ct.lo>0 and st.lo>0 and (3*n[0]+2*L).hi<0:
            return 'Ny'
    if not clip(rows,1) and not clip(rows,-1):
        return 'empty polygon'


def cover(sign):
    # Upper bounds strictly enclose 3-sqrt(8) and sqrt(2).
    assert (3*64-11)**2 < 8*64**2 and 91**2>2*64**2
    y0,t0 = Box(0,11*D//64),Box(-D,91*D//64)
    stack = [(y0,t0,0)]
    counts = Counter()
    area = depth = 0
    while stack:
        y,t,level = stack.pop()
        dy,dt = y.hi-y.lo,t.hi-t.lo
        reason = reject(y,t,sign)
        if reason:
            counts[reason]+=1
            area+=dy*dt
            depth=max(depth,level)
            continue
        assert level<60, (y.lo,y.hi,t.lo,t.hi,sign)
        if dt>2*dy:
            stack.extend((y,q,level+1) for q in t.halves())
        else:
            stack.extend((q,t,level+1) for q in y.halves())
    assert area==(y0.hi-y0.lo)*(t0.hi-t0.lo)
    print("sign of (u x v) component",sign,"leaves",sum(counts.values()),
          "depth",depth,"full area",sorted(counts.items()),flush=True)


if __name__ == '__main__':
    # Boundary regression. The ray (1,1,0) survives two equalities.
    rows = [(half,-half,zero),(-half,half,zero),(zero,zero,-half)]
    assert clip(rows,1) and not clip(rows+[(-half,-half,zero)],1)
    assert reject(Box(5*D//32),Box(D//4),-1,control=True)=='witness'
    print("Control: (1,35,18) in i,k,f passes cone, xN > 0.17, Ny < -0.68")
    for branch in (1,-1):
        cover(branch)
