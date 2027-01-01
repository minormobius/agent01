"""Cartesian checks at both shut joins, the BC bar and the primed equality."""
from sympy import Matrix, Rational, cancel, eye, factor, linsolve, sqrt, symbols, together

B,f,k = eye(3).columnspace()
h,H = sqrt(3)/2,sqrt(6)/3
C = B/2+h*f
D = (B-C/2)/h
i,e = -B,C-B
a,b = -C,B-C
zero = B*0
half = Rational(1,2)
t,v,w = symbols('t v w',positive=True)


def eq(x,y):
    diff=x-y
    for z in list(diff) if isinstance(diff,Matrix) else [diff]:
        assert cancel(together(z))==0, factor(z)


def det(x,y,z):
    return x.cross(y).dot(z)


def trig(q):
    return (1-q*q)/(1+q*q),2*q/(1+q*q)


def P(c,s):
    return B/2+h*(c*f+s*k)


def R(c,s):
    return C/2+h*(c*D+s*k)


def row(*vs):
    return Matrix.vstack(*vs).T


c,s = trig(t)
d,u = trig(2/t)
X,Z = P(c,s),R(d,u)
L,n = X-B,B.cross(X)/h


def repeated():
    # Represent a,q locally by B,C. Intersect the apex edge from the
    # lower tip with the plane through the other tip by a direct solve.
    aa,q = B,C
    normal = q.cross(aa)
    for sign in (1,-1):
        apex = (aa+q)/3+sign*H*k
        hit = Matrix.hstack(apex-q,q,q-aa).inv()*(sign*k)
        eq(hit,Matrix([3,1,1])/sqrt(6))
        for p,w,first in [(q,apex,False),(apex,q,True)]:
            eps = det(aa,p,w)/(h*H)
            eq(eps,sign if not first else -sign)
            # Tip with the actual rim edge must be higher toward the apex.
            direction = (1 if first else -1)*sign*k
            eq(normal.dot(direction),h*eps)
    eq((q-aa/2).dot(aa),0)
    eq((q-aa/2).dot(q),Rational(3,4))
    print("Two joins x two apex signs: centroid solve (3,1,1)/sqrt(6), end products 0 and 3/4")


def spoke():
    ca,sa = trig(w)
    cv,sv = trig(v)
    x = P(ca,sa)
    y = B+e/2+h*(cv*(-h*B-f/2)+sv*k)
    U = y-B
    lam,mu = symbols('lam mu')
    V = lam*i+mu*L
    eq(det(e,i,V),h*h*mu*s)
    eq(det(i,x-B,V),-h*h*mu*(s*ca-c*sa))
    eq(det(U,e,i),det(a,b,y-C))
    eq(det(a,b,y-C),h*h*sv)
    eq(i.dot(e),half)
    eq(a.dot(b),half)
    eq(det(U,e,V),h*h*(sv*(lam+mu*(1-c)/2)-mu*cv*s))
    eq(e.dot(V),lam/2+mu*(1+3*c)/4)
    eq((i-L/2).dot(V),3*lam/4)
    eq(i.cross(L),-h*n)
    eq((y-R(*trig(2/v))).dot(y-R(*trig(2/v))),1)
    # Acute test: eliminate the three bars without fixing ratios.
    r,cb,g,bf,yf,hb,hy = symbols('r cb g bf yf hb hy')
    VB,VC,VY = r*B+bf*f+hb*k,-cb*C,g*B+yf*f+hy*k
    bars = [e.dot(VB-VC),B.dot(VB-VY),C.dot(VC-VY)]
    sol, = linsolve(bars,(g,bf,yf))
    eq(Matrix(sol),Matrix([r,(r-cb)/(2*h),-(2*cb+r)/(2*h)]))
    for vec,fp,zp in [(VB,bf,hb),(VY,yf,hy)]:
        eq(e.cross(i).dot(vec),h*zp)
        eq(i.cross(L).dot(vec),h*(s*fp-c*zp))
    eq(sol[1]+sol[2],-3*cb/(2*h))
    print("BC inward factors 1/2, 1/2. Acute horizontal sum -3c/(2h). Both lambda bounds pass")


def balance():
    # M=B. Instead of bounding sin T, express B plus half the fourth
    # unit normal in the unit normal basis of the front fan.
    z = (B+C)/3+H*k
    eq(z,R(Rational(1,3),H/h))
    normals = Matrix.hstack(B.cross(X),X.cross(Z),Z.cross(C))/h
    J = z.cross(B)
    coeff = -6*t*normals.inv()*(B+J/(2*h))
    eq(coeff,Matrix([sqrt(3)*(t*t-2)-t+2*sqrt(2),
                     3*sqrt(3)+sqrt(2)*(t*t-1)+t,
                     (sqrt(3)-sqrt(2))*t*t-t+sqrt(3)+sqrt(2)]))
    assert 2*sqrt(2)-sqrt(3)-1>0 and 2*sqrt(3)-1>0
    eq(1-4*(sqrt(3)-sqrt(2))*(sqrt(3)+sqrt(2)),-3)
    # Compare B at A' with five raw face products on the ACz bar kernel.
    L,K = C.cross(z),(-C).cross(B-C)
    bars = Matrix.vstack(row(C,-C,zero),row(z,zero,-z),row(zero,C-z,z-C))
    kernel = Matrix.hstack(*bars.nullspace())
    rows = Matrix.vstack(row(L,zero,zero),row(zero,L,zero),row(zero,zero,L),
                         row(zero,K,zero),row(zero,zero,J))
    weights, = linsolve(((rows*kernel).T,(row(B,zero,zero)*kernel).T))
    assert all(v>0 for v in weights)
    print("M=B: all three new coefficients positive for t>=1, ACz weights",weights)


def equality():
    rho,sigma = symbols('rho sigma')
    dA = -rho*B-sigma*X
    cb,sb = trig(w)
    z = R(cb,sb)
    eq(det(X,Z,dA),h*h*rho*u)
    eq(det(Z,C,dA),h*h*(rho*u+sigma*s))
    eq(det(C,z,dA),h*h*(-rho*sb+sigma*s*(cb-t*sb/2)))
    eq(t/2-d/u,1/u)
    eq(X-s*B/u,s*Z/u-C)
    eq((Z-C/2).dot(X-s*B/u),3*s/(4*u))
    eq((X-B/2).dot(dA),-3*sigma/4)
    eq(n.dot(z),h*(c*sb-s*(1-cb)/2))
    eq(B.dot(z),(1+3*cb)/4)
    eq(cb-t*sb/2,(1-w*w-t*w)/(1+w*w))
    assert 1/sqrt(5)>Rational(1,3)
    M = Matrix(symbols('m0:3'))
    eq(det(M,X,dA),rho*h*n.dot(M))
    eq(det(z,M,-X),det(X,M,z))
    eq((B-X/2).cross(-n)/h,X)
    print("sigma<0 forces product 3 sin(T)/(4 sin(S)) after rescaling. sigma>0 gives beta<=S/2")


if __name__=='__main__':
    repeated()
    spoke()
    balance()
    equality()
