"""Thirteen-face audit. All physical triples below are ordinary Cartesian triples."""
from itertools import product
from sympy import Matrix, Rational as R, symbols, sqrt, cancel, together, simplify
assert __debug__
h,g=sqrt(3)/2,1/sqrt(2)
H=h*h
b,c,k=Matrix([1,0,0]),Matrix([R(1,2),h,0]),Matrix([0,0,1])
D=(b-c/2)/h
t,u,a=symbols('t u a',positive=True)
s=2/t
L,J,m,y,v=symbols('L J m y v',real=True)
co=lambda w:(1-w*w)/(1+w*w)
si=lambda w:2*w/(1+w*w)
cot=lambda w:(1-w*w)/(2*w)
P=lambda w:b/2+co(w)*(c-b/2)+si(w)*h*k
Rim=lambda w:c/2+h*(co(w)*D+si(w)*k)
det=lambda x,y,z:x.cross(y).dot(z)/H
X,Z,j,p=P(t),Rim(s),P(a),Rim(u)
q=L*b+J*c+h*k
M=m*b+y*c+v*h*k
n=c.cross(p)
E=c-p/2

def eq(z):
    for x in z if getattr(z,'is_Matrix',False) else [z]:
        assert cancel(together(x))==0,x


def incidence():
    # A',B',X',x' = U,V,I,j
    links={'U':'VIZCzMj','C':'UZWYByz'}
    fs={'BYX'}
    for center,path in links.items():
        for i,w in enumerate(path):
            seq=center+path[i-1]+w
            fs.add(min(seq,seq[1:]+seq[0],seq[2]+seq[:2]))
    rot={f[i:]+f[:i] for f in fs for i in range(3)}
    edges={f[:2] for f in rot}
    assert len(fs)==13 and len(edges)==39
    assert set(''.join(fs))==set('UVIjZCzMWYByX')
    assert {'zMU','zUC','UCz','UzM','UMj','CZW','CWY','CYB','BYX'}<=rot
    for edge,face in [('CB','UzM'),('jV','UzM'),('Mj','UCz'),('ZW','UCz')]:
        assert set(edge).isdisjoint(face) and (edge in edges or edge[::-1] in edges)
    # At p,M,j a switch can only occur for M=c, p=j, M=b respectively.
    # The first and last may not both occur. A lone switch is impossible.
    for mc,same,mb in product((False,True),repeat=3):
        if mc and mb:
            continue
        options=[(x,y,z) for x,y,z in product((0,1),repeat=3)
                 if x<=mc and y<=same and z<=mb and (x+y+z)%2==0]
        if not mc:
            assert all(x==0 for x,y,z in options)
        if not mb and (not mc or not same):
            assert options==[(0,0,0)]
    print('13 faces on 13 labels. Both stars and BYX suffice for the exit and crossing incidences.')


def hinge():
    eq(H*p.cross(M)-M.dot(n)*E+M.dot(E)*n)
    eq(n.dot(n)-H)
    eq(E.dot(E)-H)
    eq(p.dot(E))
    eq(n.dot(E))
    eq(n.dot(M)-H*si(u)*(m-cot(u)*v))
    # Keep the three actual velocities separate. C moves along -c.
    x,z=Matrix(symbols('x:3')),Matrix(symbols('z:3'))
    C=-symbols('rho')*c
    residual=c.dot(C-x)+p.dot(z-x)+2*(c-p).dot(z-C)
    eq(2*E.dot(z)-(p+c).dot(x)-residual)
    eq(Matrix.hstack(p,E,n).det()**2-H**2)
    # M=c implies j=P(delta)=R(delta).
    jd=P(g)
    eq(jd-Rim(g))
    eq(det(c,jd,q)-si(g)*(L-g/2))
    eq(det(c,p,q)-si(u)*(L-cot(u)))
    eq((q-p/si(u)).subs(L,cot(u))-(J-u/2)*c)
    eq((p-c/2).dot(q.subs(L,cot(u)))-H/si(u))
    cd=co(u)*co(g)+si(u)*si(g)
    sd=si(u)*co(g)-co(u)*si(g)
    eq(jd-c*(1-cd)/2-cd*p-sd*n)
    eq((c-p)-(-p)/2-E)
    # M=c,p=j. Both outer tips have a bar to a regular apex.
    assert jd.dot(b)==jd.dot(c)==b.dot(c)==R(1,2)
    assert simplify((b-(c+jd)/3).dot(b-(c+jd)/3))==R(2,3)
    print('z balance, M=c ray projection and hinge signs pass. det(p,E,n)^2 = 9/16.')


def chart():
    # Winding uses a gap only at c. Check transverse coordinates at b
    # and the side of the beta=S trim by actual independent triples.
    f=(c-b/2)/h
    eq(f.dot(p)-h*(1-co(u))/2)
    eq(k.dot(p)-h*si(u))
    eq(det(Z,c,b)+si(s))
    W=c/2+h*((co(s)*co(g)-si(s)*si(g))*D+(co(s)*si(g)+si(s)*co(g))*k)
    eq(det(Z,c,W)-si(g))
    # The four sides of K, in order. Every other vertex is strictly inside.
    corners=[b,X,Z,c]
    opp=[[-si(s),-si(t)],[-si(t),-si(s)],[-si(s),-si(t)],[-si(t),-si(s)]]
    for i in range(4):
        for delta,goal in zip([2,3],opp[i]):
            eq(det(corners[i],corners[(i+1)%4],corners[(i+delta)%4])-goal)
    eq(-det(X,Z,j)*(1+t*t)*(4+t*t)*(1+a*a)/2-(t-a)*(t*t+4-a*t*(t*t-2)))
    cap=(t*t+4)/(t*(t*t-2))
    eq(cap.diff(t)*(t*(t*t-2))**2-(-t**4-14*t*t+8))
    eq(cap.subs(t,2*sqrt(2))-g)
    eq((c+X)/si(t)-(b+Z)/si(s))
    eq((c+X)/si(t)-(t*b/2+s*c/2+h*k))
    # The two polar cases. Work in the direction of q between copies.
    eq(q+(cot(a)-J)*c-(L-a/2)*b-j/si(a))
    eq(q+(cot(u)-L)*b-(J-u/2)*c-p/si(u))
    eq(det(b,j,c)+si(a))
    eq(det(b,j,X)-si(a)*si(t)*(cot(a)-cot(t)))
    eq(det(c,p,b)-si(u))
    eq(det(c,p,Z)-si(u)*si(s)*(cot(s)-cot(u)))
    eq(det(p,M,q).subs(L,cot(u))-(J-u/2)*det(c,p,M))
    # Determinants at M in the two directions of traversal.
    eq(det(M,j,q)/si(a)-(m-L*v)*(cot(a)-J)+(y-J*v)*(a/2-L))
    eq(det(p,M,q)/si(u)-(y-J*v)*(cot(u)-L)+(m-L*v)*(u/2-J))
    eq(2*(j.dot(Z)-R(1,2))*(1+a*a)*(1+s*s)-3*a*s*(2-a*s))
    eq(2*(p.dot(X)-R(1,2))*(1+u*u)*(1+t*t)-3*u*t*(2-u*t))
    print('Winding side, both projection poles, XZ cap, diagonals and the two M determinants pass.')


def coincident():
    # t=2sqrt(2) forces a=u=g and Z=p=j. Test the only remaining M=X.
    end={t:2*sqrt(2),u:g,a:g}
    T,X0,tip=[vec.subs(end) for vec in [Z,X,j]]
    eq(T-tip)
    eq(T-p.subs(end))
    eq(X0.dot(tip)-R(1,2))
    assert det(tip,X0,b)>0 and det(c,tip,X0)!=0
    assert simplify((tip-X0/2).dot(-tip))==-R(3,4)
    assert simplify(c.dot(X0))==-R(1,3)
    print('Coincident tips: apex sign positive, forbidden hinge product -3/4.')


if __name__=='__main__':
    incidence()
    hinge()
    chart()
    coincident()
