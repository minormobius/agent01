"""Stack a sheet K with a one-sided motion (from wide.cpp) into a pleat of n triangles.   python lift.py <K> <n> <step> <out>
Point (o,i): kind o, place i along the strip; it copies the point of K with kind o and rotation 2i mod 3."""
import sys,itertools,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
V={};U={};T=[]
for l in open(sys.argv[1]):
    w=l.split()
    if w[0]=='f':T.append(tuple(map(int,w[1:])))
    else:(V if w[0]=='v' else U)[int(w[1])]=np.array(w[2:],float)
nv=max(V)+1; assert sorted(V)==list(range(nv)); p=np.array([V[k] for k in range(nv)]); u=np.array([U[k] for k in range(nv)]); n=int(sys.argv[2]); eps=float(sys.argv[3])
cl=lambda q:3*q[0]+2*q[1]%3; lv=lambda q:q[1]//3; near=lambda d:(d+1)%3-1
F=[tuple((0,i+k) for k in range(3)) for i in range(n)]
for f in T:
    if max(f)<3:continue
    m=[f[0]%3]; m+=[m[0]+near(x%3-m[0]) for x in f[1:]]; assert abs(m[1]-m[2])<2
    for s in range(-n,n+3):
        for odd in (0,3):
            g=tuple((x//3,2*(k+3*s)+odd) for x,k in zip(f,m))
            if all(0<=q[1]<n+2 for q in g):F.append(g)
F=list(dict.fromkeys(F)); assert len({frozenset(f) for f in F})==len(F)
E=sorted({tuple(sorted(e)) for f in F for e in itertools.combinations(f,2)}); W=sorted({q for f in F for q in f}); I={q:k for k,q in enumerate(W)}
R={}
for s,t in E:
    d=p[cl(s)]-p[cl(t)]; R[(cl(s),cl(t),lv(s)-lv(t))]=(d,-d@(lv(s)*u[cl(s)]-lv(t)*u[cl(t)]))
A=np.zeros((len(R),3*nv)); b=np.zeros(len(R))
for r,((s,t,_),(d,c)) in enumerate(R.items()): A[r,3*s:3*s+3]+=d; A[r,3*t:3*t+3]-=d; b[r]=c
x=np.linalg.lstsq(A,b,rcond=1e-9)[0]; off=np.abs(A@x-b).max(); x=x.reshape(-1,3)
X=np.array([p[cl(q)]+eps*(lv(q)*u[cl(q)]+x[cl(q)]) for q in W]); a_=np.array([I[s] for s,t in E]); b_=np.array([I[t] for s,t in E]); m=len(E)
for it in range(5):
    d=X[a_]-X[b_]; r=(1-(d**2).sum(1))/2; ro=np.repeat(np.arange(m),3); J=coo_matrix((np.r_[d.ravel(),-d.ravel()],(np.r_[ro,ro],np.r_[(3*a_[:,None]+np.arange(3)).ravel(),(3*b_[:,None]+np.arange(3)).ravel()])),shape=(m,3*len(W))).tocsr(); dx=J.T@spsolve((J@J.T).tocsc(),r); X+=dx.reshape(-1,3)
    if it==0: print('pleat of',n,'offsets solve to %.0e, first correction %.0e (step %g)'%(off,np.abs(dx).max(),eps))
with open(sys.argv[4],'w') as o:
    for k,q in enumerate(X): o.write('v %d %.17g %.17g %.17g\n'%((k,)+tuple(q)))
    for f in F: o.write('f %d %d %d\n'%tuple(I[q] for q in f))
