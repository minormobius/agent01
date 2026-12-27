"""Independent floating cross-check of rim order, areas and counts.
Only the combinatorics and saved guide changes are imported from the witness.
"""
from math import pi,acos,sqrt,atan2,prod
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-5338e0c560500'))
from geometry import json,place,dot,sub,cross,strip
from reverse import changes

def point(x): return tuple(map(float,x))
def det(p,q): return p[0]*q[1]-p[1]*q[0]
for file,(idx,guide,which,nneg) in changes.items():
    d=json.loads(Path(file).read_text())
    F,X,h,move=place(d)
    a=float(h)
    w=(acos(-(1+2*a*a)/(2*(1-a*a)))-2*pi/3)/a
    beta=-.14 if file=='partial.json' else 0
    rim=strip.rim(F)
    start=v=min(rim)
    slope,total,k=float("inf"),0,0
    visited=set()
    while v not in visited:
        visited.add(v)
        p=point(move(X[v],k))
        v,j=rim[v]
        k+=j
        q=point(move(X[v],k))
        dp=sub(q,p)
        lift=w*dp[2]
        total+=atan2(det(p,q),dot(p[:2],q[:2]))-lift
        u,dv=p[:2],dp[:2]
        A=-lift*dot(dv,dv)
        B=-2*lift*dot(u,dv)-beta*dot(dv,dv)
        C=det(p,q)-lift*dot(u,u)-beta*dot(u,dv)
        slope=min(slope,C,A+B+C)
        if A>0 and -2*A<B<0: slope=min(slope,C-B*B/(4*A))
    assert len(visited)==len(rim) and v==start and k==-2 and slope>0 and abs(3*total-2*pi)<1e-10
    print(file,'min numerator',slope,'turns',3*total/(2*pi))
    for flip in (False,True):
        if flip:
            d['choices'][idx-1]=guide
            F,X,h,move=place(d)
        for i,f in enumerate(F[1:],1):
            p,q,r=(point(move(X[v],j)) for v,j in f)
            normal=cross(sub(q,p),sub(r,p))
            values=[dot(normal,(-w*y,w*x,1)) for x,y,_ in (p,q,r)]
            neg=[-a for a in values if a<0]
            assert min(map(abs,values))>0
            assert len(neg)==(nneg if flip and i==which else 0)
            if neg:
                print('face',i,'reversed fraction',prod(neg[0]/(v+neg[0]) for v in values if v>0))
fib=[0,1]
for _ in range(60): fib.append(sum(fib[-2:]))
for k in (9,10,11,13,14,20,30):
    n=sum(fib[2*j-1]+fib[2*j+1] for j in range(1,k+1))
    r=k+1/sqrt(3)
    b=8*pi*r*r/(3*n)
    print(k,n,b/sqrt(3*(1-(b*(r+sqrt(3)/6))**2)))
