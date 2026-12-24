"""C4. Restore the observed small connection and coefficients. Probe all 84 residuals."""
import sys, json
from pathlib import Path
import numpy as np
from exact import topology,base
lab=Path(sys.argv[1])
data=Path(__file__).with_name('trial.json')
if len(sys.argv)>3:
    # Optional capture of a fresh local solve. Refuse to replace the audited trial.
    with np.load(sys.argv[3]) as z, data.open('x') as out:
        json.dump({k:z[k].tolist() for k in ('edges','M','q','C','eps','eta','seed')},out,separators=(',',':'))
        out.write('\n')
p=json.loads(data.read_text())
with np.load(lab/'sheets/base_d4.npz') as z:
    np.savez(sys.argv[2],**p,L=z['L'],u=z['u'],surface='plain')
faces,edges,links=topology(lab)
_,v=base(lab,edges)
assert edges==list(map(tuple,p['edges']))
M={e:np.array(m) for e,m in zip(edges,p['M'])}
M.update({(b,a):np.linalg.inv(M[a,b]) for a,b in edges})
C=np.array(p['C']);K=(C.shape[-1]-1)//2
k=p['q']*np.arange(1,K+1)
coefs=C[:,:,1:K+1]-1j*C[:,:,K+1:]
def displacement(a,t):
    return C[a,:,0,None]+(coefs[a]@np.exp(1j*k[:,None]*t)).real
theta=(np.arange(2053)+.5)*(2*np.pi/2053)
defects=[]
for a,b in edges:
    y=M[a,b]@np.array([np.cos(theta),np.sin(theta)])
    dt=np.angle((y[0]+1j*y[1])*np.exp(-1j*theta))
    e=np.array(v[a,b])[:,None]/np.sqrt(2)+displacement(b,theta+dt)-displacement(a,theta)
    e[-1]+=p['eps']*dt
    defects.append((e**2).sum(axis=0)-1)
# Triangle inequalities over the Fourier series apply to every angle.
size=np.abs(C[:,:,0])+np.abs(coefs).sum(axis=2)
speed=(np.abs(coefs)*k).sum(axis=2)
sv=np.linalg.svd(list(M.values()),compute_uv=False)
width=max(np.linalg.norm(m-np.eye(2),2) for m in M.values())
dist=max(np.abs(m-np.eye(2)).max() for m in M.values())
print(json.dumps(dict(matrix_max=dist,eta_operator=width,derivative_upper=max(sv[:,0]/sv[:,1]),
    triangle_product_error=max(np.abs(M[c,a]@M[b,c]@M[a,b]-np.eye(2)).max() for a,b,c in faces),
    max_sq_length_residual=np.max(np.abs(defects)),
    displacement_bound=np.linalg.norm(size,axis=1).max(),
    speed_bound=np.linalg.norm(speed,axis=1).max()),indent=2))
