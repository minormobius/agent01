# still_short.py with an opponent: fit a short power-free rule on the corners so far, attack it from fresh corners, add what breaks it, repeat.
# Two attackers: the random walks of still_fit.py, and constrained descents (SLSQP on all 45 coordinates). The second finds corners with edges folded almost shut and very fast neighbours, which the walks miss.
#   python3 short_loop.py <s> <margin> <minutes> <seed> <workers> <out.npz> [edge|four|line|chain|cols=4,5,...] [files.npz ...]
# `line`: edge terms linear in the fold. `chain`: those and the moves inside faces. Both split over the seven faces of the corner, so a corner is a walk of seven steps (OUTWARD.md).
# <out.npz> is relative to $SEVEN_DATA or tmp/. FOLD (default 3.14159) is the sharpest fold allowed. If no rule has the margin, the margin is lowered by 0.7 and it goes on.
import os,sys,time; os.environ.setdefault('OPENBLAS_NUM_THREADS','1')
import numpy as np, multiprocessing as mp
a_=sys.argv[1:]; TOP=a_[0]; M=float(a_[1]); mins=float(a_[2]); FAIL=0; seed=int(a_[3]); nw=int(a_[4]); OUT=os.path.join(os.environ.get('SEVEN_DATA',os.path.dirname(os.path.abspath(__file__))+'/../../tmp'),a_[5]); os.makedirs(os.path.dirname(OUT),exist_ok=True); rest=a_[6:]; LIN=','.join(map(str,[0,1,2,3,4,5,6,8,10,12,14,16]+list(range(18,48)))); SETS=dict(edge='',four='1,6,7,14',line=LIN,chain=LIN+','+','.join(map(str,range(78,126)))); COL=['cols='+(SETS[r] or 'edge') if r in SETS else r for r in rest if r in SETS or r.startswith('cols=')]; FN=[r for r in rest if r not in SETS and not r.startswith('cols=')]
sys.argv=['still_short.py',TOP,'0','x']
import still_short as k; f=k.f
nx=np.roll(np.arange(7),-1); NE=30
def geo(X,w):
    """X (n,45): unit edges, unit velocity, neighbours' velocities in units of w"""
    n=len(X); b=X[:,:21].reshape(n,7,3); u=X[:,21:24]; Y=X[:,24:].reshape(n,7,3); return b,u,Y,Y*w[:,None]
def vals(X,w,St,c):
    b,u,Y,V=geo(X,w); n=len(X); N=np.cross(b,b[:,nx])/f.h; Np=np.roll(N,1,1); th=np.arctan2((np.cross(Np,N)*b).sum(2),(Np*N).sum(2)); g=np.maximum(np.linalg.norm(V,axis=2),1e-14); t=np.where(g<1,(b*V).sum(2),(b*u[:,None]).sum(2)); R=lambda x:np.repeat(x,7,0)
    f.LAST[:]=[R(b),R(u),R(V)]; f.ZW[0]=np.tile(np.eye(7),(n,1)); x=(np.column_stack([f.basis(R(th),R(t),R(g)),np.ones(7*n)])@c).reshape(n,7); a=np.minimum(1,g)**f.TOP; a[:,St]=0; return np.minimum(x,a*x).sum(1)+c[-1]*(np.sqrt(5)-7)
def eqs(X,w,St):
    b,u,Y,V=geo(X,w); e=b[:,nx]-b; m=np.maximum(w,w[nx]); lo=np.maximum(np.minimum(w,w[nx]),1e-6)
    return np.hstack([(b*b).sum(2)-1,(b*b[:,nx]).sum(2)-.5,(u*u).sum(1)[:,None]-1,((b*V).sum(2)-(b*u[:,None]).sum(2))/np.minimum(np.maximum(w,1e-3),1.),(e*(V[:,nx]-V)).sum(2)/np.minimum(lo,1.),Y[:,St].reshape(len(X),-1)])
def iqs(X,w,St):
    b,u,Y,V=geo(X,w); N=np.cross(b,b[:,nx]); Np=np.roll(N,1,1); fr=[j for j in range(7) if j not in St]; th=np.arctan2((np.cross(Np,N)*b).sum(2),(Np*N).sum(2)); return np.hstack([(N*u[:,None]).sum(2),(N*Y).sum(2)[:,fr],(Np*Y).sum(2)[:,fr],f.FOLD**2-th**2])
def descend(q,V,St,c):
    from scipy.optimize import minimize
    b=f.rays(q[None,:4],q[4:5])[1][0]; w=np.maximum(np.linalg.norm(V,axis=1),1e-3); V=V.copy(); V[St]=0; x=np.r_[b.ravel(),q[5:],(V/w[:,None]).ravel()]; I=np.eye(45)*1e-7
    J=lambda fn:(lambda x:((fn(x+I)-fn(x-I))/2e-7).T); v=lambda X:vals(X,w,St,c); e=lambda X:eqs(X,w,St); i=lambda X:iqs(X,w,St)
    try: z=minimize(lambda x:v(x[None])[0],x,jac=J(v),method='SLSQP',constraints=[dict(type='eq',fun=lambda x:e(x[None])[0],jac=J(e)),dict(type='ineq',fun=lambda x:i(x[None])[0],jac=J(i))],options=dict(maxiter=70,ftol=1e-7)).x
    except Exception: return None
    if not np.isfinite(z).all() or np.abs(e(z[None])).max()>1e-5 or i(z[None]).min()<-1e-7: return None
    b,u,Y,V=[a[0] for a in geo(z[None],w)]; p=b-np.outer(b@u,u); pq=p[nx]
    if np.linalg.norm(p,axis=1).min()<1e-5 or (np.cross(b,b[nx])@u).min()<0: return None      # an edge exactly along U: the turn is 0/0 and a shut fold can carry the wrong sign
    if abs(np.arctan2(np.cross(p,pq)@u,(p*pq).sum(1)).sum()/(2*np.pi)-1)>1e-4: return None
    e1=b[0]; e3=np.cross(b[0],b[1]); e3/=np.linalg.norm(e3); R=np.array([e1,np.cross(e3,e1),e3]); N=np.cross(b,b[nx]); Np=np.roll(N,1,0); th=np.arctan2((np.cross(Np,N)*b).sum(1),(Np*N).sum(1)); B=b@R.T; best=min((np.abs(f.rays(th[None,1:5],np.array([sd]))[1][0]-B).max(),sd) for sd in (-1.,1.))
    if best[0]>1e-5: return None
    V=V@R.T; V[St]=(N+Np)[St]@R.T*f.EPS; return np.r_[th[1:5],best[1],R@u],V,St,np.zeros(len(St)),v(z[None])[0]
def descents(a):
    sd,c,old,sec=a; f.rng=np.random.default_rng(sd); g=f.rand(); out=[]; t0=time.time(); n=0
    while time.time()-t0<sec:
        x=old[n] if n<len(old) else (lambda z:z[f.rng.integers(len(z))])(f.start(g,c)); n+=1; r=descend(x[0],x[1],list(x[2]),c)
        if r: out.append(r)
    return out
if __name__=='__main__':
    t0=time.time(); rng=np.random.default_rng(seed); f.rng=rng; pool=mp.Pool(nw); N=126; allow=np.arange(N) if not COL else np.arange(78) if COL[0]=='cols=edge' else np.array([int(i) for i in COL[0][5:].split(',')]); X=[]; P=[]
    def add(x): X.append(x); P.append(k.split(x[0],x[1],sum(1<<j for j in x[2])))
    for fn in FN:
        z=np.load(fn)
        for q,V,S in zip(z['q'],z['V'],z['S']): add((q,V,[j for j in range(7) if int(S)>>j&1],np.zeros(bin(int(S)).count('1')),None))
    g=f.rand()
    while len(X)<300: [add(x) for x in f.start(g,np.zeros(127))]
    act=np.arange(0); w=np.ones(N); it=0; low=[]; low2=[]
    while time.time()-t0<60*mins:
        B=np.array([p[0] for p in P]); A=np.array([p[1] for p in P]); it+=1
        if len(act)==0: act=rng.permutation(len(B))[:250]
        cols=allow
        for rd in range(3):                                              # shorten: solve, reweight, solve again
            for _ in range(60):
                c_=k.solve(B[act],A[act],cols,w[cols] if rd else np.ones(len(cols)),M)
                if c_ is None: print('no rule of this kind has margin %g on %d of %d corners (%.0fs)'%(M,len(act),len(X),time.time()-t0),flush=True); M*=.7; rd=-1; c=None; break
                c=np.zeros(N); c[cols]=c_; v=k.value(B,A,c); bad=np.flatnonzero(v<M-1e-6)
                if not len(bad): break
                act=np.union1d(act,bad[np.argsort(v[bad])[:120]])
            if c is None: break
            w=1/(np.abs(c)+.02)
        if c is None:
            if M<.002: print('END: gave up'); pool.terminate(); sys.exit()
            continue
        if len(act)>1500: act=act[np.argsort(v[act])[:900]]
        full=np.r_[c,1.]; o=np.argsort(v)[:4*nw]; old=[]
        for i in o:
            r=f.full(*X[i][:4],full)
            if r: old.append((X[i][0],r[1],X[i][2],X[i][3],r[0]))
        new=sum(pool.map(f.work,[(int(rng.integers(1<<60)),full,old[j::nw],8 if it<25 else 20,M+.3) for j in range(nw)]),[]); val=[x[4]@full for x in new]; low.append(min(val)); dn=sum(pool.map(descents,[(int(rng.integers(1<<60)),full,[X[i] for i in o[j::nw]][:3],10 if it<25 else 25) for j in range(nw)]),[]); dl=[x[4] for x in dn]; low2.append(min(dl,default=9)); [add(x) for x in dn if x[4]<M+.2]; [add(x) for x,y in zip(new,val) if y<M+.2]; nz=np.flatnonzero(np.abs(c)>1e-6)
        if it%6==1 or time.time()-t0>60*mins: print('s<=%s round %d: %d corners, %d terms, sum|c| %.2f, fitted to %.3f, walks reach %.4f, descents %.4f (%.0fs)'%(TOP,it,len(X),len(nz),np.abs(c).sum(),M,low[-1],low2[-1],time.time()-t0),flush=True); np.savez(OUT,c=full,low=low,low2=low2,q=np.array([x[0] for x in X]),V=np.array([x[1] for x in X]),S=np.array([sum(1<<j for j in x[2]) for x in X]))
    print('END s<=%s margin %g: %d terms, last walks %s, descents %s\n  %s'%(TOP,M,len(nz),np.round(low[-6:],3),np.round(low2[-6:],3),[(int(i),round(float(c[i]),3)) for i in nz]),flush=True)
