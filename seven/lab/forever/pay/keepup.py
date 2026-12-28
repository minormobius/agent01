"""Given the three flap angles of a pleat whose shape repeats every three steps: how slow can the other pleat corners be when one corner moves out with speed 1? Exact for each shape (a linear programme).
Unknown: heights and a common planar motion of the pleat, velocities of all W and E. Corners of ring one are not asked to close up themselves.
    python keepup.py <grid step in degrees>"""
import numpy as np,sys,itertools
from multiprocessing import Pool
from scipy.optimize import linprog
from scipy.sparse import lil_matrix
H=.75**.5; X=np.cross; P=np.array([[0,0,0],[1.,0,0],[.5,H,0]])
n3=X(P[1]-P[0],P[2]-P[0])/H
def stars(ph):   # ph[j]: angle of flap W_j, j mod 3. Star at V_j: a = V_(j+2), w = W_j, e = E_j, t = W_(j-2), b = V_(j-2)
    W=[]
    for j in range(3): p,q,o=P[j],P[(j+2)%3],P[(j+1)%3]; m=(p+q)/2; W.append(m+H*(np.cos(ph[j])*(m-o)/H+np.sin(ph[j])*n3))
    out=[]
    for j in range(3):
        v=P[j]; a=P[(j+2)%3]-v; b=P[(j+1)%3]-v; w=W[j]-v; t=W[(j+1)%3]-v; z=w@t; n=X(b,a)/H
        if z<-.5-1e-12 or z>1-1e-6: return None
        s=(w+t)/(1+z)/2; h2=max(0,1-s@s) if 1-s@s>-1e-12 else -1
        if h2<0: return None
        k=X(w,t); ok=False
        for br in (1,-1):
            e=s+br*np.sqrt(h2)*k/np.linalg.norm(k); R=[a,w,e,t,b]; N=[X(R[i],R[(i+1)%5])/H for i in range(5)]
            if all(n@m>=-1e-9 for m in N): ok=True; out.append((R,N)); break
        if not ok: return None
    return out
def least(ph,turns=3,full=False):
    T=stars(ph)
    if T is None: return None
    L=3*turns; nh=L; off=L+3; nv=off+6*L+1; W=lambda j:off+6*(j%L); E=lambda j:off+6*(j%L)+3; rows=[];rhs=[];ub=[];ubr=[]
    n=T[0][1][4]   # the common side
    pl=lambda j:np.array([[1,0,-(P[j%3]-P.mean(0))[1]],[0,1,(P[j%3]-P.mean(0))[0]],[0,0,0.]])
    def V(j):  M=np.zeros((3,nv)); M[:,j%L]=n; M[:,L:L+3]=pl(j); return M
    def F(i): M=np.zeros((3,nv)); M[0,i]=M[1,i+1]=M[2,i+2]=1; return M
    for j in range(L):
        R,N=T[j%3]; U=[V(j+2),F(W(j)),F(E(j)),F(W(j-2)),V(j-2)]; D=V(j)
        for i in range(1,4): rows.append(R[i]@(U[i]-D)); rhs.append(0)
        for i in range(4): d=R[i+1]-R[i]; rows.append(d@(U[i+1]-U[i])); rhs.append(0)
        for i in range(4):
            for q in (U[i],U[i+1],D): ub.append(-(N[i]@q)); ubr.append(0)
    e=np.zeros(nv); e[0]=1; rows.append(e); rhs.append(1)
    for j in range(1,L): z=np.zeros(nv); z[j]=1; z[-1]=-1; ub.append(z); ubr.append(0)
    for j in range(3):
        for s in (1,-1):
            for d in range(2): z=s*pl(j)[d]; y=np.zeros(nv); y[L:L+3]=z; y[-1]=-1; ub.append(y); ubr.append(0)
    c=np.zeros(nv); c[-1]=1; b=[(0,None)]*L+[(None,None)]*(nv-L-1)+[(0,None)]
    r=linprog(c,A_ub=np.array(ub),b_ub=ubr,A_eq=np.array(rows),b_eq=rhs,bounds=b,method='highs'); return (r.fun if r.status==0 else np.inf) if not full else r
def f(d): return d,least(np.radians(d))
if __name__=='__main__':
    st=float(sys.argv[1]); g=np.arange(st/2,90,st); G=list(itertools.product(g,g,g))
    if len(sys.argv)>2: lo=float(sys.argv[2]); G=[x for x in G if min(sorted(x)[1:])>=lo]
    with Pool(4) as p: Q=[x for x in p.map(f,G,chunksize=8) if x[1] is not None]
    v=np.array([x[1] for x in Q]); print('legal shapes',len(Q),'of',len(G),'motion impossible',np.isinf(v).sum(),'least',v.min())
    for lim in (0.001,.1,.2,.3,.5,.7): print('  others can be slower than',lim,':',(v<lim).sum())
    for x in sorted(Q,key=lambda x:x[1])[:12]: print('  ',x[0],round(x[1],4))
