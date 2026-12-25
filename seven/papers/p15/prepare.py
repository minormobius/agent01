"""Optional simultaneous projection of a floating-point disk onto the two edge equations."""
import json
from pathlib import Path
import sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import splu
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'p3'))
from disk import disk
Q=10**220

def grid(v):
    return np.array([[round(t*Q) for t in line] for line in v],dtype=object)

def refine(path):
    f=np.load(path)
    x,u=f['x'],f['u']
    n=len(x)
    u=u/np.linalg.norm(u[0])
    slow=f["marks"]==0
    u[slow]/=np.median(np.linalg.norm(u[slow],axis=1))
    t=disk(next(r for r in range(3,7) if disk(r)[0]==n))[1]
    a,b=np.asarray(sorted({tuple(sorted((i,j))) for i,j,k in t for i,j in [(i,j),(j,k),(k,i)]})).T
    count=len(a)
    v=np.arange(count)
    s=np.linalg.norm(u,axis=1)
    ca=(~slow[a]|slow[b]).astype(int)
    cb=(~slow[b]|slow[a]).astype(int)
    r=np.maximum(s[a]*ca,s[b]*cb)
    e=x[b]-x[a]
    w=(u[b]*cb[:,None]-u[a]*ca[:,None])/r[:,None]
    def block(row,col,d):
        return (np.repeat(row,3),(3*col[:,None]+np.arange(3)).ravel(),d.ravel())
    i,j,y=map(np.concatenate,zip(block(v,a,-e),block(v,b,e),
        block(v+count,a,-w),block(v+count,b,w),
        block(v+count,n+a,-e*(s[a]*ca/r)[:,None]),block(v+count,n+b,e*(s[b]*cb/r)[:,None])))
    M=coo_matrix((y,(i,j)),shape=(2*count,6*n)).tocsc()
    solve=splu(M@M.T).solve
    x,u=grid(x),grid(u)
    for it in range(100):
        d=x[b]-x[a]
        err=np.r_[((d*d).sum(1)-Q*Q)//2,(d*(u[b]*cb[:,None]-u[a]*ca[:,None])).sum(1)]
        mag=int(max(abs(err))).bit_length()
        if mag<800:
            break
        shift=max(0,mag-450)
        y=(err>>shift).astype(float)
        y[count:]/=r
        step=(M.T@solve(y)).reshape(2,n,3)
        step[1]*=s[:,None]
        for p,dp in zip([x,u],step):
            p-=np.array([[(round(z)<<shift)//Q for z in row] for row in dp],dtype=object)
    if mag>=800:
        raise ValueError("Refinement did not converge")
    print('iterations',it,'maximum residual bits',mag)
    for i in np.flatnonzero(slow):
        u[i]=[0,0,0]
    return dict(Q=Q,X=x.tolist(),V=u.tolist(),T=t,slow=np.flatnonzero(slow).tolist())

def prepare(folder):
    import scipy.sparse as sp
    from scipy.optimize import linprog
    from verify4 import derivative,edges
    doc=refine(Path(__file__).with_name('start.npz'))
    x,u=[np.array(doc[key],float)/float(Q) for key in ('X','V')]
    n=len(x)
    t=np.asarray(doc['T'])
    slow=np.zeros(n,dtype=bool)
    slow[doc['slow']]=True
    scale=np.linalg.norm(u,axis=1)
    scale[slow]=1
    doc['scales']=np.rint(1000*10.**np.floor(np.log10(scale))).astype(int).tolist()
    E=edges(t.tolist())
    a,b=np.array(E).T
    den,cols,h=derivative(doc,E)
    entries=[(i,j,v/den) for j,col in enumerate(cols) for i,v in col]
    i,j,y=zip(*entries)
    M=coo_matrix((y,(i,j)),shape=(h,6*n)).tocsc()
    D=M[:len(E),:3*n]
    # Maximize the least projection at an endpoint frozen by V.
    i,j,k=[np.roll(t,-i,axis=1).T.ravel() for i in range(3)]
    normal=np.cross(x[j]-x[i],x[k]-x[i])[slow[i]]
    normal/=np.linalg.norm(normal,axis=1)[:,None]
    i=i[slow[i]]
    B=coo_matrix((-normal.ravel(),(np.repeat(np.arange(len(i)),3),
                 (3*i[:,None]+np.arange(3)).ravel())),shape=(len(i),3*n))
    result=linprog(np.r_[np.zeros(3*n),-1.],A_ub=sp.hstack([B,np.ones((len(i),1))]),
            b_ub=np.zeros(len(i)),A_eq=sp.hstack([D,np.zeros((len(E),1))]),
            b_eq=np.zeros(len(E)),bounds=[(-1,1)]*(3*n)+[(0,3)],method='highs-ipm')
    if not result.success or result.fun>=0:
        raise ValueError('No strict second field')
    print('second field margin',-result.fun)
    W=grid(result.x[:-1].reshape(n,3))
    X=np.array(doc['X'],dtype=object)
    solve=splu((D@D.T).tocsc()).solve
    for it in range(35):
        err=((X[b]-X[a])*(W[b]-W[a])).sum(1)
        mag=int(max(abs(err))).bit_length()
        if mag<800:
            break
        shift=max(0,mag-450)
        step=(D.T@solve((err>>shift).astype(float))).reshape(-1,3)
        W-=np.array([[(round(z)<<shift)//Q for z in p] for p in step],dtype=object)
    if mag>=800:
        raise ValueError("Second projection failed")
    doc['W']=W.tolist()
    lu=splu(M@M.T-1.e-6*sp.eye(h),permc_spec='MMD_AT_PLUS_A',diag_pivot_thresh=0)
    assert np.array_equal(lu.perm_r,lu.perm_c) and min(lu.U.diagonal())>0
    R=10**21
    L=lu.L.tocsc()
    perm=np.argsort(lu.perm_r)
    gram=[[round(R*d),[[int(perm[L.indices[j]]),round(R*L.data[j])]
            for j in range(L.indptr[i],L.indptr[i+1])]] for i,d in enumerate(lu.U.diagonal())]
    folder.mkdir(exist_ok=True,parents=True)
    for name,z in [('gram',gram),('disk4',doc)]:
        (folder/(name+'.json')).write_text(json.dumps(z,separators=(',',':'))+'\n')

if __name__=='__main__':
    prepare(Path(sys.argv[1]))
