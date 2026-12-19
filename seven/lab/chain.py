# grow a layer, widen the gaps, grow the next ...
import numpy as np, sys, json, time
from geom import Mesh
from solve import lp_step, polish
from grow import grow

def widen(x,T,iters=80,log=print):
    M=Mesh(T,len(x)); best=(M.gap(x,1.2),x.copy()); rho=2.0; last=best[0]; flat=0; t0=time.time()
    for it in range(iters):
        g=M.gap(x,1.2)
        s,dmin,nC=lp_step(M,x,rho,'open',reach=min(1.2,max(0.02,g+0.25)))
        if s is None: break
        a=1.0
        while a>1e-3:
            y=polish(M,x+a*s)
            if M.crossings(y)==0 and M.gap(y,1.2)>0.97*g: break
            a/=2
        if a<=1e-3: rho/=2
        else: x=y; rho=min(rho*1.3,8)
        g=M.gap(x,1.2)
        if g>best[0]: best=(g,x.copy())
        flat=flat+1 if g<last*1.001 else 0; last=max(last,g)
        if it%20==0: log(f'  widen it {it} gap {g:.4f} ({time.time()-t0:.0f}s)',flush=True)
        if flat>=12 or rho<1e-3: break
    return best[1],best[0]

if __name__=='__main__':
    src=sys.argv[1]; n=int(sys.argv[2]); top=int(sys.argv[3])
    m=json.load(open(src)); x=np.array(m['P'])
    while n<top:
        t0=time.time(); print(f'growing layer {n+1}',flush=True)
        out=grow(x,n)
        if not out: print(f'STOPPED: layer {n+1} did not finish growing',flush=True); break
        y,T,M=out; M.L=None; T=[list(map(int,t)) for t in T]
        g0=M.gap(y,1.2)
        json.dump(dict(P=y.tolist(),T=T),open(f'grown_{n+1}.json','w'))
        print(f'GROWN to {n+1} layers: {len(y)} corners, {len(T)} triangles, edge error {np.abs(M.lengths(y)-1).max():.1e}, crossings {M.crossings(y)}, smallest gap {g0:.4f} ({time.time()-t0:.0f}s)',flush=True)
        x,g=widen(y,T,iters=120)
        json.dump(dict(P=x.tolist(),T=T),open(f'grown_wide_{n+1}.json','w'))
        print(f'WIDENED {n+1} layers: smallest gap {g:.4f}, edge error {np.abs(M.lengths(x)-1).max():.1e}, crossings {M.crossings(x)} ({time.time()-t0:.0f}s)',flush=True)
        n+=1
