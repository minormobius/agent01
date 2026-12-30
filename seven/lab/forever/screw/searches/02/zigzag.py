"""README.md, theorem 1 in exact fractions: paths for a zigzag of N corners that keep every edge length on BOTH matchings t = s and t = 2s, order by order.
The squared edge length is 2, so that the coordinates are rational.   python3 zigzag.py [corners] [order]     no packages"""
from fractions import Fraction as F
import sys
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def sub(a,b):return [x-y for x,y in zip(a,b)]
def add(a,b):return [x+y for x,y in zip(a,b)]
def mul(a,k):return [x*k for x in a]
def cross(a,b):return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def solve3(R,b):
    d=dot(R[0],cross(R[1],R[2])); assert d!=0
    c=[cross(R[1],R[2]),cross(R[2],R[0]),cross(R[0],R[1])]
    return [sum(c[k][j]*b[k] for k in range(3))/d for j in range(3)]
def turn(p,a,b,q):   # rotate p about line a->b by the angle with tan(half)=q*|axis|, exact
    k=sub(b,a); v=sub(p,a); n=1+q*q*dot(k,k)
    # quaternion (1,q k)
    c=cross(k,v); cc=cross(k,c)
    return add(a,[v[i]+2*q*c[i]/n+2*q*q*cc[i]/n for i in range(3)])
def zigzag(N,q):
    Y=[[F(1),F(0),F(0)],[F(0),F(1),F(0)],[F(0),F(0),F(1)]]
    while len(Y)<N:
        a,b,c=Y[-3:]; flat=sub(add(b,c),a)   # flat continuation of the strip
        Y.append(turn(flat,b,c,q(len(Y))))
    return Y
def series(Y,V,u,order):
    N=len(Y); X=[[Y[i],V[i]] for i in range(N)]
    for n in range(2,order+1):
        comp=[{} for _ in range(N)]
        for i in range(N-1):
            e=sub(Y[i+1],Y[i]); s,t=(i,i+1) if i%2==0 else (i+1,i); sg=1 if i%2==0 else -1   # e=sg*(t point - s point)
            rhs=[]
            for w in u:
                D=[mul(sub(mul(X[t][j],w**j),X[s][j]),1) for j in range(1,n)]
                rhs.append(-F(1,2)*sum(dot(D[j-1],D[n-j-1]) for j in range(1,n))*sg)
            # e.(Xt w^n - Xs)=rhs
            a=(rhs[1]-rhs[0])/(u[1]**n-u[0]**n); comp[t][i]=(e,a); comp[s][i]=(e,a*u[0]**n-rhs[0])
        new=[None]*N
        for i in range(N):
            c=list(comp[i].values()); nrm=V[i]
            if len(c)==1: # end vertex: one more free number, set the third direction to zero
                c.append((cross(c[0][0],nrm),F(0)))
            if i<2: c.append((nrm,F(0)))
            else:
                b=sub(Y[i],Y[i-2]); D=[sub(X[i][j],X[i-2][j]) for j in range(1,n)]
                c.append((b,dot(b,new[i-2])-F(1,2)*sum(dot(D[j-1],D[n-j-1]) for j in range(1,n))))
            new[i]=solve3([k[0] for k in c],[k[1] for k in c])
        for i in range(N): X[i].append(new[i])
    return X
def check(X,Y,u,order):
    N=len(Y); k=0
    for i in range(N-1):
        s,t=(i,i+1) if i%2==0 else (i+1,i)
        for w in u:
            D=[sub(mul(X[t][j],w**j),X[s][j]) for j in range(order+1)]
            for n in range(order+1): assert sum(dot(D[j],D[n-j]) for j in range(n+1))==(2 if n==0 else 0); k+=1
    for i in range(N-2):
        D=[sub(X[i+2][j],X[i][j]) for j in range(order+1)]
        for n in range(order+1): assert sum(dot(D[j],D[n-j]) for j in range(n+1))==(2 if n==0 else 0); k+=1
    return k
if __name__=='__main__':
    N,order=(int(x) for x in (sys.argv[1:]+['12','10'][len(sys.argv)-1:])[:2]); u=[F(1),F(2)]
    Y=zigzag(N+2,lambda k:F(1,5+k%3))          # one extra vertex at each end supplies the end faces
    Nm=[None]+[mul(cross(sub(Y[i],Y[i-1]),sub(Y[i+1],Y[i-1])),(-1)**i) for i in range(1,N+1)]
    a={1:F(1,3),2:F(1,3)}
    for i in range(3,N+1): b=sub(Y[i],Y[i-2]); a[i]=a[i-2]*dot(b,Nm[i-2])/dot(b,Nm[i])
    need=[a[i]>0 for i in a]; assert all(need) and all(dot(Nm[i],Nm[i+1])>0 for i in range(1,N))
    y=Y[1:N+1]; V=[mul(Nm[i],a[i]) for i in range(1,N+1)]
    X=series(y,V,u,order); print(N,'corners, order',order,':',check(X,y,u,order),'coefficients of edge equations vanish exactly; all tangents point to the same side')
