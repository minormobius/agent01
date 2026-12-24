# Must the gap to the next layer grow outward?  OUTWARD.md says why this matters: an endless sheet in ordinary space needs patches where it does not.
# A patch is a disk of unit triangles, seven at every inner corner, with a velocity U that stretches no edge and has n.U >= 0 for every face at every corner.
# phi_v = mean over the faces at v of n.U_v, the gap to the next layer. Shape and velocity are both free; parts far apart MAY cross. This pushes down
#     J = log10 [ mean over the corners y at distance k from the centre of (phi_y / phi_centre)^s ]^(1/s)
# by linear programmes, from a disk of side.py (or an earlier answer). What it finds is an UPPER bound on the least J: a local search proves no lower bound.
#   python3 outward.py <side_N.json> <k> <s> <margin floor> <minutes> [out.json]        k at most N-1, so that all the corners counted are full
import json, sys, time
import numpy as np, scipy.sparse as sp
import side
from side import Side, disk, programme, save, settle
f, k, s, floor, minutes = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]); m = json.load(open(f))
X = np.array(m['P']); W = np.array(m['U']) * np.exp(np.array(m['logU']))[:, None]; V = len(X); n = next(q for q in range(1, 12) if disk(q)[0] == V)
M = Side(disk(n)[1], V); R = np.array([disk(n)[2][v] for v in range(V)]); Y = np.where(R == k)[0]; deg = np.bincount(M.ci, minlength=V)
def phi(X,W): a=M.margins(X,W)*np.linalg.norm(W,axis=1)[M.ci]; return np.bincount(M.ci,a,V)/deg
def J(X,W): p=phi(X,W); return np.log10(np.mean((p[Y]/p[0])**s))/s
real=side.linprog
def lp(c,A_ub,b_ub,A_eq,b_eq,bounds,method,options):
    q3=len(M.ci); o=3*V; X,W=cur; r=np.linalg.norm(W,axis=1); u=W/r[:,None]; A=A_ub.tocsr(); mg=M.margins(X,W); p=phi(X,W); w=np.zeros(V); w[Y]=p[Y]**s; w/=w.sum(); w[0]-=1
    D=-A[:q3,:2*o]; fw=w[M.ci]*r[M.ci]/deg[M.ci]/p[M.ci]; g=D.T@fw; g[o:]+=(np.bincount(M.ci,fw*mg,V)[:,None]*u).ravel()          # d J (natural log)
    A=sp.hstack([A[:,:2*o],sp.csr_matrix((A.shape[0],1))]).tocsr(); b=b_ub.copy(); b[:q3]=mg-np.minimum(1.3*floor,mg.min()+.1*floor); bd=bounds.copy(); bd[-1]=[0,0]
    z=real(np.r_[g,0],A_ub=A,b_ub=b,A_eq=A_eq,b_eq=b_eq,bounds=bd,method=method,options=options); return z
side.linprog=lp; one=np.ones(len(M.E)); nil=np.zeros(len(M.E)); rho=.1; t0=time.time(); j0=j=J(X,W); it=0
while time.time()-t0<60*minutes and rho>1e-4:
    cur=(X,W); y,_=programme(M,X,W,one,nil,rho,2*floor,0); it+=1; y=y and settle(M,*y,one,nil)
    if y is None or M.margins(*y).min()<.5*floor or not all(M.turns(*y)) or not J(*y)<j-1e-5: rho/=2; continue
    X,W=y; j=J(X,W); rho=min(.15,rho*1.4)
    W=W/np.linalg.norm(W[0])
if len(sys.argv) > 6: save(sys.argv[6], M, X, W, dict(layers=n, margin=M.margins(X, W).min()))
p = phi(X, W); q = p[Y] / p[0]; tell = lambda e: np.mean(q ** e) ** (1 / e)
print(f'{f}: disk of {n} rings, ring {k}, s {s}, floor {floor}: J {j0:.3f} -> {j:.3f} in {it} moves, {time.time() - t0:.0f}s{"" if rho <= 1e-4 else " (out of time)"}; least margin {M.margins(X, W).min():.4f}; '
      f'gap on the ring over gap at the centre: mean {tell(1):.3f}, s=1/4 mean {tell(.25):.3f}, geometric mean {np.exp(np.log(q).mean()):.3f}')
