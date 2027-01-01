"""Independent exact check at t = sqrt(2)."""
from sympy import Matrix, Rational as R, Poly, symbols, sqrt, cancel
from front import zero, g, h, r, k, trig
assert __debug__
b=Matrix([1,0,0])
c=Matrix([r,h,0])
X=(2*b-c+2*sqrt(2)*h*k)/3
Z=(2*c-b+2*sqrt(2)*h*k)/3
d=-X
e=(b-(X+c)/2)/g

def negative():
    n1,n2,n3 = b.cross(X),X.cross(Z),Z.cross(c)
    zero(4*sqrt(2)*h**2*b+3*(n2+n3))
    zero(4*sqrt(2)*h**2*c+3*(n1+n2))
    zero(c.cross(e)-d)
    assert n3.dot(d)>0
    u,v=symbols('u v',positive=True)
    co,si=trig(-u)
    p=co*b+(1-co)*c/2+si*h*k
    co,si=trig(-v)
    j=co*c+(1-co)*b/2+si*h*k
    P,J,D=p.dot(d),j.dot(d),p.dot(j)
    T=p.cross(j).dot(d)
    zero(D-r-3*u*v*(2-u*v)/(2*(1+u**2)*(1+v**2)))
    # Map the rectangle [1,sqrt(2)] x [0,1/sqrt(2)] to the positive
    # quadrant. Check polynomial coefficients including both far edges
    # by continuity. Only positive denominators are cleared.
    a,z=symbols('a z',nonnegative=True)
    def bound(f):
        poly=cancel(f*(1+u*u)**2*(1+v*v)**2)
        assert poly.is_polynomial(u,v) and max(Poly(poly,u,v).degree_list())<=4
        val=sum(q*(1+sqrt(2)*a)**i*(1+a)**(4-i)*(g*z)**j*(1+z)**(4-j)
                for (i,j),q in Poly(poly,u,v).terms())
        cert=Poly(val,a,z)
        assert all(x>=0 for x in cert.coeffs()),cert
    for f in [P-g,r-J,D-r-2*J/3,g/3-T,D*P-J-(5*g/6-r),P-D*J-(D*P-J)]:
        bound(f)
    example={u:sqrt(2),v:0}
    lhs=(D*P-J).subs(example).simplify()
    printed=(g-(1-2*g/3)*J).subs(example).simplify()
    assert lhs==R(5,12)<printed==g
    assert 5*g/6-r>R(1,12)
    print('strict334 §3, u=sqrt(2), v=0: DP-J =',lhs,'< printed RHS',printed)
    print('Correct g to g/2 in that RHS. Both products >= 5g/6-1/2 > 1/12 and T0 <= g/3 on the whole rectangle.')


def velocities():
    # Coordinates at C, lower W. Use the two balance equality conditions
    # and the actual bars. There is no bar between A' and B.
    A,B=Matrix([h,-r,0]),Matrix([h,r,0])
    L,Rt=Matrix([h/3,-r,sqrt(6)/3]),Matrix([h/3,r,sqrt(6)/3])
    W=Matrix([5*sqrt(3)/9,0,sqrt(6)/9])
    rows=[]
    v=Matrix(symbols('v:15'))
    vc=Matrix(v[:3])
    for i,(o,t) in enumerate([(A,L),(B,Rt)]):
        vo,vt=Matrix(v[3+6*i:6+6*i]),Matrix(v[6+6*i:9+6*i])
        ab=(B if i==0 else A)-o
        x=(2*ab+o+(-1)**i*2*sqrt(2)*h*k)/3
        n=o.cross(t)
        m=t.cross(W)
        assert n.dot(m)==-R(7,12) and (-1)**i*m.dot(-o)==sqrt(2)/3
        rows.extend([o.dot(vo-vc),t.dot(vt-vc),(t-o).dot(vt-vo)])
        rows.extend([n.dot(vc),n.dot(vt),m.dot(vc),m.dot(vt),n.dot(vo),ab.cross(x).dot(vo)])
    assert Matrix(rows).jacobian(v).rank()==15
    # Upper W, variables are the five independent velocities, even at
    # coincident positions. Remove only bar and normal equalities.
    A,B=Matrix([g,-r,-r]),Matrix([g,r,-r])
    Y,Z0=B+k,A+k
    va,vb,vy,vz=[Matrix(v[i:i+3]) for i in (3,6,9,12)]
    rows=[]
    signs=[]
    for sign,o,t,vo,vt in [(1,B,Y,vb,vy),(-1,A,Z0,va,vz)]:
        n=sign*t.cross(o)
        rows += [n.dot(vc),n.dot(vo),o.dot(vo-vc),t.dot(vt-vc),k.dot(vt-vo)]
        mid=sign*k.cross(2*g*b-o)
        signs.extend([mid.dot(vo),-n.dot(vt)])
    base=Matrix(rows).jacobian(v)
    yz=(Y-Z0).dot(vy-vz)
    # The yz row is a strictly signed combination modulo the other rows.
    # Find the multipliers and check what vanishes if yz is present.
    signmat=Matrix(signs).jacobian(v)
    assert base.rank()==10
    restricted=Matrix.hstack(*base.nullspace())
    weights=(signmat*restricted).T.gauss_jordan_solve(-restricted.T*Matrix([yz]).jacobian(v).T)[0]
    assert all(x>0 for x in weights)
    allrows=base.col_join(signmat)
    assert allrows.nullspace()==[Matrix.vstack(k,k,k,k,k)]
    assert Y.cross(Z0).dot(k)<0
    print('Lower W: rank 15. Upper W: -yz on four nonnegative rows has weights',list(weights))
    print('Only common translation survives. Cyz selects -w.')


def exits():
    A,B=Matrix([g,-r,-r]),Matrix([g,r,-r])
    Y,Z0=B+k,A+k
    n=Y.cross(B)
    def inside(offset,edge,t1,t2):
        mat=Matrix.hstack(-edge,t1,t2)
        coeff=mat.inv()*offset
        assert all(x>0 for x in coeff)
        return list(coeff)
    rays=[inside(n,Z0-Y,k-Y,-Y),inside(-n,B,A,Z0)]
    # x=-w gives the limiting equilateral common neighbor C.
    assert (-k-B).dot(Y-B)==-r and -k-B+Y==Matrix.zeros(3,1)
    # x=0. Solve on N-B for both solutions.
    from sympy import solve
    coords=symbols('x y z')
    f=Matrix(coords)
    roots=solve([f.dot(f)-1,f.dot(k)-r,f.dot(-B)-r],coords)
    assert len(roots)==2
    for root in roots:
        N=B+Matrix(root)
        if root[0]<0:
            rays.append(inside(-n,N-Y,-Y,B-Y))
        else:
            assert (-B).cross(N-B).dot(-k)<0
    print('Symmetric exits: three interior ray solutions',rays,'and a wrong-sign BxN.')


if __name__=='__main__':
    negative()
    velocities()
    exits()
