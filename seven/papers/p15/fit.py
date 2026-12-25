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
    return dict(Q=Q,X=x.tolist(),V=u.tolist(),T=t,slow=np.flatnonzero(slow).tolist())

def prepare(folder):
    import scipy.sparse as sp
    from family import derivative,edges
    doc=refine(Path(__file__).with_name('seed.npz'))
    n=len(doc['X'])
    scale=np.linalg.norm(np.array(doc['V'],float)/float(Q),axis=1)
    print(scale.min(),scale.max())
    doc['scales']=np.rint(1000*10.**np.floor(np.log10(scale))).astype(int).tolist()
    E=edges(doc['T'])
    den,cols,h=derivative(doc,E)
    entries=[(i,j,v/den) for j,col in enumerate(cols) for i,v in col]
    i,j,y=zip(*entries)
    M=coo_matrix((y,(i,j)),shape=(h,6*n)).tocsc()
    lu=splu(M@M.T-1.e-6*sp.eye(h),permc_spec='MMD_AT_PLUS_A',diag_pivot_thresh=0)
    assert np.array_equal(lu.perm_r,lu.perm_c) and min(lu.U.diagonal())>0
    R=10**21
    L=lu.L.tocsc()
    perm=np.argsort(lu.perm_r)
    gram=[[round(R*d),[[int(perm[L.indices[j]]),round(R*L.data[j])]
            for j in range(L.indptr[i],L.indptr[i+1])]] for i,d in enumerate(lu.U.diagonal())]
    folder.mkdir(exist_ok=True,parents=True)
    for name,z in [('family-gram',gram),('family',doc)]:
        (folder/(name+'.json')).write_text(json.dumps(z,separators=(',',':'))+'\n')

if __name__=='__main__':
    prepare(Path(sys.argv[1]))
