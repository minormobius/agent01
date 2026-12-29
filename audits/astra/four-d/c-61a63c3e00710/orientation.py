"""Coordinate-free determinant signs, edge identities and glide count."""
from sympy import symbols, Matrix as M, expand, simplify, Rational as R, sqrt
B,W,C,Rp,D,e=[M(symbols(ch+'0:3')) for ch in 'BWCRDe']
P=M.zeros(3,1)
def vol(x,y,z): return x.dot(y.cross(z))
def signs(I,J,a,b,c):
    n=(b-a).cross(c-a)
    return [(I-a).dot(n),(J-a).dot(n)]+[vol(J-I,x-I,y-I) for x,y in [(a,b),(b,c),(c,a)]]
w=signs(W,B,Rp,P,D)
v=signs(Rp,D,B,C,W)
assert expand(w[-1]+v[-1])==0
assert all(expand(sum(s[2:])+s[0]-s[1])==0 for s in (w,v))
k=symbols('k')
t=signs(B,k*e,Rp,P,D)
s=signs(Rp,D,B,k*e,W)
printed=k*vol(e,Rp,D)
assert expand(t[1]-printed)!=0 and expand(t[1]+printed)==0
print('cycle §2: second plane product is the NEGATIVE of the printed value')
other=[-vol(B,Rp,D),-k*vol(e,Rp,D),-k*vol(B,e,Rp),k*vol(B,e,D),-s[2]]
assert all(expand(a-b)==0 for a,b in zip(t,other))
r,q,b,f=symbols('r q b f',real=True)
H=sqrt(1-r*r)
x=M([1,0,0]); u=M([r,H,0]); y=M([R(1,2),-(1+r)/(2*H),f/H])
n=u+y; xx=y-x
def verify(exp):
    assert simplify(exp.subs(f,sqrt((R(1,2)-r)*(1+r))))==0
    assert simplify(exp.subs(f,-sqrt((R(1,2)-r)*(1+r))))==0
for a,l,edge,pairs in [(u,x,y,[(x,y),(y,-u)]),(n,xx,-y,[(-n,-y),(-y,-xx)])]:
    d=q*(a-l*l.dot(a))+b*l.cross(a)
    verify(d.dot(edge)-f*b+(1+r)*q/2)
    for (p,z),m in zip(pairs,([1,r] if a==u else [r,1])):
        verify(vol(d,p,z)+m*f*q+(1+r)*b/2)
    # Reversal changes x and exchanges endpoints. The triple product flips.
verify(vol(-xx,n,-y)+f)
# A full pass through three E,W pairs on the chosen parity path.
visited=[]
for i in range(0,-6,-2):
    visited.extend((i,kind,m) for kind,n in [('E',3),('W',2)] for m in range(n))
assert len(visited)==15 and len({(i%3,k,m) for i,k,m in visited})==15
assert (visited[-1][0]-2-visited[0][0])//3==-2
print('paired contact, K cancellation, edge signs, reversed determinant and glide -2 passed')
