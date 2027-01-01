"""Cartesian tests at the middle contact. No imports from the owner."""
from sympy import Matrix, Rational, cancel, eye, factor, sqrt, symbols, together

a,f,k = eye(3).columnspace()
h,half = sqrt(3)/2,Rational(1,2)
b = a/2+h*f
i = a-b
zero = 0*a


def eq(lhs,rhs):
    d = lhs-rhs
    for w in (list(d) if isinstance(d,Matrix) else [d]):
        assert cancel(together(w))==0, factor(w)


def row(*parts):
    return Matrix.vstack(*parts).T


def det(x,y,z):
    return x.cross(y).dot(z)


def fan(t):
    return (1-t*t)/(1+t*t), 2*t/(1+t*t)


def flat():
    J,D,r,s = symbols('J D r s')
    p = a/2-r*(b-a/2)+h*s*k
    q = -i
    W = b+J*(a+b)+h*D*k
    eq(W.cross(q),-D*(a+b)/2+h*(1+2*J)*k)
    # Face orientations F0 .. F3 and G0,G3.
    m = a.cross(p)/h
    for normal,sign in [((-a).cross(p-a),-1),(a.cross(p),1),
                        (p.cross(a),-1),(a.cross(p),1)]:
        eq(normal,sign*h*m)
    eq((b-a).cross(-a),h*k)
    eq(b.cross(a),-h*k)
    eq(q.cross(b),-h*k)
    eq((q-b).cross(-b),h*k)
    # C,B,Y each have separate velocities. Solve for the unique bar
    # weights for the two horizontal functionals, without assuming speeds.
    bars = Matrix.vstack(row(-b,b,zero),row(zero,-a,a),row(-q,zero,q))
    R,Q,P = row(zero,i,zero),row(-b,zero,zero),row(a,zero,zero)
    for test,target,weights in [
        (row(zero,a+b,zero), R-2*Q, [2,0,0]),
        (row(zero,zero,a+b), 2*R-3*Q-P, [2,2,1]),
    ]:
        eq(bars.T.gauss_jordan_solve((test-target).T)[0],Matrix(weights))
    # In the crease plane, v=lambda*(-a)+mu*(p-a).
    # k.v >= 0, (a+p).v <= 0 give mu, lambda >= 0.
    eq(k.dot(p-a),h*s)
    eq((a+p).dot(-a),-Rational(3,2))
    eq((a+p).dot(p-a),h*h*(r*r+s*s-1))
    eq(a.dot(p-a),-half)
    eq(m.dot(a),0)
    eq(m.dot(i),h*s)
    # The limiting equations for U and the tip offset after tau=kappa=0.
    constraints = Matrix.vstack(eye(3).row_join(-m),
                                Matrix.vstack(a.T,i.T).row_join(Matrix.zeros(2,1)))
    eq(constraints[:4,:].det(),0)
    eq(constraints[[0,1,2,4],:].det(),h*s)
    print("CWY bar multipliers (2,2,1), unit crease product <= -1/2, residual minor h*s")


def regular():
    X,Y = symbols('X Y',positive=True)
    c,s = fan(X)
    d,u = fan(Y)
    t,r = -d,-c
    p = a/2+c*(b-a/2)+h*s*k
    q = b/2+d*(a-b/2)+h*u*k
    D = b.cross(q)/h
    inv = Matrix.hstack(b,q,D).inv()
    A,Z = inv*a,inv*p
    J = s*u-t*(1+r)/2
    Delta = s*u/2-r*t
    eq(A,Matrix([(1+t)/2,-t,h*u]))
    eq(Z,Matrix([(1-3*r)/4-J/2,J,h*(u*(1+r)/2+t*s)]))
    eq(J*A[0]+t*Z[0],Delta)
    # At J<0 meet C+lambda*p = X+v*a+w*b with X at D.
    M = Matrix.hstack(p,-a,-b)
    eq(M.adjugate()*D, M.det()*Matrix([t,-J,Delta])/(h*s))
    eq(det(p,b,a)+t*det(p,b,q), -u*J*det(h*D,b,q))
    eq(det(p,b,a), -h*h*s)
    print("Regular back: positive ray at J>0, edge solve at J<0, opposite denominators at J=0")


if __name__=='__main__':
    flat()
    regular()
