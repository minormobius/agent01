"""Eliminate the rotated equations, checking identities for the entire circle."""
from sympy import Matrix, Rational as Q, symbols, simplify, solve, sqrt, cos, sin, trigsimp, diag, diff

assert __debug__
a,i,n,e,d,r,b,p=symbols('alpha iota nu e d r b p',real=True)
c,s=cos(p),sin(p)
f=sqrt(5)
g=diag(1,Q(3,4),Q(3,4))
def inner(u,v):
    return (u.T*g*v)[0]
def tip(rows,height):
    u,v=symbols('u v')
    w=Matrix([u,v,height])
    ans=solve([inner(base,w-delta) for base,delta in rows],[u,v],dict=True)
    assert len(ans)==1 and len(ans[0])==2
    return w.subs(ans[0])


O=Matrix.zeros(3,1)
A=Matrix([Q(1,2),-1,0])
B=Matrix([-Q(1,2),-1,0])
z=Matrix([Q(1,3),Q(-4,9),4*f/9])
da=tip([(A,O),(A-z,O)],a)
di=tip([(-A,O),(-z,O)],i)
dv=tip([(B-A,da),(B,di)],n)
assert da==Matrix([-3*f,-2*f,1])*a and di==da.subs(a,i)
assert simplify(dv-Matrix([-3*f*a,2*f*(a-2*i),n]))==O
# theta = pi+p. Rotation sends (r,d,e) back to the scaled frame.
T=Matrix([[1,0,0],[0,-c,s],[0,-s,-c]])
assert trigsimp(T.T*g*T-g)==Matrix.zeros(3)
bars=[(Matrix([Q(-1,2),1,0]),T.T*da),(Matrix([Q(1,2),1,0]),T.T*dv)]
w=tip(bars,e)
assert simplify(w[1]-(2*f*c*i-s*(a+n)/2))==0
assert simplify(w[0]+3*f*((1+c)*a-c*i)-3*s*(a-n)/4)==0
cost=inner(Matrix([0,Q(2,3),-2*sqrt(2)/3]),w)
assert simplify(cost-w[1]/2+e/sqrt(2))==0
assert simplify((T*w)[2]-s/c*(T*w)[1]+e/c)==0
assert simplify(-c*(dv[2]-s/c*dv[1])+c*n-2*f*s*(a-2*i))==0
assert simplify(inner(da,da)/a**2)==Q(243,4)
assert simplify(6*f/sqrt(Q(243,4)))==4*sqrt(15)/9
assert 6*f>Q(133,10) and Q(31,798)<Q(156,4000)
print('four split rows and oblique signs verified, norm factor 4sqrt(15)/9')
print('split opening budget slack',Q(156,4000)-Q(31,798))

# Inverse ratio, slack on the other two rays, and first variations.
F2=3+(3+12*f/(2*f*c-s))**2
def ray(x,y,z,j):
    sub={a:x,i:y,n:z,e:-j}
    return cost.subs(sub),(inner(w,w)/cost**2).subs(sub)
for x,y,j,E,R in [(0,1,0,f*c,12),(2,1,0,f*c-s/2,F2),(0,0,1,1/sqrt(2),Q(3,2))]:
    u,v=ray(x,y,0,j)
    assert simplify(u-E)==0 and simplify(v-R)==0
assert (9-sqrt(12))*f*Q(99,100)>10 and (9-sqrt(Q(3,2)))/sqrt(2)>5
assert F2.subs(p,0)==84 and simplify(diff(sqrt(F2),p).subs(p,0)-27*f/(5*sqrt(84)))==0
u,v=ray(2+b,1,0,0)
assert simplify(v.subs(p,0)-3-(9+6*b)**2)==0
assert simplify(diff(sqrt(v),b).subs({p:0,b:0})-54/sqrt(84))==0
assert 54/sqrt(84)>5 and 2*f/(20*Q(99,100))<Q(1,2)
print('price rays sqrt(12), F(p), sqrt(3/2), penalty 5, F(0)^2=84, tune derivative 54/sqrt(84)')
# Last gain of bearing334 (8) at lambda=t=0 and the price334 correction.
tilt=-w[1].subs({a:1,i:s/20,n:6*s})/(sqrt(2)*c)
assert simplify(diff(tilt,p).subs(p,0)-(5-f)/(10*sqrt(2)))==0
P=Q(1,1000)
H=P/sqrt(1-P**2)
assert H>P
print('price334 lines 251-252 and 262-263 at lambda=0: drop P=1/1000 < H=',H.evalf(14))
