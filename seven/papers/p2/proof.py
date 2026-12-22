"""Integer interval proof of the per-sector inequality. Standard Python only."""
from math import isqrt
from functools import lru_cache

# Values are integer multiples of 1/H. ceil(x,y) rounds the quotient up.
assert __debug__
H=2**36
def ceil(x,y=H):return -((-x)//y)
def root(x):return isqrt(x*H)
def small(y,x):
 # Lower and upper bounds on H*atan(y/x), 0<=y<=x.
 assert 0<=y<=x and x>0
 z=y*H//x
 for _ in range(2):
  # Decrease the half-angle tangent by < 2 grid steps at each stage.
  z=z*H//(H+isqrt(H*H+z*z)+1)
 assert z<=H//4
 a=z;t=z
 for j in range(1,8):
  t=t*z*z//(H*H)
  a+=(-1)**j*(t//(2*j+1))
 return 4*a-256,4*a+256
def angle(y,x):
 assert x>=0 and y>=0 and x+y>0
 if y<=x:return small(y,x)
 a,b=small(x,y)
 return 2*LO-b,2*HI-a
LO,HI=small(1,1)
@lru_cache(maxsize=50000)
def powlo(x):
 # floor(H*(x/H)^(19/12)) by integer Newton iteration and final comparison.
 assert 0<=x<=H
 t=x**19//H**7
 if t==0:return 0
 z=1<<ceil(t.bit_length(),12)
 while True:
  b=(11*z+t//z**11)//12
  if b>=z:break
  z=b
 assert z**12<=t<(z+1)**12
 return z
def f(x):
 return powlo(x) if x>=0 else -powlo(-x)-1
def bound(u,U,v,V):
 # u..U, v..V are lower and upper bounds in units of 1/H.
 # Capital letters below denote upper endpoints.
 x=u*u*v//H**2; y=(H-U)**2*v//H**2
 if x>H//4 or y>3*H//4:return None
 X=min(H//4,ceil(U*U*V,H**2));Y=min(3*H//4,ceil((H-u)**2*V,H**2))
 r=root(3*H//4-Y);R=root(3*H//4-y)+1
 s=root(H//4-X);S=root(H//4-x)+1
 c=root(H//4+y);C=root(H//4+Y)+1
 e=root(3*H//4+x);E=root(3*H//4+X)+1
 a=(r*e+s*c)//H;A=min(H,ceil(R*E+S*C))
 B=min(H,ceil(R*E-s*c))
 # Upper bound for f(b) is used in both terms. f(a) needs both bounds.
 F=f(A)+1;G=f(B)+1
 assert F+G>=0 and a<=A
 t=angle(u,H-u)[0]
 alpha=angle(U*R,(H-U)*e)[1]
 beta=angle((H-U)*s,U*C)[0]
 return (1163*(2*t-8*ceil(HI,7))//1000 -
         ceil((F+G)*alpha)+max(0,f(a)-G)*max(beta,0)//H)
def verify():
 count=skip=0;lowest=H;maxdepth=0
 todo=[(0,H,0,2*H,0)]
 while todo:
  u,U,v,V,k=todo.pop()
  w=bound(u,U,v,V)
  if w is None:skip+=1;continue
  if w*1000>H:
   count+=1;lowest=min(lowest,w);maxdepth=max(maxdepth,k);continue
  assert k<33,(u/H,U/H,v/H,V/H,w/H)
  i=(u+U)//2;j=(v+V)//2
  todo.extend(((u,i,v,j,k+1),(i,U,v,j,k+1),(u,i,j,V,k+1),(i,U,j,V,k+1)))
 assert lowest*1000>H
 print('Accepted',count,'outside',skip,'depth',maxdepth,'lower bound',lowest,'/',H)
if __name__=='__main__':verify()
