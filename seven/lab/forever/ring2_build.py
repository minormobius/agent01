"""A pleat of n triangles with two complete rings along it, from one sheet K that can move with every face going the same way.
    python ring2_build.py ring2_shape.txt 60 1e-6 ring2_60.txt     then   python pleat_check.py ring2_60.txt"""
import numpy as np,sys,itertools
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
p=np.loadtxt(sys.argv[1]); n=int(sys.argv[2]); eps=float(sys.argv[3]); ring=[0,3,6,9,12,15,18,21]  # v w e a b x y z
F=[tuple((0,i+q) for q in range(3)) for i in range(n)]; v,w,e,a,b,x,y,z=range(8)
for i in range(2,n):
    F+=[((v,i),(v,i+2),(w,i)),((v,i),(w,i),(e,i)),((v,i),(e,i),(w,i-2))]
    if i in(2,3): F.append(((v,i),(w,i-2),(v,i-2)))
for i in range(2,n-2):   # second ring where the first is there on both sides
    F+=[((e,i),(w,i-2),(a,i)),((e,i),(a,i),(x,i)),((e,i),(x,i),(y,i)),((e,i),(y,i),(b,i)),((e,i),(b,i),(w,i)),((w,i),(b,i),(z,i)),((w,i),(z,i),(a,i+2))]
    if i>=n-4: F.append(((w,i),(a,i+2),(e,i+2)))
cl=lambda q:ring[q[0]]+q[1]%3; lv=lambda q:q[1]//3
E=sorted({tuple(sorted(g)) for f in F for g in itertools.combinations(f,2)}); V=sorted({q for f in F for q in f}); I={q:k for k,q in enumerate(V)}
ke={tuple(sorted((cl(s),cl(t)))) for s,t in E}; ke=sorted(ke)
# faces of K, all turned alike; then the motion U with the largest margin
KF=sorted({tuple(sorted(map(cl,f))) for f in F}); done=[KF[0]]; rest=KF[1:]
while rest:
    k0=len(rest)
    for f in list(rest):
        for q in (f,f[::-1]):
            if any((q[(s+1)%3],q[s]) in {(g[t],g[(t+1)%3]) for t in range(3)} for g in done for s in range(3)): done.append(q); rest.remove(f); break
    assert len(rest)<k0
A=np.zeros((len(ke),73)); 
for r,(s,t) in enumerate(ke): d=p[s]-p[t]; A[r,3*s:3*s+3]=d; A[r,3*t:3*t+3]=-d
N=np.zeros((6,73))
for q,(s,t) in enumerate(itertools.permutations(range(3),2)): N[q,3*s:3*s+3]=p[s]-p[t]
G=[]
for f in done:
    m=np.cross(p[f[1]]-p[f[0]],p[f[2]]-p[f[0]]); m/=np.linalg.norm(m)
    for s in f: r=np.zeros(73); r[3*s:3*s+3]=-m; r[72]=1; G.append(r)
c=np.zeros(73); c[72]=-1; s=linprog(c,A_ub=np.array(G),b_ub=np.zeros(len(G)),A_eq=np.vstack([A,N]),b_eq=np.zeros(len(ke)+6),bounds=[(-1,1)]*72+[(None,1)],method='highs'); U=s.x[:72].reshape(-1,3)
# offsets inside one turn: edges between levels
R=[];rhs=[]
for s_,t_ in E:
    d=p[cl(s_)]-p[cl(t_)]; r=np.zeros(72); r[3*cl(s_):3*cl(s_)+3]=d; r[3*cl(t_):3*cl(t_)+3]=-d; R.append(r); rhs.append(-d@(lv(s_)*U[cl(s_)]-lv(t_)*U[cl(t_)]))
dl,_,_,_=np.linalg.lstsq(np.array(R),np.array(rhs),rcond=1e-9); print('steps of the 24 corners: up %.2f to %.2f, sideways at most %.2f |'%((U@np.cross(p[1]-p[0],p[2]-p[0])/.75**.5).min(),(U@np.cross(p[1]-p[0],p[2]-p[0])/.75**.5).max(),max(np.linalg.norm(U-np.outer(U@np.cross(p[1]-p[0],p[2]-p[0])/.75,np.cross(p[1]-p[0],p[2]-p[0])),axis=1))),'K margin %.3f, offsets solve to %.1e'%(s.x[72],np.abs(np.array(R)@dl-rhs).max())); dl=dl.reshape(-1,3)
X=np.array([p[cl(q)]+eps*(lv(q)*U[cl(q)]+dl[cl(q)]) for q in V]); a_=np.array([I[s] for s,t in E]); b_=np.array([I[t] for s,t in E]); m=len(E)
for it in range(6):
    d=X[a_]-X[b_]; f=(1-(d**2).sum(1))/2; rows=np.repeat(np.arange(m),3); J=coo_matrix((np.r_[d.ravel(),-d.ravel()],(np.r_[rows,rows],np.r_[(3*a_[:,None]+np.arange(3)).ravel(),(3*b_[:,None]+np.arange(3)).ravel()])),shape=(m,3*len(V))).tocsr(); dx=J.T@spsolve((J@J.T).tocsc(),f); X+=dx.reshape(-1,3); print('residual %.1e, move %.1e'%(np.abs(f).max(),np.abs(dx).max()))
with open(sys.argv[4],'w') as o:
    for k,q in enumerate(X): o.write('v %d %.17g %.17g %.17g\n'%((k,)+tuple(q)))
    for f in F: o.write('f %d %d %d\n'%tuple(I[q] for q in f))
