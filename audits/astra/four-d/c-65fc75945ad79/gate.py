"""Offset, sphere passages and shared-side tests. Cartesian calculations."""
from itertools import permutations
from links import separates
from rays import (B,C,D,X,Z,h,H,t,v,w,c,s,d,u,k,n,f,eq,trig,P,R,det,Matrix,
                  sqrt,half,Rational)


def offset():
    E = X-2*C.dot(X)*B
    T = Matrix.hstack(h*D,E)
    eq(T.T*C,Matrix([0,0]))
    eq(T.T*Matrix.hstack(n,k),Matrix([[h*s/2,0],[0,h*s]]))
    # Solve in B,X,-Z directly. This permits L=0 in equation (4).
    A = Matrix.hstack(B,X,-Z)
    eq(A.det(),h*h*u)
    expected = Matrix([[3*t*t/(4*(1+t*t)),(t*t-2)/(1+t*t)],
                       [half,1],[(t*t+4)/(4*(1+t*t)),0]])
    eq(A.inv()*T,expected)
    eq(n.dot(Z),-h*u)
    eq(C.dot(X),(2-t*t)/(2*(1+t*t)))
    # At equality the E column would lose its B coefficient. Do not
    # use the strict offset argument there.
    eq(expected[0,1].subs(t,sqrt(2)),0)
    eq(d.subs(t,sqrt(2)),-Rational(1,3))
    print("t>sqrt(2): both B and both X coefficients strictly positive, r=0 only on the E ray")


def passage():
    # B and C are unit distance apart. For their circular links use
    # f,k as tangent axes at B and D,k at C.
    cb,sb = trig(v)
    cg,sg = trig(w)
    z,xp = R(cb,sb),P(cg,sg)
    eq(Matrix.hstack(f,k).T*z,h*Matrix([(1-cb)/2,sb]))
    eq(Matrix.hstack(D,k).T*xp,h*Matrix([(1-cg)/2,sg]))
    eq(C.dot(xp),(1+3*cg)/4)
    co,si = Rational(1,3),2*sqrt(2)/3
    edge = P(co,-si)
    eq(Matrix.hstack(D,k).T*edge,h*Matrix([co,-si]))
    eq(C.dot(edge),half)
    eq((1+co)/(1-co),2)
    # Test all cyclic arrangements at the two passages after fixing
    # the chain's first exit at zero. w identifies the second chain
    # exit, a,b the ordered ends of the through strand. Quarter indices
    # are lower/upper bounds on the bearings, in multiples of pi/2.
    # At M=B the strict gamma>T constraint replaces quarter separation.
    tests = [
        ('M=B', [('a','w'),('w','b')]),
        ('inside zM', [('a','1'),('1','w'),('w','2'),('2','b')]),
        ('M=C', [('a','S'),('S','w'),('w','3'),('3','b')]),
        ('inside Mx', [('a','2'),('2','w'),('w','3'),('3','b')])]
    # Allow T at the first quarter, beta=S and F=pi by placing
    # the auxiliary threshold just before or after the tied real exit.
    for name,bounds in tests:
        seqs = []
        for order in permutations(set('awb')|set(''.join(x+y for x,y in bounds))):
            if all(order.index(lo)<order.index(hi) for lo,hi in bounds):
                seqs.append(''.join(c for c in order if c in 'awb'))
        assert set(seqs)=={'awb'}
        for order in seqs:
            assert not separates([0]+[int(c!='w') for c in order])
    print("B,C: both vertex and both interior passages force alternation")


def winding():
    # All four sides of the spherical rhombus have both remaining
    # vertices strictly on their negative side. This also certifies
    # the inside sign for a fixed trim where z is about to meet Z.
    rhombus = [B,X,Z,C]
    for j in range(4):
        a,b,c0,d0 = rhombus[j:]+rhombus[:j]
        eq(a.dot(b),half)
        for other in (c0,d0):
            side = det(a,b,other)
            assert any((side+h*h*q).cancel()==0 for q in (s,u))
    eq(det(Z,C,B),-h*h*u)
    co,si = Rational(1,3),H/h
    W = R(d*co-u*si,u*co+d*si)
    eq(W.dot(C),half)
    eq(W.dot(Z),half)
    eq(det(Z,C,W),h*H)
    eq(det(C,Z,W),-h*H)
    eq(det(C,B,X),-h*h*s)
    # At x'=C the other spoke M must be an apex of 0,C,Z.
    # Of the two candidates, only W has the required determinant.
    other = R(d*co+u*si,u*co-d*si)
    eq(det(C,Z,other),h*H)
    normal = Z.cross(C)/h
    eq(W,(Z+C)/3+H*normal)
    # The normalized offset points away from W at the lower tip.
    meet = Matrix.hstack(W-Z,Z,Z-C)
    eq(meet.inv()*normal,Matrix([3,1,1])/sqrt(6))
    ca,sa = trig(v)
    cg,sg = trig(w)
    chord = P(ca,sa)-P(cg,sg)
    eq(chord.dot(chord),2*h*h*(1-ca*cg-sa*sg))
    print("Eight strict rhombus side tests. B and W lie on opposite sides of CZ")
    print("x'=C: M=W selected, either lower tip pierces at (3,1,1)/sqrt(6)")


if __name__=='__main__':
    offset()
    passage()
    winding()
