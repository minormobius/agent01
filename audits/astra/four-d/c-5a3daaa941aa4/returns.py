"""Return, last-tip and independent-bearing tests. Basis b,c,hk."""
from sympy import Matrix, Rational as R, symbols, sqrt, cancel
from front import trig
assert __debug__
r, H = R(1,2),R(3,4)
b,c,k=Matrix.eye(3).columnspace()
metric=Matrix([[1,r,0],[r,1,0],[0,0,H]])
dot=lambda x,y: x.dot(metric*y)
det=lambda x,y,z: x.cross(y).dot(z)
cross=lambda x,y: H*metric.inv()*x.cross(y)
D=b-c/2  # h times the inward unit direction

def check(expr):
    for item in expr if getattr(expr,'is_Matrix',False) else [expr]:
        assert cancel(item)==0, item

def around_b(co,si):
    return b/2+(c-b/2)*co+k*si

def around_c(co,si):
    return c/2+D*co+k*si

def transverse():
    s,a,q=symbols('s a q',positive=True)
    T,St=trig(2/s)
    S,Ss=trig(s)
    X,Z=around_b(T,St),around_c(S,Ss)
    # y up. Intersect the yB and yC rays with the X,Z sector.
    ray=(1-S)*X/2-T*Z
    check(ray[1])
    check(ray[0]-((1-S)-T*(1+3*S))/4)
    check(ray[2]-(1-S)*St/2+T*Ss)
    check(k+(s**4-s*s+4)*c/(4*s*(1+s*s))-
          (s*s-1)*(s*s+4)*X/(4*s*(1+s*s))-Z/s)
    check(det(-c,X,Z)-St)
    check(det(b,X,Z)+Ss)
    # beta = pi/2. Solve hD + r z = u b + v X.
    z=c/2+k
    v=1/(St-2*T)
    check(D+St*v*z-(H+St*v/4-v/2)*b-v*X)
    check(det(b,z,X)-(St-2*T)/2)
    check(dot(-c-(z-c)/2,-k)-H/2)
    # Negative sine. Test yN for common bearing and yC for a free one.
    co,sigma=trig(q)
    p=-co
    z=around_c(-p,-sigma)
    hd=cross(z,c)
    check(hd-sigma*D+p*k)
    C,Sg=trig(-a)
    j=around_b(C,Sg)
    sd=2*sqrt(2)/3
    cp,sp=C/3-Sg*sd,Sg/3+C*sd
    N=around_b(cp,sp)
    t=(p*C-sigma*Sg/2)/sd
    y=(p*cp-sigma*sp/2)/sd
    check(hd+t*N-(H*sigma+(t-y)/2)*b-y*j)
    check(det(b,j,N)-sd)
    V=-p/Sg
    check(hd+(sigma/2+V*C)*c-(sigma-p*a/2)*b-V*j)
    # N=C and p=0. The other crossing is strict.
    J=around_b(R(1,3),-sd)
    check(3*J-D-3*(1-sd)*c/2-3*sd*(c/2-k))
    assert det(J,c,c/2-k)!=0 and 0<sd<1
    print('Transverse equations pass: two returns, beta = pi/2, yN, yC and N=C with p=0.')


def motion():
    U,V=symbols('U V')
    x=symbols('x',positive=True)
    co,sigma=trig(x)
    p=-co
    z=around_c(-p,-sigma)
    v=U*(b-c)-V*c-k
    ra,rb=-dot(c,v),dot(b-c,v)
    check(2*ra-U-2*V)
    check(2*rb-2*U-V)
    check((dot(z-c,v)-ra/2-H/sigma).subs(U,-p/sigma))
    # H_z identity modulo the two bars, valid at zero relative speed.
    a,w=[Matrix(symbols(name+':3')) for name in 'aw']
    test=dot(-z-(c-z)/2,w)
    check(test+dot(z,a)-dot(z-c,v)/2+dot(z,w-a)-dot(z-c,w-v)/2)
    # M coordinate u. Retain w as the signed transverse coefficient.
    u,t=symbols('u t')
    hd=cross(z,c)
    M=u*c+(1-u)*z/2+t*hd
    check(dot(M,M)-R(1,4)-H*(u*u+t*t))
    check(dot(M,z)-r)
    Q,rA=dot(z,a),-dot(c,a)
    check(H*det(z,M,a)-u*dot(hd,a)-t*(Q/2+rA))
    check(H*det(M,hd,a)-(1+3*u)*Q/4-rA/2)
    # Early-bearing estimates and the front test.
    tau=symbols('tau',real=True)
    ct,st=trig(tau)
    j=around_b(ct,st)
    A=dot(c,j)
    check(dot(z,j)-A/2+p*(1-A)/2+H*sigma*st)
    check(dot(hd,j)-sigma*(1-A)/2+H*p*st)
    check(Q-(a[1]/2+(1-3*p)*a[0]/4-H*sigma*a[2]))
    check(det(b,j,a)-ct*a[2]+st*a[1])
    check(det(c,z,a)-p*a[2]+sigma*a[0])
    print('Cz directional sign, both M normal expressions and the early-bearing formulas pass.')


def bounds():
    # When q >= 0 solve the two middle tests for U=-F, V>=2F.
    s,q,F,V=symbols('s q F V')
    L=2*s*s-1
    P0=(1+2*s*q)/L
    for sign in [-1,1]:
        # Median coordinates, middle vectors scaled along axes by positive factors.
        tip=Matrix([1,-sign*L,2*s])
        W=Matrix([-q,0,1])
        vel=Matrix([V-F,-F-V,-1])
        check(sign*det(tip,W,vel)-L*(q-V+F+sign*P0*(F+V)))
    upper=[]
    for lo,hi,cap in [(None,'2.2','.71'),('2.2','2.6','.56'),('2.6','3.2','.40')]:
        a,t=R(hi),R(cap)
        if lo:
            left=R(lo)
            assert left**2-t*left>1
            assert 3*(2*left-t)**2<(1+t*t)*(1+left*left)**2
        else:
            assert t*t>r
        j=P0.subs({s:a,q:t})
        limit=t/(1+3*j)
        # Endpoints of the F interval maximize a linear function.
        flat=2*t/(1+j)
        assert limit<R('.30') and flat<R('.97')
        upper.append(max(flat,3*limit))
        print('s through',hi,'F <=',limit,'2h r_A <=',upper[-1],'p=0 <=',flat,'(tau=1)')
    assert (2*a*a-1)**2>3*(1+a*a)**2
    assert (a*a-4)/(4*a)<r and (a*a-2)/(a*a+4)<R('.58')
    assert 3*R('.30')/(4*(1+R('.95')))<R('.12')
    check(1+(s*s-2)/(s*s+4)-6*s/(s*s+4)-2*(s*s-3*s+1)/(s*s+4))
    sl=R('2.6')
    assert sl<(3+sqrt(5))/2
    amin=(sl**2-2)/(sl**2+4)
    lower=3*amin/(2-amin)
    assert upper[-1]<R('.78')<R('.84')<lower
    print('At coincident bearings on the last range:',upper[-1],'< .78 < .84 <',lower)


def split():
    a=symbols('a',positive=True)
    co,si=trig(-a)
    j=around_b(co,si)
    z=c/2-k
    A,B,E=(1+3*co+2*si)/4,-si,(1-co)/2
    check(j-A*c-B*z-E*D)
    check(j-2*A*b-B*z-(E-2*A)*D)
    check(det(z,b,j)-E/2+A)
    check(det(j,c,z)+E)
    check(3*E-(2-B-2*A))
    l=symbols('l')
    check(12*(l*l+H*((2-l)/3)**2-1)-(13*l*l-4*l-8))
    B=(2+6*sqrt(3))/13
    assert R('.95')<B<1
    w2=(1-B)/(4*H*(1+B))
    assert 1-w2>R('.99')**2
    bound=(2/R('1.97')-R(1,4))*R('.97')
    assert bound<H
    print('p=0: both strict rays pass. At A0=0, B0 =',B,'and h^2 would have to be <=',bound,'< 3/4.')


if __name__=='__main__':
    transverse()
    motion()
    bounds()
    split()
