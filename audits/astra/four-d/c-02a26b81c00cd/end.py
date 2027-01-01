"""One complete end, two independent bearings and an embedded witness."""
from pathlib import Path
import importlib.util
from sympy import Matrix, Rational as R, sqrt, symbols, simplify, factor
assert __debug__
root = Path(__file__).resolve().parent.parent / 'c-5a3daaa941aa4'
spec = importlib.util.spec_from_file_location('bernstein',root/'cover.py')
bern = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bern)

h=sqrt(3)/2
b,c,k=Matrix([1,0,0]),Matrix([R(1,2),h,0]),Matrix([0,0,1])
def first(a):
    return (a*a*b+(1-a*a)*c+2*a*h*k)/(1+a*a)
def last(u):
    return ((1-u*u)*b+u*u*c+2*u*h*k)/(1+u*u)


def reduce():
    u,a,P,V,s=symbols('u a P V s',positive=True)
    p,j=last(-u),first(a)
    d=(-P*b+V*c)/h-k
    def eq(f):
        assert factor(f)==0,factor(f)
    eq(R(1,4)-p.dot(b)-3*(u*u-1)/(4*(1+u*u)))
    eq(c.cross(p).dot(d)*(1+u*u)/h-(1-u*u+2*P*u))
    eq(j.cross(b).dot(d)*(1+a*a)/h-(1-a*a+2*V*a))
    proj=j+j[2]*d
    for f in ((1+a*a)*proj-((a*a-2*P*a)*b+(1-a*a+2*V*a)*c)):
        eq(f)
    chord=factor((1+2*p.dot(j))*(1+u*u)*(1+a*a))
    eq(chord.diff(a,2)-2*(2-u*u))
    eq(chord.diff(a).subs(a,0)+6*u)
    low,hi,umax=R(6,5),R(29,10),R(26,5)
    corners=[chord.subs({u:x,a:y}) for x,y in [(1,low),(umax,low),(1,hi)]]
    assert max(corners)<0
    # Convex lower-a edge in u and decreasing upper-a edge in u.
    assert chord.diff(u,2).subs(a,low)>0
    assert chord.diff(u,2).subs(a,hi)<0 and chord.diff(u).subs({u:1,a:hi})<0
    assert 1-umax**2+5*umax<0 and 1-hi**2+R(5,2)*hi<0
    assert 1-low**2+R(3,5)*low>0 and 2*R(3,5)==low
    assert 1-R(3,4)**2-R(3,5)*R(3,4)<0
    lower=(s**4-s**2+4)/(12*s)
    eq(12*s*s*lower.diff(s)-(3*s*s-4)*(s*s+1))
    assert lower.subs(s,R(3,4))>R(5,12)
    assert 1-R(2,3)**2==2*R(2,3)*R(5,12)
    assert 1/sqrt(2)<R(3,4)
    assert 1<2/R(39,20)<2/R(3,2)<R(3,2)
    print('Chord maxima candidates',corners,'V lower bound at s=3/4',lower.subs(s,R(3,4)))


def witness():
    # Construct M from the intersection line of the two bar planes in
    # Cartesian coordinates. No radical interval or projected signs assumed.
    p,j=last(-R(15,8)),first(-R(5,7))
    P,V=R(27,40),R(19,56)
    d=(-P*b+V*c)/h-k
    mat=Matrix.hstack(p,j)
    center=mat*(mat.T*mat).inv()*Matrix([R(1,2)]*2)
    axis=p.cross(j)
    F=sqrt((1-center.dot(center))/axis.dot(axis))
    assert R('1.9779')<F*(1+p.dot(j))<R('1.9780')
    def projected(r):
        return Matrix([r[0]-r[1]/(2*h)-P*r[2]/h,r[1]/h+V*r[2]/h])
    for sign in (1,-1):
        M=center+sign*F*axis
        rays=[b,first(R(2)),last(R(1)),c,p,M,j]
        det2=lambda l,r: simplify(l[0]*r[1]-r[0]*l[1])
        projs=[projected(ray) for ray in rays]
        wind=0
        margins=[]
        line=Matrix([-1,-1])  # transverse test ray for winding
        for i,y in enumerate(rays):
            x=rays[i-1]
            assert simplify(y.dot(y)-1)==simplify(x.dot(y)-R(1,2))==0
            l,r=projs[i-1],projs[i]
            area=det2(l,r)
            assert simplify(area+x.cross(y).dot(d)/h)==0
            margins.append(-area)
            i1,i2=det2(line,l),det2(line,r)
            assert i1!=0 and i2!=0
            if i1<0<i2 and area>0:
                wind+=1
            if i2<0<i1 and area<0:
                wind-=1
        if sign==1:
            assert min(margins)<0
        else:
            assert wind==-1 and min(margins)>R('.003')
            assert h*c.dot(d)==R(1,560)
            print('Negative M reading: winding',wind,'minimum unit-normal product',min(margins),
                  '≈',min(margins).evalf(10),'and h c.d =',h*c.dot(d))


if __name__=='__main__':
    reduce()
    witness()
    for box in [('1','3/2','3/4'),('39/20','26/5','3/4'),('3/2','39/20','2/3')]:
        bern.certify(box,'single')
