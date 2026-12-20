"""B7. Evaluate the stored trigonometric polynomials without calling the lab."""
import numpy as np
from pathlib import Path
from scipy.optimize import minimize_scalar
import json,sys
from lifts import step,edges,lab


def probe(file):
    with np.load(file) as z:
        C=z['C']
        k=int(z.get('q',1))*np.arange(1,(C.shape[2]+1)//2)
        assert list(map(tuple,z['edges']))==edges
        M=z['M']
        eps=float(z['eps'])
        u=z.get('u',np.zeros((24,4)))
        L=z.get('L',np.eye(4,3))
    coeff=C[:,:,1:len(k)+1]-1j*C[:,:,len(k)+1:]
    power=(abs(coeff)**2).sum((0,1))/2
    rms=[np.sqrt(power@(k.astype(float)**(2*j))) for j in range(5)]
    # Evaluate height rates on a fine grid. At a true minimum the
    # derivative of the rate is zero, so bound loss to a grid by D'''.
    N=32768
    series=np.zeros((24,N//2+1),complex)
    series[:,k]=coeff[:,3,:]*(1j*k)
    rates=eps+np.fft.irfft(series,n=N,axis=1)*(N/2)
    v,i=map(int,np.unravel_index(rates.argmin(),rates.shape))
    step0=2*np.pi/N
    low=rates.min()-(np.abs(coeff[:,3,:])@(k**3)).max()*step0**2/8
    def rate(t):
        return eps+np.real(coeff[v,3]@(1j*k*np.exp(1j*k*t)))
    opt=minimize_scalar(rate,bounds=((i-1)*step0,(i+1)*step0),method='bounded',options={'xatol':1e-13})
    theta=(np.arange(4099)+.37)*2*np.pi/4099
    unit=np.exp(1j*theta)
    common=np.exp(1j*k[:,None]*theta)
    R=np.zeros((84,96))
    sq=0.
    for row,((a,b),m) in enumerate(zip(edges,M)):
        h=m@np.stack([unit.real,unit.imag])
        tau=np.angle((h[0]+1j*h[1])*unit.conj())
        e=L@step[a,b]/np.sqrt(2)+u[b]-u[a]
        R[row,4*a:4*a+4]=-e
        R[row,4*b:4*b+4]=e
        diff=(e+C[b,:,0]-C[a,:,0])[:,None]+(coeff[b]@np.exp(1j*k[:,None]*(theta+tau))-coeff[a]@common).real
        diff[3]+=eps*tau
        sq=max(sq,abs(np.sum(diff**2,axis=0)-1).max())
    return dict(max_frequency=int(k[-1]),max_matrix=float(np.max(np.abs(M-np.eye(2)))),
        sampled_squared_defect=sq,rms_no_constant=rms,rms_with_constant=np.hypot(rms[0],np.linalg.norm(C[:,:,0])),
        rate_lower=low,rate_sample=opt.fun,vertex=v,theta=opt.x,
        rank=int(np.linalg.matrix_rank(R)),sigma_min=np.linalg.svd(R,compute_uv=False)[-1])


files=sorted((lab/'sheets').glob('circle*.npz'))+[Path(p) for p in sys.argv[2:]]
print(json.dumps({p.name:probe(p) for p in files},indent=2))
