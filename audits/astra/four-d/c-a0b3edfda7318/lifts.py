"""B1, B4, B7. Use only the saved connection and the quotient face list."""
import json, sys
from math import comb, sqrt, log2
from pathlib import Path
from itertools import combinations
from collections import defaultdict
import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'c-e446a0a837c57'))
from exact import topology, grow

lab=Path(sys.argv[1])
faces,edges,links=topology(lab)
src=json.loads((lab/'fcc444_all.json').read_text())
points=sorted({tuple(src['pts'][v]) for f in src['sols'][1]['tris'] for v in f})
P=np.array(points)
step=(P[None,:,:]-P[:,None,:]+2)%4-2
assert all(step[a,b]@step[a,b]==2 for a,b in edges)
assert all(not (step[a,b]+step[b,c]+step[c,a]).any() for a,b,c in faces)
with np.load(lab/'sheets/circle_plain_64.npz') as z:
    M=np.zeros((24,24,2,2))
    assert edges==list(map(tuple,z['edges']))
    for (a,b),mat in zip(edges,z['M']):
        M[a,b]=mat
        M[b,a]=np.linalg.inv(mat)


def develop(n):
    labels,f=grow(links,8,n)
    c=np.array(labels)
    T=np.array(f)
    E=np.unique(np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[0,2]]]),axis=1),axis=0)
    a,b=E.T
    V=len(c)
    parent=np.full(V,V)
    np.minimum.at(parent,b,a)
    parent[0]=0
    assert np.all(parent[1:]<np.arange(1,V))
    x=np.zeros((V,3),int)
    t=np.full(V,0.3)
    def turn(a,b,u):
        v=np.stack([np.cos(u),np.sin(u)],axis=1)
        w=np.einsum('nij,nj->ni',M[c[a],c[b]],v)
        return u+np.angle((w[:,0]+1j*w[:,1])*(v[:,0]-1j*v[:,1]))
    # Walk all parent paths in parallel by depth.
    depth=np.zeros(V,int)
    for i in range(1,V):
        depth[i]=depth[parent[i]]+1
    for i in range(1,depth.max()+1):
        j=np.flatnonzero(depth==i)
        u=parent[j]
        t[j]=turn(u,j,t[u])
        x[j]=x[u]+step[c[u],c[j]]
    assert (x[b]-x[a]==step[c[a],c[b]]).all()
    err=float(abs(t[b]-turn(a,b,t[a])).max())
    assert err<1e-12
    return c,T,E,x,t,parent,err


def ordered(I,ids,z):
    # Sorting within a simplex aligns all corresponding vertices. Then
    # sort copies lexicographically, breaking ties by the first height.
    q=np.take_along_axis(I,ids[I].argsort(axis=1),axis=1)
    h=z[q]
    u=ids[q]
    sort=np.lexsort((h[:,0],*u.T[::-1]))
    same=(np.diff(u[sort],axis=0)==0).all(axis=1)
    gaps=np.diff(h[sort],axis=0)[same]
    maxcopies=int(np.diff(np.r_[-1,np.flatnonzero(~same),len(I)-1]).max())
    return dict(maxcopies=maxcopies,adjacent_reversals=int((gaps<=0).any(axis=1).sum()),
                min_gap=float(gaps.min()) if gaps.size else None)


def lift(n):
    c,T,E,x,t,parent,err=develop(n)
    X=np.column_stack((x/sqrt(2),.1*t))
    a,b=E.T
    L=np.linalg.norm(X[a]-X[b],axis=1)
    _,ids=np.unique(x,axis=0,return_inverse=True)
    out=dict(n=n,V=len(x),F=len(T),transport_error=err,min_edge=float(L.min()),max_edge=float(L.max()))
    for label,I in zip(['vertices','edges','faces'],[np.arange(len(x))[:,None],E,T]):
        out[label]=ordered(I,ids,X[:,3])
        assert out[label]['adjacent_reversals']==0
    return out


def intersections(X,T):
    # Generic, strict interior crossings only. Independent bounding spheres
    # enclose the faces. Confirm hits with Cramer's rule in exact integers.
    tri=X[T]
    center=tri.mean(axis=1)
    radius=np.linalg.norm(tri-center[:,None],axis=2).max()
    i,j=cKDTree(center).query_pairs(2*radius+1e-10,output_type='ndarray').T
    hits=[]
    for start in range(0,len(i),50000):
        a,b=i[start:start+50000],j[start:start+50000]
        disjoint=~(T[a,:,None]==T[b,None,:]).any(axis=(1,2))
        a,b=a[disjoint],b[disjoint]
        A,B=tri[a],tri[b]
        m=np.concatenate([A[:,1:]-A[:,:1],B[:,:1]-B[:,1:]],axis=1).transpose(0,2,1)
        rhs=B[:,0]-A[:,0]
        # Oriented volumes, without dividing by a nearly singular determinant.
        det=np.linalg.det(m)
        w=[]
        for k in range(4):
            mat=m.copy()
            mat[:,:,k]=rhs
            w.append(np.linalg.det(mat)*np.sign(det))
        hit=(np.min(w,axis=0)>0)&(w[0]+w[1]<abs(det))&(w[2]+w[3]<abs(det))
        for l,r in zip(a[hit],b[hit]):
            from deep import crossing
            bary=crossing(tri[l],tri[r])
            assert min(bary)>0
            hits.append([int(l),int(r),min(bary)])
    return hits


def newton(n):
    c,T,E,x,t,_,_=develop(n)
    X0=np.column_stack((x/sqrt(2),.1*t))
    X=X0.copy()
    a,b=E.T
    cols=np.column_stack((4*a[:,None]+np.arange(4),4*b[:,None]+np.arange(4)))
    for j in range(9):
        delta=X[a]-X[b]
        rhs=(1-(delta**2).sum(axis=1))/2
        if abs(rhs).max()<2e-15: break
        R=sp.csr_matrix((np.column_stack((delta,-delta)).ravel(),cols.ravel(),8*np.arange(len(E)+1)),
                        shape=(len(E),X.size))
        X+=(R.T@spsolve(R@R.T,rhs)).reshape(X.shape)
    assert abs(rhs).max()<2e-15
    hits=intersections(X,T)
    return dict(n=n,error=float(abs(rhs).max()),iterations=j,move=float(np.linalg.norm(X-X0,axis=1).max()),
                crossings=len(hits),witnesses=hits)


def swaps(n):
    c,T,E,x,t,parent,_=develop(n)
    G=[np.eye(2)]
    groups=defaultdict(list)
    for j,u in enumerate(parent):
        if j: G.append(M[c[u],c[j]]@G[u])
        groups[tuple(x[j])].append(j)
    disc=[]
    # A projective coincidence is a real-angle coincidence only if
    # the two continuous lifts agree without a multiple of pi.
    def real_angle(j,x):
        path=[]
        while j:
            path.append(M[c[parent[j]],c[j]])
            j=parent[j]
        t=np.arctan2(x[1],x[0])
        for m in reversed(path):
            y=m@x
            t+=np.arctan2(x[0]*y[1]-x[1]*y[0],x@y)
            x=y
        return t
    mismatch=[]
    for group in groups.values():
        for i,j in combinations(group,2):
            h=np.linalg.solve(G[i],G[j])
            disc.append(np.trace(h)**2-4*np.linalg.det(h))
            if disc[-1]>0:
                for x in np.linalg.eig(h)[1].T:
                    mismatch.append(abs(real_angle(i,x)-real_angle(j,x)))
    assert max(mismatch)<1e-10
    return dict(n=n,swaps=len(mismatch),max_lift_mismatch=float(max(mismatch)),pairs=len(disc),hyperbolic=int((np.array(disc)>0).sum()),
                min_abs_discriminant=float(np.min(np.abs(disc))))


def cutoff(k):
    a,b=0,1
    for n in range(1,1000):
        a,b=a+b,a+2*b
        if comb(n+k,k)<7*b-6: return n
    raise ValueError(k)


if __name__=='__main__':
    print(json.dumps(dict(coeff=2*log2((1+sqrt(5))/2)-1,first_fail={k:cutoff(k) for k in [12,24,120]},
          raw=[lift(k) for k in [5,9,11]],swaps=[swaps(k) for k in [4,5,6]],
          polished=[newton(k) for k in [5,6,7]]),indent=2))
