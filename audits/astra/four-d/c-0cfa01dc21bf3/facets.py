"""Cartesian certificates for the 334 reversal, common exit and three-star case."""

from sympy import Matrix, Rational, cancel, eye, factor, sqrt, symbols, together

a,ey,k = eye(3).columnspace()
h,half = sqrt(3)/2,Rational(1,2)
b = a/2+h*ey
zero = 0*a
H = sqrt(6)/3


def eq(x,y):
    val = x-y
    for e in (list(val) if isinstance(val,Matrix) else [val]):
        assert cancel(together(e)) == 0, factor(e)


def det(a,b,c):
    return a.cross(b).dot(c)


def trig(t):
    return (t*t-1)/(t*t+1),2*t/(t*t+1)


def row(*parts):
    return Matrix.vstack(*parts).T


def flat():
    # Take independent components. Impose the two remaining W equations
    # only after imposing W.q = 1/2.
    J,D,r,s,t = symbols('J D r s t',real=True)
    i,f = a-b,-(a+b)/(2*h)
    p = a/2-r*(b-a/2)+h*s*k
    q = b-a
    W = b+J*(a+b)+h*D*k
    eq(W.dot(q),half)
    eq(4*(W.dot(W)-1),3*(D*D+4*J*(1+J)))
    eq(4*(W.dot(p)-half),3*s*D-1-3*r+3*(1-r)*J)
    A = 1+r+(1+3*r)*J
    eq(-2*J*p+(1+r)*W,A*b+h*((1+r)*D-2*J*s)*k)
    n,w = p.cross(W),W.cross(q)
    eq(n.dot(k),h*A/2)
    eq(n.dot(a),-h*h*(r*D+s*(1+J)))
    eq(w,-D*(a+b)/2+h*(1+2*J)*k)
    # If w.k < 0, this positive combination eliminates the vertical.
    horiz = n.dot(k)*w-w.dot(k)*n
    eq(horiz.dot(k),0)
    eq(horiz.dot(2*a-b)*(1+J),horiz.dot(a)*(2+3*J))
    eq(A.subs(J,-Rational(2,3)),Rational(1,3)-r)
    print("Flat W: both constraint residuals, strict piercing and horizontal separation pass")

    c,d = trig(t)
    ct,st = (c+2*sqrt(2)*d)/3,(d-2*sqrt(2)*c)/3
    j = i/2+h*(f*c+k*d)
    l = i/2+h*(f*ct+k*st)
    x = b+j
    eq(i.cross(k),f)
    eq(det(i,j,l),H*h)
    eq(j.dot(l),half)
    eq((x-a).cross(b-a),h*(d*f-c*k))
    eq(i*Rational(5,4)-j, h*h*i-h*(f*c+k*d))
    eq(l.cross(i),h*(ct*k-st*f))
    eq(i.cross(-b),-h*k)
    # Projection geometry in the last quadrant.
    m = a.cross(p)/h
    lam,mu = symbols('lam mu')
    M = lam*(a+p)+mu*m
    eq((p-a).cross(M-a), (1-2*lam)*h*m+mu*(a+p)/(2*h)
       + mu*(r*r+s*s-1)*h*a)
    eq(m.dot(x),-h*(s*(1-c)/2+r*d))
    eq((a-p).dot(x),3*(1+r)*(1-c)/8-h*h*s*d)
    eq((a-p).dot(x).subs(t,0),3*(1+r)/4)

    # Derive the coefficient restrictions from the Gram matrix of the little triangle.
    P = Matrix.hstack(i,j,l)
    gram = (P.T*P).applyfunc(cancel)
    eq(gram,(eye(3)+Matrix.ones(3,3))/2)
    u,v,w = symbols('u v w')
    I,A,L = gram*Matrix([u,v,w])
    eq(4*I-2*A,3*u+w)
    eq(4*L-2*A,u+3*w)
    eq(3*A-I-L,2*v)
    # Normals at x and N test the same oriented triangles as at B.
    eq(P.T*(j.cross(l)), Matrix([H*h,0,0]))
    eq(P.T*(i.cross(j)), Matrix([0,0,H*h]))
    eq(P.T*(l.cross(i)), Matrix([0,H*h,0]))
    nx = (M-a).cross(x-a)
    eq(nx.dot(j),nx.dot(i))
    eq(nx.dot(P*Matrix([u,v,w])),nx.dot(i)*(A+u/2)+nx.dot(l-i/2)*w)
    print("Flat xN: right-handed frame, signed normals, final quadrant and Gram cuts pass")


def apex(v,w,side):
    norm = v.cross(w)/h
    z = (v+w)/3+side*H*norm
    for point in (zero,v,w):
        eq((z-point).dot(z-point),1)
    return z


def exits():
    W = a-b
    p = apex(a,W,-1)
    assert det(a,p,W)>0
    eq(b.dot(p),0)
    eq(Matrix.hstack(a,p,W).T*(a-W/2), Matrix([3,1,0])/4)
    mu = symbols('mu')
    UA = a/2+mu*(p-a/2)
    eq((a+p).dot(2*W-UA), (5-3*mu)/4)
    eq((W-2*a).dot(UA), (mu-3)/4)
    for sign in (-1,1):
        tip = apex(a,b,sign)
        i,e = b-a,-a
        eq(det(i,e,tip-a),sign*h*H)
        eq(det(i,tip-a,e),-sign*h*H)
        eq(e.cross(i),-h*k)
        eq((e-i/2).dot(e),Rational(3,4))
    print("Uniform: z=W gives mu <= 5/3 and mu >= 3. Both exceptional signs checked")


def final():
    p = a-b
    W,N = apex(a,p,-1),apex(b,-p,1)
    assert W.dot(k)>0 and N.dot(k)>0
    eq(a.cross(p),-h*k)
    eq((-a).cross(p-a),h*k)
    eq(a.cross(b),h*k)
    eq(b.cross(a),-h*k)
    # Use the same physical face from its two corners.
    n = p.cross(W)
    eq((W-p).cross(-p),n)  # Z,W,C in cyclic order
    eq(n.dot(a),-1/sqrt(2))
    eq(n.dot(p),0)
    f = (4*a-2*p)/3
    eq(f.dot(a),1)
    eq(f.dot(p),0)
    bars = Matrix.vstack(row(a,-a,zero),row(p,zero,-p),row(zero,b,-b))
    weights = bars.T.gauss_jordan_solve(row(f,-2*f,f).T*3)[0]
    eq(weights,Matrix([4,-2,-4]))
    # Impose horizontality, A' parallel to p and the two saturated signs.
    kernel = Matrix.vstack(bars,row(k,zero,zero),row(zero,k,zero),row(zero,zero,k),
                           row(zero,f,zero),row(n,zero,zero),row(zero,zero,n)).nullspace()
    assert len(kernel)==1
    w = Matrix.vstack(-p,-p,-p)
    assert Matrix.hstack(kernel[0],w).rank()==1
    eq(b.dot(-p),half)
    d,e,l = -b,N-b,-a
    spokes = Matrix.hstack(d,e,l)
    normals = Matrix.hstack(d.cross(e),e.cross(l),l.cross(d))
    eq(normals.T*spokes,Matrix([[0,0,1],[1,0,0],[0,1,0]])/sqrt(2))
    eq(spokes.T*b,Matrix([-1,-half,-half]))
    print("Three stars: CZW on (a,p) = (-sqrt(2)/2,0), bar weights",list(weights))
    print("Motion dimension 1. C product +1/2, B generators -1, -1/2, -1/2")


flat()
exits()
final()
