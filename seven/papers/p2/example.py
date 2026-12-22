"""Verify the escaping star in the integer chart, including simplicity."""
from fractions import Fraction
assert __debug__
P=[(-4,-1,-1),(-3,0,3),(-3,-3,0),(0,-3,-3),(1,1,-4),(-3,0,-3),(-3,3,0)]
u=(3,1,1)
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def cross(a,b):
 (x,y,z),(p,q,r)=a,b
 return (y*r-z*q,z*p-x*r,x*q-y*p)
def sign(a):return (a>0)-(a<0)
def verify():
 weights=[0,21,29,22,35,28,42,43,63,73]
 normal=[];total=0;code=[]
 for i,b in enumerate(P):
  a=P[i-1];c=P[(i+1)%7]
  assert dot(b,b)==18 and dot(b,c)==9
  n=cross(b,c)
  normal.append(dot(n,u))
  z=3+Fraction(dot(a,c),3)
  assert z.denominator==1 and 0<=z<9
  h=dot(a,n)
  code.append(sign(h)*int(z))
  total-=sign(h)*weights[int(z)]*dot(b,u)
 assert total==-30 and min(normal)>0
 # Positive winding once after projection perpendicular to u.
 e=(1,0,-3);d=cross(u,e)
 assert dot(u,e)==0
 xy=[(dot(b,e),dot(b,d)) for b in P]
 assert all(y for x,y in xy)
 assert sum(y<0<v for (x,y),(t,v) in zip(xy,xy[1:]+xy[:1]))==1
 print('Signed z',code,'normal tests',normal,'old sum',total)
if __name__=='__main__':verify()
if __name__=='__main__':
 # Optional numerical readout, separate from the integer check.
 from math import sqrt,atan2
 h=[dot(s,u)/sqrt(198)for s in P]
 z=[6,-8,0,-1,-6,3,-8]
 t=0.
 for i,a in enumerate(z):
  theta=sign(a)*2*atan2(sqrt(abs(a)),sqrt(9-abs(a)))
  t-=theta*sign(h[i])*abs(h[i])**(19/12)
 print('New scalar sum with unit inputs (display only)',t)
