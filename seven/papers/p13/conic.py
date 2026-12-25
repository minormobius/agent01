"""Optional final speed optimization. Independent integer tests are in patch.py."""
from argparse import ArgumentParser
from pathlib import Path
import sys
import numpy as np
import scipy.sparse as sp
import clarabel

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent/'p3'))
from disk import disk


def optimize(x,u,epsilon):
    n = len(u)
    t = np.array(disk(next(j for j in range(3,7) if disk(j)[0]==n))[1])
    i,j = np.unique(np.sort(np.vstack([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1),axis=0).T
    e = x[j]-x[i]
    r = np.linalg.norm(u,axis=1)
    k,l,m = [np.concatenate([t[:,(j+i)%3] for j in range(3)]) for i in range(3)]
    normals = np.cross(x[l]-x[k],x[m]-x[k])
    normals /= np.linalg.norm(normals,axis=1)[:,None]
    # Variables are three velocity components per vertex in units of r,
    # followed by n upper bounds on their Euclidean norms in the same units.
    rows = np.arange(len(i))
    scale = np.maximum(r[i],r[j])
    a = np.zeros((len(i)+1,4*n))
    b = np.zeros((len(k),4*n))
    for d in range(3):
        a[rows,3*i+d] = e[:,d]*r[i]/scale
        a[rows,3*j+d] = -e[:,d]*r[j]/scale
        b[np.arange(len(k)),3*k+d] = -normals[:,d]
    b[np.arange(len(k)),3*n+k] = epsilon
    a[-1,:3] = (u/np.linalg.norm(u,axis=-1,keepdims=True))[0]*r[0]
    order = np.column_stack((np.arange(3*n,4*n),np.arange(3*n).reshape(-1,3))).ravel()
    f = -sp.eye(4*n,format='csr')[order]
    mat = sp.vstack((sp.csr_matrix(a),sp.csr_matrix(b),f),format='csc')
    cones = [clarabel.ZeroConeT(len(a)),clarabel.NonnegativeConeT(len(k))]
    cones += [clarabel.SecondOrderConeT(4) for _ in u]
    rhs = np.r_[np.zeros(len(i)),1,np.full(len(k),-epsilon),np.zeros(4*n)]
    # Linearize the fourth root of each speed, ignoring saturated terms.
    cost = np.ones(n)*1e-5
    ratio = r[8:29]/r[0]
    cost[8:29] += np.where(ratio<1.01,(ratio+1e-20)**(-.75)*r[8:29],0)
    settings = clarabel.DefaultSettings()
    settings.verbose = False
    settings.max_threads = 1
    settings.max_iter = 150
    settings.tol_feas = settings.tol_gap_abs = settings.tol_gap_rel = 1e-11
    result = clarabel.DefaultSolver(sp.csc_matrix((4*n,4*n)),np.r_[np.zeros(3*n),cost],
                                    mat,rhs,cones,settings).solve()
    print(result.status)
    v = np.array(result.x[:3*n]).reshape(-1,3)*r[:,None]
    v /= np.linalg.norm(v[0])
    # Reproject in the original vertex scales and retain a strict sign reserve.
    g = np.zeros((len(i),n,3))
    g[rows,i] = e
    g[rows,j] = -e
    g = (g*r[None,:,None]).reshape(len(i),-1)
    g /= np.linalg.norm(g,axis=1)[:,None]
    h = (v/r[:,None]).ravel()
    h -= np.linalg.lstsq(g,g@h,rcond=None)[0]
    v = h.reshape(-1,3)*r[:,None]
    def signs(w):
        return (normals*w[k]).sum(1)
    assert signs(u).min()>0
    v += (max(0,np.max(-signs(v)/signs(u)))+1e-5)*u
    return v/np.linalg.norm(v[0])


if __name__=='__main__':
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('output',type=Path)
    cli.add_argument('--start',type=Path,default=here/'start.npz')
    cli.add_argument('--reserve',type=float,default=3e-6)
    args=cli.parse_args()
    with np.load(args.start) as seed:
        np.savez(args.output,x=seed['x'],u=optimize(seed['x'],seed['u'],args.reserve))
