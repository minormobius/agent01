# The first-order question.  Fan the coincident copies apart by eps along a direction that clears all
# seven faces at each corner, then ask one linear programme: with every edge error removed exactly,
# how much of the starting gap can be kept?  (Contacts are linearised where they stand, so this is a
# test of that one arrangement, not of every way a corner might slide over the sheet below.)
#   python3 first_order.py 2,3,4
import numpy as np, sys, time
import scipy.sparse as sp
from scipy.optimize import linprog
from surf import Surface, icosa
from unzip import stack
from geom import Mesh
from solve import fanned
S=Surface(*icosa(2)); eps=1e-4
for n in [int(a) for a in sys.argv[1].split(',')]:
    for seed in (1,2,3):
        st=stack(S,n,0.3,seed); M=Mesh(st['tris'],st['V']); x,h=fanned(S,st,eps,'rank')
        V=M.V; E=M.E; nE=len(E)
        d=x[E[:,0]]-x[E[:,1]]; r=((d*d).sum(1)-1)/2
        rows=np.repeat(np.arange(nE),6); cols=np.concatenate([3*E[:,[0]]+np.arange(3),3*E[:,[1]]+np.arange(3)],1).ravel()
        R=sp.csr_matrix((np.concatenate([d,-d],1).ravel(),(rows,cols)),shape=(nE,3*V))
        I,W,dist,g=M.contacts(x,30*eps); nrm=g/dist[:,None]; nC=len(dist)
        rows=np.repeat(np.arange(nC),12); cols=(3*I[:,:,None]+np.arange(3)).reshape(nC,12).ravel()
        J=sp.csr_matrix(((W[:,:,None]*nrm[:,None,:]).reshape(nC,12).ravel(),(rows,cols)),shape=(nC,3*V))
        box=40*eps; t0=time.time()
        A_ub=sp.hstack([-J,sp.csr_matrix(np.full((nC,1),dist.min()))]).tocsr()
        res=linprog(np.concatenate([np.zeros(3*V),[-1.0]]),A_ub=A_ub,b_ub=dist,A_eq=sp.hstack([R,sp.csr_matrix((nE,1))]).tocsr(),b_eq=-r,
                    bounds=[(-box,box)]*(3*V)+[(None,None)],method='highs')
        f=res.x[-1] if res.status==0 else float('nan')
        print(f'{n} layers, stacking order {seed}: deepest stack {int(2*np.abs(h).max()+1)}, {nC} contacts; the smallest gap can stay at {f:.4f} of what it was ({time.time()-t0:.0f}s)',flush=True)
