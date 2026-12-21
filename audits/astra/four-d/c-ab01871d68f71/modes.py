"""Target the oscillation near seven radians per advective time, without time stepping."""
import sys
import numpy as np
from scipy.sparse import block_diag, csr_matrix
from scipy.sparse.linalg import LinearOperator, eigs, splu
from skfem import asm
from skfem.models.poisson import mass
from section import run


def check(v, p, J, free):
    B = asm(mass,v)
    M = block_diag((B,B,csr_matrix((p.N,p.N))),format='csc')[free,:][:,free]
    A = J[free,:][:,free]
    sigma = .02+7j
    lu = splu(A+sigma*M)
    op = LinearOperator(A.shape,matvec=lambda x:lu.solve(M@x),dtype=complex)
    start = np.random.default_rng(417).standard_normal(len(free))
    w,u = eigs(op,k=4,tol=1.e-8,maxiter=40,v0=start)
    for theta,f in zip(w,u.T):
        z = sigma - 1/theta
        err = np.linalg.norm(A@f + z*(M@f))/np.linalg.norm(z*(M@f))
        print('mode',v.N,z.real,z.imag,err,flush=True)


if __name__=='__main__':
    resolution, radius = map(float,sys.argv[1:])
    run(.1,6,resolution,radius,1600,after=check)
