"""334 front, joins and the exceptional disk, in Cartesian coordinates."""
from itertools import permutations, product
from sympy import Matrix as Vec, Rational as R, factor, simplify, sqrt, symbols
assert __debug__
h, g = sqrt(3)/2, sqrt(2)/2
r = R(1,2)
s = symbols('s',positive=True)
k = Vec([0,0,1])
def trig(x):
    return (1-x*x)/(1+x*x),2*x/(1+x*x)

def zero(x):
    if hasattr(x, '__iter__') or getattr(x, 'is_Matrix',False):
        assert all(simplify(v)==0 for v in x), x
    else:
        assert simplify(x)==0, x


def patch():
    # Prime labels U,V,I,j stand for A', B', X', x'. A is incomplete.
    links = {'B':'CYXAxNy','C':'UZWYByz','U':'VIZCzMj'}
    faces = set()
    for center,path in links.items():
        for i,a in enumerate(path):
            t = center+path[i-1]+a
            faces.add(min(t,t[1:]+t[0],t[2]+t[:2]))
    allf = {t[i:]+t[:i] for t in faces for i in range(3)}
    edges = {t[:2] for t in allf}
    assert len(faces)==17 and len(set(''.join(faces)))==16
    assert len(edges)==51 and len({frozenset(e) for e in edges})==32
    assert all(e in edges or e[::-1] in edges for e in 'BC CU By Cy yz Uz Cz zM Mj UV'.split())
    assert {'UB','BU','AV','VA'}.isdisjoint(edges)
    for e,t in [('yB','UIZ'), ('yz','UVI'), ('yN','UjV'), ('Uj','Cyz'),
                ('yC','UIZ'), ('UZ','Cyz'), ('UM','Cyz'), ('yC','UjV'),
                ('yz','UjV'), ('NB','CUZ'), ('yN','BCY'), ('yz','CWY')]:
        assert (e in edges or e[::-1] in edges) and t in allf and set(e).isdisjoint(t)
    assert set('zMU zUC zCy BCY ByC BNy'.split()) <= allf

    # Allow every subset of possibly shut hinges. Consecutive changes
    # are required at a complete end, and the cyclic sign must return.
    def changes(center,allowed):
        path=links[center]
        for flags in product([0,1],repeat=7):
            flipped={v for v,f in zip(path,flags) if f}
            if not flipped <= set(allowed) or len(flipped)%2:
                continue
            if all(not f or flags[i-1] or flags[(i+1)%7] for i,f in enumerate(flags)):
                yield flipped
    for center,allowed in [('C','UB'),('B','Ay'),('U','Vz'),('U','zj')]:
        assert list(changes(center,allowed)) == [set()]
    # With y=A and z != B the Cz hinge is shut. Flipping CU forces
    # Uz as well, which would shut all three edges of CUz.
    for at_c,at_u in product(changes('C','Uz'),changes('U','VCzMj')):
        if 'U' in at_c and 'C' in at_u:
            assert 'z' in at_u
    print('Patch: 16 vertices, 32 edges, 17 faces. Bar, crossing and sign incidences pass.')


def disk(first,second):
    # Fixed exits first and second, then the two almost coincident exits.
    # Project the small disk to a circle. Test crossing by alternation.
    out=[]
    for tail in permutations((first,second)):
        order=(first,second)+tail
        labels=[i for i,a in enumerate(order) if a==first]
        if labels[1]-labels[0]!=2:
            out.append(tail)
    assert out==[(second,first)]
    return out[0]


def front():
    A,B = Vec([h,-r,0]),Vec([h,r,0])
    cs,ss=trig(s)
    ct,st=trig(2/s)
    # End at A' with limiting spokes b,c. Build the tips by rotation.
    b,c=B-A,-A
    X=A+(1-ct)*b/2+ct*c+h*st*k
    Z=A+(1-cs)*c/2+cs*b+h*ss*k
    Y=Vec([Z[0],-Z[1],Z[2]])
    ell=(2*s*s-1)/(1+s*s)
    zero(Y-Z-Vec([0,ell,0]))
    normals=[l.cross(q)/h for l,q in [(b,X-A),(X-A,Z-A),(Z-A,c)]]
    n1,n2,n3=normals
    zero(n2-k-n1-n3)
    t=2/s
    zero(4*t*(Z-2*A)+sqrt(3)*((t*t+4)*n1+(t*t-2)*n2+2*n3))
    zero(4*s*h*c+3*n2+(s*s-2)*n3+(s*s+1)*n1)
    # Test the triangle balance with arbitrary motions as a bar combination.
    a,v,z=[Vec(symbols(name+'0:3')) for name in 'avz']
    bars=2*A.dot(v-a)+2*(Z-A).dot(a-z)+Z.dot(z-v)
    zero((Z-2*A).dot(2*a-v-z)-bars)
    n=symbols('n',real=True)
    m=(1+s*s)/sqrt(3)-2*s*n
    W=Vec([m,0,n])
    zero(Z.dot(W)-r)
    zero(A.cross(Z).dot(Z.cross(W))-(R(1,4)-h*m))
    zero(Z.cross(W).dot(-A)-(s/2-h*n))
    zero(Z.cross(W)+W.cross(Y)-ell*Vec([-n,0,m]))
    # Exact upper-branch value at s=g and the limiting K(s).
    m0=(sqrt(3)-3*sqrt(2))/6
    n0=(sqrt(3)/2-m0)/(2*g)
    zero(m0**2+n0**2-1)
    assert n0>g/sqrt(3) and -m0>R(2,5)>(1-g*g)/(2*g)
    # Z=Y. e,f are tangent coordinates at the repeated spoke H.
    H=Z.subs(s,g).applyfunc(simplify)
    e=(A-H/2)/h
    f=H.cross(e)
    zero(Vec([e.dot(B),f.dot(B)])-h*Vec([R(1,3),2*sqrt(2)/3]))
    x,y=symbols('x y',real=True)
    W=H/2+h*(x*e+y*f)
    zero(A.cross(H).dot(H.cross(W))+h*h*x)
    zero(H.cross(W).dot(-A)-h*h*y)
    zero(H.cross(W).dot(h*(-y*e+x*f))-h*h*(x*x+y*y))
    assert disk('Z','Y')==('Y','Z') and disk('y','U')==('U','y')
    W=H-B
    zero(A.dot(W))
    zero(B.dot(W)+r)
    zero((A-B/2).dot(W)/h-(1-g*g)*k.dot(W)/(2*g))
    print('Four-face balance, middle signs and H disk pass. W exits Y then Z. At Cz the z exits are A\' then y.')

    # Eliminate P in the lower bound at P=2V, and test P-V at V=J.
    a=(1+cs+ct)/(2*ss-st)
    J=-ct/st
    zero(a-(s**4-s*s+4)/(12*s))
    zero((1+cs+ct+J*st)/ss-J-s/4)
    zero(factor(a.diff(s))-(3*s*s-4)*(s*s+1)/(12*s*s))
    assert a.subs(s,2/sqrt(3))>R(3,10) and J.subs(s,g)<R(5,4)
    assert 4*a.subs(s,g)>R(44,25) and a.subs(s,g)>R(11,25)
    zero((3*st/ss-2).subs(s,g))
    print('Direction bounds pass, including s = 1/sqrt(2).')


if __name__=='__main__':
    patch()
    front()
