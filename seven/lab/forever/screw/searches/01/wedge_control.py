"""Independent interval replay of the four-site test at 07, plus hinge controls."""
from chain_force import Box, P as SOURCE, F, sub, dot, cross, times


def det(x,y,z):
    return dot(cross(x,y),z)


def cof(x,a,b,c):
    w=det(a,b,c)
    assert w.lo>0 or w.hi<0
    rec=Box(1/w.hi,1/w.lo)
    return rec*det(x,b,c),rec*det(a,x,c),rec*det(a,b,x)


def check():
    radius=F(1,1500)
    sign=-1  # Reversed choice of ambient orientation.

    def point(i):
        return tuple(Box(x-radius,x+radius) for x in SOURCE[i%8])
    X=[point(i) for i in range(-2,7)]
    for i in range(6):
        chord=sub(X[i],X[i+3])
        val=dot(chord,chord)
        assert val.lo>0 and (val.hi<1 or val.lo>1)
    _,_,C,T,D,P,A,R,B=X
    def cr(x,y):return times(sign,cross(x,y))

    c,t,p,a=[sub(x,D) for x in (C,T,P,A)]
    z=sub(A,P)
    assert dot(sub(P,C),sub(P,C)).hi<F(3,2)

    n,l,k=cr(c,t),cr(t,p),cr(p,a)
    h,j=cr(sub(R,P),z),cr(sub(R,A),sub(B,A))
    u=cof(p,t,n,l);v=cof(t,p,k,h);y=cof(z,p,k,h);r=cof(z,a,k,j)
    assert u[1].hi<0 and u[2].hi<0 and r[1].lo>0 and r[2].lo>0
    m=F(5,1000)
    assert (v[1]+m*y[1]).hi<0 and (v[2]+m*y[2]).hi<0
    g=sub(sub(times(v[0]+m*y[0]-1,p),times(F(1,2),t)),times(m*r[0],a))
    den=det(n,l,g)
    assert den.lo>0 or den.hi<0
    w=dot(sub(A,C),sub(A,C))
    assert w.lo>F(67,100) and w.hi<F(9,10)
    for b in (cross(l,g),cross(g,n),cross(n,l)):
        if den.hi<0:b=times(-1,b)
        assert dot(k,b).lo>0 and dot(cr(p,c),b).lo>0
        assert dot(c,b).hi<0<dot(a,b).lo
        assert all((F(-35,100)*dot(t,b)+i*dot(cross(a,c),b)).lo>0 for i in (-1,1))
    print("07 passes the four-site test at radius 1/1500")


def slices():
    # Unit hinges. Coordinates are (s along the first crease, x inward, y height).
    # The first planes have heights +/-2*t*x. The second crease runs from
    # (0,sign*r,0) in direction (cos,sin,0), with slopes +/-t transversely.
    for k in (64,1024,65536):
        t=F(1,k)
        r=t*t
        cos=(1-t*t)/(1+t*t)
        sin=2*t/(1+t*t)
        assert cos*cos+sin*sin==1
        s=4*r
        for sign in (1,-1):
            offset=sign*r+s*sin/cos
            assert sign*offset>0
            # On this slice, the higher plane of hinge 1 minus that of hinge 2.
            def difference(x):
                u=cos*s+sin*(x-sign*r)
                w=cos*(x-sign*r)-sin*s
                # Both points in their unit triangles. At axial coordinate u
                # the allowed transverse length is sqrt(3)*min(u,1-u).
                assert 0<u<F(1,2) and 0<=w and w*w*(1+t*t)<3*u*u
                assert 0<s<F(1,2) and 0<=x and x*x*(1+4*t*t)<3*s*s
                return 2*t*x-t*w
            assert difference(2*r)>0
            assert sign*difference(max(0,offset))>0
    print("3 nested slices and 3 reversed shifts with crossings")


if __name__=="__main__":
    check()
    slices()
