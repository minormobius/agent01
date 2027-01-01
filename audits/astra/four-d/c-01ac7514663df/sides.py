"""Independent side-contact tests in the orthonormal B,f,k frame."""
from middle import a as B, b as C, k, f, h, half, zero, eq, det, row, fan
from sympy import Matrix, Rational, sqrt, symbols, linsolve

H = sqrt(6)/3
co,si = Rational(1,3),2*sqrt(2)/3
i,e = -B,C-B
a,b = -C,B-C
D = (B-C/2)/h
t,v = symbols('t v',positive=True)
c,s = fan(t)
d,j = fan(2/t)


def P(ct,st):
    return B/2+h*(f*ct+k*st)


def R(ct,st):
    return C/2+h*(D*ct+k*st)


X,Z = P(c,s),R(d,j)


def double():
    W = (B+C)/3+H*k
    eq(det(b,W-C,a),h*H)
    eq((a-b/2).dot(b),0)
    eq((a-(a-b)/2).dot(b),Rational(3,4))
    eq(i.cross(e),-h*k)
    eq(e.cross(i),h*k)
    eq(det(e,W-B,i),-h*H)
    eq(det(i,W-B,e),h*H)
    # With N=C the two hinge ends give nonpositive products.
    # Vanishing C would force equality at both ends. Check all four
    # horizontal components are then zero by an explicit minor.
    end = Matrix.vstack(row(a+b,zero),row(zero,a+b),row(b,zero),row(zero,a))
    assert end[:,[0,1,3,4]].rank()==4
    eq((a+b).dot(b),Rational(3,2))
    # Solve BC, BY, CY directly. Positive height is measured along k.
    tau,r,w,u,z = symbols('tau r w u z')
    VB,VC,VY = r*B,tau*b,w*B+u*f+z*k
    system = [b.dot(VB-VC),B.dot(VY-VB),C.dot(VY-VC)]
    sol, = linsolve(system,(r,w,u))
    eq(Matrix(sol),Matrix([2*tau,2*tau,-3*tau/(2*h)]))
    Y = VY.subs(dict(zip((r,w,u),sol)))
    eq((W-C).cross(-C).dot(Y),h*(9*H*tau-z)/3)
    eq(i.cross(X-B).dot(Y),-3*s*tau/2-h*z*c)
    cot_min = 1/(6*h*H)
    eq(cot_min**2/(1+cot_min**2),Rational(1,19))
    eq(e.dot(B/2+h*f),half)
    print("Double: By end rank 4, tip product 3/2, 0 <= height <= 9 H tau, cosine <= -1/sqrt(19)")


def five():
    # Solve for C and C+Z in the three actual oriented normal columns.
    unit = Matrix.hstack(B.cross(X),X.cross(Z),Z.cross(C))/h
    eq(unit.det(),4*sqrt(3)*t**2/((1+t*t)*(4+t*t)))
    reps = unit.inv()*Matrix.hstack(C,C+Z)
    eq(12*t*reps/sqrt(3),Matrix([
        [-(t*t+4),-3*(t*t+4)],
        [-3*t*t,-3*(t*t-2)],
        [2*(t*t-2),-6]]))
    # Negative turn relative to the D,k frame at C.
    W = R(d*co+j*si,j*co-d*si)
    eq(det(-C,Z-C,W-C),-h*H)
    w = C+Z
    n3,n4 = Z.cross(C)/h,(Z-C).cross(W-C)/h
    eq(3*n4+n3,2*H*w)
    eq(Matrix.hstack(C,C-Z,C-W).T*w, Matrix([3,0,1])/2)
    bars = Matrix.vstack(row(-C,C,zero),row(-Z,zero,Z),row(zero,Z-C,C-Z))
    eq(Matrix([[2,2,1]])*bars,row(-2*w,w,w))
    eq(det(C,Z,n3),-h)
    print("Five faces: invertible fan, t^2=2 included, weights 3:1 on Z normals and 2,2,1 on bars")


def tips():
    X0,Z0,z = P(-co,si),R(-co,si),C-B
    M = X0+z
    eq(X0.dot(z),-half)
    eq(M.dot(M),1)
    eq(det(B,X0,Z0),-h*H)
    eq(det(B,X0,M),-h*H)
    eq(det(C,z,X0),h*H)
    N = P(1-2*co*co,2*co*si)
    eq(N.dot(X0),half)
    eq(det(N-B,i,k)/h,Rational(7,9))
    eq(det(i,e,k)/h,-1)
    # Vertices A', B, C, y, z. There is no bar from A' to B.
    def bar(u,v,p):
        q = [zero]*5
        q[u],q[v] = p,-p
        return row(*q)
    R5 = Matrix.vstack(bar(0,2,C),bar(2,3,C),bar(0,4,z),bar(4,3,z),bar(3,1,B))
    weights, = linsolve((R5.T,bar(0,1,B).T))
    assert tuple(weights)==(1,1,-1,-1,1)
    # A' and B must now vanish by opposite signs. C vanishes by CA'.
    # Impose the opposed Cz signs at z on the last two velocities.
    # The five bars used for the identity alone leave a second mode.
    # The additional Cz bar is available on the patch.
    base = Matrix.vstack(R5[:,9:],row(zero,k))
    assert len(base.nullspace())==2
    rem = Matrix.vstack(base,bar(2,4,B)[:,9:])
    line, = rem.nullspace()
    assert Matrix.hstack(line,Matrix.vstack(k,zero)).rank()==1
    print("Flat tips: actual bar weights",tuple(weights),"last free component vertical at y, signs -1 and 7/9")


def mixed():
    ca,sa = fan(v)
    x = P(ca,sa)
    M = P(ca*co-sa*si,sa*co+ca*si)
    eq(det(B,M,x),-h*H)
    eq(det(B,X,Z),-h*h*j)
    W = R(d*co-j*si,j*co+d*si)
    eq(det(a,Z-C,W-C),h*H)
    lower = P(co,-si)
    eq(lower,(B+C)/3-H*k)
    eq((lower-C).dot(lower-C),1)
    eq((X-x).dot(X-x),2*h*h*(1-c*ca-s*sa))
    eq(2*h*h*(1-co),1)
    # Diameter cost for the short arc through C. If q=2pi-v
    # and q+T<delta, then 0<q,T<q+T<pi, where chord is increasing.
    print("Mixed: positive W turn, negative B,M,x orientation, M=C lower apex and unit chord")


double()
five()
tips()
mixed()
