"""Independent rectangle certificates via polynomial Bernstein bounds and clipping.

Integer arithmetic throughout the subdivision. The physical basis is b,c,h*k.
"""
from math import comb, isqrt, lcm
from functools import lru_cache
from sympy import Matrix, Poly, Rational as R, symbols

u, w, P, V = symbols("u w P V")
H = R(3, 4)
metric = Matrix([[1,R(1,2),0],[R(1,2),1,0],[0,0,H]])
b, c, _ = Matrix.eye(3).columnspace()
d = Matrix([-P,V,-1])  # h times the translation vector
root_unit = 1 << 35


def forms(inverse):
    # Write p=p0/E, j=j0/G. Replacing u by 2/u also clears its denominator.
    t, r = (2,u) if inverse else (u,1)
    E, G = r*r+t*t, 1+w*w
    p = Matrix([r*r-t*t, t*t, -2*t*r])
    j = Matrix([w*w, 1-w*w, -2*w])
    N = p.dot(metric*j)
    assert (p.dot(metric*p)-E**2).expand() == (j.dot(metric*j)-G**2).expand() == 0
    q = H * metric.inv() * p.cross(j)  # coordinates of the physical cross product
    assert (q.dot(metric*q) - E**2*G**2 + N**2).expand() == 0
    # M multiplied by 2(1+D)EG is (G p + E j) +/- 2 sqrt(A/B) q.
    A, B = E*G+2*N, 2*(E*G-N)
    assert (B-((r-2*t*w)**2+(t-r*w)**2)).expand() == 0
    def row(a, z):
        val = a.cross(z).dot(d).expand()  # omit positive det(b,c,hk)
        return [val.coeff(P), val.coeff(V), val.subs({P:0,V:0})]
    m = G*p + E*j
    return ([A,B], row(c,p), row(j,b), row(p,m)+row(p,2*q), row(m,j)+row(2*q,j))


def controls(exprs, bounds):
    """All polynomials in one group share degrees and a positive integer scale."""
    lo, hi, top = map(R,bounds)
    polys = [Poly(f,u,w) for f in exprs]
    m,n = [max(0,max(f.degree(x) for f in polys)) for x in (u,w)]
    def convert(f):
        p = Poly(f.as_expr().subs({u:lo+(hi-lo)*u, w:top*w}), u,w)
        return [sum(a*R(comb(i,k),comb(m,k))*R(comb(j,l),comb(n,l))
                    for (k,l),a in p.terms() if k<=i and l<=j)
                for i in range(m+1) for j in range(n+1)]
    tables = [convert(f) for f in polys]
    scale = lcm(*(int(x.as_numer_denom()[1]) for t in tables for x in t if x))
    return m, n, [tuple(int(scale*x) for x in tab) for tab in tables]


@lru_cache(None)
def weights(m,n,along_u):
    # Restrict each Bernstein net to the two halves. Multiply by 2**degree.
    D = m if along_u else n
    def halves(right):
        entries = []
        for i in range(m+1):
            for j in range(n+1):
                k = i if along_u else j
                offset = j if along_u else i*(n+1)
                step = n+1 if along_u else 1
                count, start = (D-k,k) if right else (k,0)
                entries.append([(offset+step*(start+l),comb(count,l) << (D-count))
                                for l in range(count+1)])
        return entries
    return halves(False), halves(True)


def bisect(groups, along_u):
    out = [[],[]]
    for m,n,tables in groups:
        for side,wt in enumerate(weights(m,n,along_u)):
            nets = [tuple(sum(t[k]*a for k,a in row) for row in wt) for t in tables]
            out[side].append((m,n,nets))
    return out


def clip(vertices, row):
    # Homogeneous coordinates (P*z,V*z,z), z>0. Keep boundary points.
    if not vertices:
        return []
    a,b0,c0 = row
    val = [a*x+b0*y+c0*z for x,y,z in vertices]
    out = []
    for i,(q,g) in enumerate(zip(vertices,val)):
        p,f = vertices[i-1],val[i-1]
        if f*g < 0:
            out.append(tuple(abs(f)*y+abs(g)*x for x,y in zip(p,q)))
        if g>=0:
            out.append(q)
    return out


def impossible(groups, apex):
    # Trapezoid 3/10 <= V <= 5/4, V+17/100 <= P <= 2V
    poly = [(47,30,100),(60,30,100),(250,125,100),(142,125,100)]
    if apex:
        for row in [(75,-50,-44),(0,25,-11)]:
            poly = clip(poly,row)
    nets = [g[2] for g in groups]
    for row in nets[1:3]:
        poly = clip(poly,[max(t) for t in row])
    if not poly:
        return True
    A,B = nets[0]
    if min(A)<=0 or min(B)<=0:
        return False  # e.g. the reciprocal end might have p=j
    lo = isqrt(min(A)*root_unit**2//max(B))
    hi = 1+isqrt(max(A)*root_unit**2//min(B))
    for sign in (-1,1):
        trial = poly
        for row in nets[3:]:
            # Each coefficient is bounded by the largest control value over
            # both endpoints of the radical interval. P and V are positive.
            upper = [max(root_unit*x+max(sign*lo*y,sign*hi*y) for x,y in zip(a,z))
                     for a,z in zip(row[:3],row[3:])]
            trial = clip(trial,upper)
            if not trial:
                break
        if trial:
            return False
    return True


def certify(bounds, mode):
    assert mode in ('pair','apex','single')
    def initial(inv):
        return [controls(group,bounds) for group in forms(inv)]
    roots = [initial(False)]
    if mode=='pair':
        roots.append(initial(True))
    counts,deepest = [0]*len(roots),0
    # alternate exact dyadic cuts, w first
    stack = [(roots,0)]
    while stack:
        cases,depth = stack.pop()
        for idx,case in enumerate(cases):
            if impossible(case,mode=='apex'):
                counts[idx] += 1
                deepest = max(deepest,depth)
                break
        else:
            if depth >= 40:
                raise ArithmeticError('inconclusive box')
            stack.extend((sub,depth+1) for sub in zip(*(bisect(c,depth%2) for c in cases)))
    print('Bernstein',mode,bounds,'leaves by end',counts,'max depth',deepest)


if __name__ == '__main__':
    assert __debug__
    for mode in ['pair','apex']:
        certify(('141/100','26/5','3/4'),mode)
