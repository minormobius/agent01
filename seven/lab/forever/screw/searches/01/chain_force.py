"""Rational certificate for a fixed strip box. Run with Python 3, assertions enabled."""
from itertools import combinations
from fractions import Fraction as F


if not __debug__:
    raise RuntimeError("enable assertions")

# From searches/07/fourchain.py at c980c0f3, first eight entries.
POINTS = (
    (-420350252896735, 441638029724417, 204417662250290),
    (421922614017066, 140420460706222, 651457250850197),
    (371435693800979, 178011621921225, -346559770791018),
    (-108114653272090, 860986974991384, 204417662250290),
    (-501134447162698, 551461223043019, -661451410122077),
    (-913654169355390, 268444919076125, 204417662250290),
    (-404468240451525, -392730971353584, -346559770791020),
    (-383616902066234, -452121595209038, 651457250850196),
)
P = [tuple(F(x,10**15) for x in row) for row in POINTS]
r = F(1,25000)
slope = F(18,100)


def sub(a,b):
    return tuple(x-y for x,y in zip(a,b,strict=True))


def dot(a,b):
    return sum(x*y for x,y in zip(a,b,strict=True))


def cross(a,b):
    x,y,z = a
    X,Y,Z = b
    return (y*Z-z*Y,z*X-x*Z,x*Y-y*X)


def face(i):
    return (i-1,i,i+1) if i%2 else (i+1,i,i-1)


def normal(i):
    a,b,c = (P[j%8] for j in face(i))
    return cross(sub(b,a),sub(c,a))


def inv(cols):
    """Gauss-Jordan inversion on rational columns. Singular bases are skipped."""
    n = len(cols)
    M = [list(row)+[F(i==j) for j in range(n)] for i,row in enumerate(zip(*cols))]
    for j in range(n):
        k = next((i for i in range(j,n) if M[i][j]),None)
        if k is None:
            return
        M[k],M[j] = M[j],M[k]
        v = M[j]
        if v[j]!=1:
            v = M[j] = [x/v[j] for x in v]
        for i in range(n):
            if i!=j and M[i][j]:
                a = M[i][j]
                M[i] = [x-a*y for x,y in zip(M[i],v)]
    return [row[n:] for row in M]


def put(j,v):
    return (F(0),)*(3*j) + v + (F(0),)*(6-3*j)


def forces(center):
    sites = [center-1,center,center+1]
    A = [put(j,normal(i)) for j,k in enumerate(sites) for i in (k-1,k,k+1)]
    L = []
    for j,k in combinations(range(3),2):
        e = sub(P[sites[j]%8],P[sites[k]%8])
        L.append(sub(put(j,e),put(k,e)))
    # The vertical translation is still feasible on these linear tests.
    translation = (0,0,1)*3
    assert all(dot(a,translation)>0 for a in A)
    assert all(dot(a,translation)==0 for a in L)

    def cover(c,weights):
        # Solve sum_j alpha_j A_j + sum_j beta_j L_j + t c = sign e_i.
        # Require alpha_j <= 0 and t >= 0. Minimize the error bound for
        # each signed coordinate. First also try bases without c (t = 0).
        k = 5 if c else 6
        for ids in combinations(range(9),k):
            columns = [A[i] for i in ids]+L+([c] if c else [])
            V = inv(columns)
            if V is None:
                continue
            for j,col in enumerate(zip(*V)):
                assert all(sum(row[i]*x for row,x in zip(columns,col,strict=True))
                           == (i==j) for i in range(9))
                for sign in (-1,1):
                    if c and sign*col[8]<0:
                        continue
                    if any(sign*x>0 for x in col[:k]):
                        continue
                    cost = sum(abs(x) for x in col[:k])*25+sum(abs(x) for x in col[k:k+3])*12
                    key=(j,sign)
                    if key not in weights or weights[key]>cost:
                        weights[key]=cost
    base = {}
    cover(None,base)
    for u in (1,-1):
        for axis in (0,1):
            c = put(1,(F(u*(axis==0)),F(u*(axis==1)),slope))
            weights = base.copy()
            cover(c,weights)
            print("center, axis, sign, covered, upper cost",center,axis,u,len(weights),int(max(weights.values()))+1)
            assert len(weights)==18 and max(weights.values())*r<1


class Box:
    def __init__(self,lo,hi=None):
        self.lo = F(lo)
        self.hi = self.lo if hi is None else F(hi)
        assert self.lo<=self.hi
    def __add__(self,b):
        if not isinstance(b,Box):
            b=Box(b)
        return Box(self.lo+b.lo,self.hi+b.hi)
    __radd__=__add__
    def __neg__(self):
        return Box(-self.hi,-self.lo)
    def __sub__(self,b):
        return self+(-b)
    def __mul__(self,b):
        if not isinstance(b,Box):
            b=Box(b)
        p=[x*y for x in (self.lo,self.hi) for y in (b.lo,b.hi)]
        return Box(min(p),max(p))
    __rmul__=__mul__
    def __repr__(self):
        lo,hi = self.lo*10**6, self.hi*10**6
        return f"[{lo//1},{-((-hi)//1)}]/10^6"


def times(t,v):
    return tuple(t*x for x in v)


def geometry():
    X=[tuple(Box(x-r,x+r) for x in row) for row in P]
    def dist2(i,j):
        d=sub(X[i%8],X[j%8])
        return dot(d,d)
    for i in range(8):
        assert all(abs(y)<1 for y in sub(P[i],P[(i+1)%8]))
        assert all(abs(y)<1 for y in sub(P[i],P[(i+2)%8]))
        a,b,c=(X[j%8] for j in face(i))
        assert cross(sub(b,a),sub(c,a))[2].lo>F(15,1000)
        gap=dist2(i,i+3)
        assert gap.lo>0 and (gap.hi<1 or gap.lo>1)
    # Select the sign of the local order by reversing the spoke list
    # at 6, negating the projected determinants there.
    h=Box(-slope,slope)
    w=(h,h,Box(1))
    for center,sign in [(2,1),(6,-1)]:
        c,_,p,a=[sub(X[(center+sign*j)%8],X[center]) for j in (-2,-1,1,2)]
        print(center,'gap determinant',dot(cross(a,c),w))
        assert (sign*dot(cross(p,a),w)).lo>F(1,5)
        assert (sign*dot(cross(p,c),w)).lo>F(3,10)
        assert dot(a,c).lo>F(3,5)
        assert dot(a,w).hi<0<dot(c,w).lo
        assert dot(cross(a,c),w).lo>-F(26,100) and dot(cross(a,c),w).hi<F(26,100)
    assert F(7,10)<dist2(0,4).lo<=dist2(0,4).hi<1
    T,D,B,S=[sub(X[i],X[0]) for i in (1,2,6,7)]
    N=cross(cross(D,T),cross(B,S))
    area=dot(cross(S,T),N)
    if area.hi<0:
        N=times(-1,N)
    print('orientation',dot(cross(S,T),N))
    assert dot(cross(S,T),N).lo>F(1,3)
    fac=Box(F(94280904,10**8),F(94280905,10**8))
    assert fac.lo**2<F(8,9)<fac.hi**2
    third = tuple((a+b)*F(1,3) for a,b in zip(S,T,strict=True))
    for sign in (-1,1):
        m=sub(third,times(sign*fac,cross(S,T)))
        print('new face dots',dot(cross(T,m),N),dot(cross(m,S),N))
        assert dot(cross(T,m),N).hi<-F(1,100)
        assert dot(cross(m,S),N).hi<-F(1,100)

if __name__ == "__main__":
    geometry()
    for center in (2,-2):
        forces(center)
