"""B6 neutral steady-state check, unit chord and speed. No owner code."""
import sys
from math import pi
import numpy as np
from scipy.spatial import Delaunay
from scipy.sparse import bmat
from scipy.sparse.linalg import splu
from skfem import MeshTri, Basis, ElementTriP1, ElementTriP2, BilinearForm, asm
from skfem.models.poisson import laplace, mass

@BilinearForm
def dx(u, q, w):
    return -u.grad[0] * q

@BilinearForm
def dy(u, q, w):
    return -u.grad[1] * q

@BilinearForm
def transport(u, v, w):
    return (w.U * u.grad[0] + w.V * u.grad[1]) * v

@BilinearForm
def weighted(u, v, w):
    return u*v*w.c

def mesh(tau, angle, res, radius):
    """Confocal near-field rings with extra points downstream. Triangulate then remove body."""
    rings = []
    a = np.deg2rad(angle)
    t_end = np.log(4*radius/(1+tau))
    t = 0.
    while True:
        h = min(.115, .009+.13*t)/res
        # Increase angular resolution at both noses and in the outgoing wake.
        th = np.linspace(-pi, pi, 24001)
        d = ((th-a+pi)%(2*pi))-pi
        base = (.036+.091*t if t<.75 else .105)
        density = (1+1.45*np.exp(-(np.sin(th)/.23)**2-t*4))/base
        density += 1/(.045*np.exp(-.54*t)) * np.exp(-(d/(.16+.25*np.exp(-t)))**2)
        cum = np.cumsum(density*res*pi/12000)
        theta = np.interp(np.linspace(cum[0],cum[-1],round(cum[-1])+1)[:-1],cum,th)
        z = np.cosh(t+1j*theta)*.5 + tau*np.sinh(t+1j*theta)*.5
        if t == t_end:
            z = radius*np.exp(1j*theta)
        rings.append(z*np.exp(-1j*a))
        if t == t_end:
            break
        t = t_end if t+1.5*h>=t_end else t+h
    z = np.concatenate(rings)
    p = np.array([z.real,z.imag])
    tri = Delaunay(p.T).simplices
    tri = tri[np.max(tri,axis=1)>=len(rings[0])]
    return MeshTri(p,tri.T.copy()),len(rings[0])

def impulse(v, p, J, free, Re, step):
    """Local wake perturbation of the steady solution. Linearised BDF2, unit advective time."""
    from scipy.sparse import block_diag, csr_matrix
    base = asm(mass, v)
    M = block_diag((base, base, csr_matrix((p.N, p.N))),format='csc')[free,:][:,free]
    # An off-axis vortical kick. The first implicit solve enforces discrete continuity.
    x,y = v.doflocs
    a,b = (x-.61)/.065, (y+.018)/.065
    g = np.exp(-a*a-b*b)
    u = np.r_[-b*g,a*g,np.zeros(p.N)][free]
    z = np.zeros_like(u)
    lu = splu(J[free,:][:,free]+(1.5/step)*M)
    near = np.flatnonzero(np.r_[x*x+y*y<4,x*x+y*y<4,np.zeros(p.N,bool)][free])
    peak = 0.
    for k in range(1,round(30/step)+1):
        u,z = lu.solve(M @ ((2*u-.5*z)/step)),u
        local = np.linalg.norm(u[near])
        peak = max(peak,local)
        if k==1 or k%round(1/step)==0:
            print('impulse',Re,step,k*step,local,peak,np.sqrt(u@(M@u)),flush=True)


def run(tau,angle,res,radius,stop,kick=0,after=None):
    m,inner = mesh(tau,angle,res,radius)
    v = Basis(m,ElementTriP2(),intorder=5)
    p = Basis(m,ElementTriP1(),quadrature=v.quadrature)
    n = v.N
    wall = v.get_dofs(facets=np.where(np.all(m.facets<inner,axis=0)&(m.f2t[1]==-1))[0]).all()
    assert len(wall)==2*inner
    outer = v.get_dofs(facets=m.facets_satisfying(lambda x:(x[0]<0)&(np.hypot(*x)>radius*.8), boundaries_only=True)).all()
    fixed = np.r_[wall,outer]
    free = np.setdiff1d(np.arange(2*n+p.N),np.r_[fixed,n+fixed])
    K = asm(laplace,v)
    X,Y = asm(dx,v,p),asm(dy,v,p)
    print('#',tau,angle,res,radius,n,p.N,len(wall),flush=True)
    z = np.zeros(2*n+p.N)
    z[:n] = 1.
    z[wall] = 0.
    def newton(z,Re):
        U,V = v.interpolate(z[:n]),v.interpolate(z[n:2*n])
        H = asm(transport,v,U=U,V=V)+K/Re
        M = lambda c:asm(weighted,v,c=c)
        J = bmat([[H+M(U.grad[0]),M(U.grad[1]),X.T],
                  [M(V.grad[0]),H+M(V.grad[1]),Y.T],
                  [X,Y,None]],format='csc')
        R = np.r_[H@z[:n]+X.T@z[2*n:], H@z[n:2*n]+Y.T@z[2*n:],
                  X@z[:n]+Y@z[n:2*n]]
        return J,R
    for Re in (20,50,100,200,400,800,1600):
        for it in range(18):
            J,R = newton(z,Re)
            err = np.linalg.norm(R[free])
            print('# residual',Re,it,err,flush=True)
            if err < 1.e-10:
                break
            lu = splu(J[free,:][:,free],permc_spec='COLAMD')
            z[free] -= lu.solve(R[free])
            del lu
        else:
            raise RuntimeError('steady Newton did not converge')
        cl,cd = -2*R[wall+n].sum(), -2*R[wall].sum()
        print(tau,angle,res,Re,n,cl,cd,cl/np.deg2rad(angle) if angle else 0.,flush=True)
        if kick and Re in [100,400,1600]:
            impulse(v,p,J,free,Re,kick)
            if Re==1600:
                impulse(v,p,J,free,Re,kick/2.)
        if after is not None and Re==stop:
            after(v,p,J,free)
        if Re>=stop:
            return

if __name__=='__main__':
    run(*map(float,sys.argv[1:]))
