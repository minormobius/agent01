import sys; from rule import *
from scipy.optimize import minimize
def un(x): return x[:21].reshape(7,3),x[21:].reshape(7,3)
U=J.array([0,0,1.])
@jax.jit
def f(x): b,V=un(x); return B(b,V,U)
@jax.jit
def eq(x):
    b,V=un(x); c=J.roll(b,-1,0); W=J.roll(V,-1,0)
    return J.concatenate([(b*b).sum(1)-1,(b*c).sum(1)-.5,(V*b).sum(1)-b@U,((W-V)*(c-b)).sum(1)])
@jax.jit
def iq(x):
    b,V=un(x); N=J.cross(b,J.roll(b,-1,0)); return J.concatenate([N@U,(N*V).sum(1),(N*J.roll(V,-1,0)).sum(1)])
gf,ge,gi=jax.jit(jax.grad(f)),jax.jit(jax.jacobian(eq)),jax.jit(jax.jacobian(iq))
def run(x,it=300):
    x=np.array(x)
    # feasibility by damped gauss-newton
    for _ in range(80):
        r=np.concatenate([eq(x),np.minimum(iq(x)-1e-3,0)]); A=np.vstack([ge(x),np.array(gi(x))*(np.array(iq(x))<1e-3)[:,None]])
        if abs(r).max()<1e-9: break
        d=np.linalg.lstsq(A,-r,rcond=1e-8)[0]; x=x+d*min(1,.5/np.linalg.norm(d))
    else: return None
    try: o=minimize(lambda y:float(f(y)),x,jac=lambda y:np.array(gf(y)),method='SLSQP',constraints=[dict(type='eq',fun=lambda y:np.array(eq(y)),jac=lambda y:np.array(ge(y))),dict(type='ineq',fun=lambda y:np.array(iq(y)),jac=lambda y:np.array(gi(y)))],options=dict(maxiter=it,ftol=1e-10))
    except Exception: return None
    if abs(np.array(eq(o.x))).max()>1e-7 or np.array(iq(o.x)).min()<-1e-7: return None
    if abs(float(star(*un(o.x),U)[2].sum())/(2*np.pi)-1)>1e-3: return None
    return o.fun,o.x
if __name__=='__main__':
    import time; rng=np.random.default_rng(int(sys.argv[1])); T=time.time(); best=[]; n=k=0
    while time.time()-T<95:
        n+=1; a=np.arange(7)*2*np.pi/7; z=rng.normal(0,.7,7); b=np.c_[np.cos(a),np.sin(a),z]; b/=np.linalg.norm(b,axis=1)[:,None]
        o=run(np.r_[b.ravel(),(np.array([0,0,1.])+rng.normal(0,.7,(7,3))).ravel()])
        if o: k+=1; best.append(o)
    best.sort(key=lambda o:o[0]); np.save(f'one{sys.argv[1]}.npy',np.array([np.r_[o[0],o[1]] for o in best]))
    print(n,k,[round(o[0],5) for o in best[:12]],flush=True)
