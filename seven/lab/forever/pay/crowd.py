"""For each way other pleats can sit against a pleat: does the patch allow a one-sided motion, and what does the pleat with its neighbours pay at least?
   python crowd.py <config numbers, comma> <seed> <secs each>"""
import sys,os,time
from patches import *; from pc import worst,S
from rings import Tq
def model(cfg):
    K=patch(cfg); K['st5']={}; caps={v:set(c) for v,c in K['cap'].items()}
    K['full']=list(K['st']); K['ne']=len(K['extra']); return K
def fit(K,a,sg,it=12):   # Gauss-Newton on the closing edges
    if not K['ne']: P,ok=place(K,a,sg); return a,P,ok
    ea=np.array([e[0] for e in K['extra']]); eb=np.array([e[1] for e in K['extra']])
    def f(a): P,ok=place(K,a,sg); P=np.nan_to_num(P,nan=0,posinf=0,neginf=0); return ((P[:,ea]-P[:,eb])**2).sum(2)-1,P,ok
    for _ in range(it):
        r,P,ok=f(a); J=np.stack([(f(a+1e-6*np.eye(a.shape[1])[k])[0]-r)/1e-6 for k in range(a.shape[1])],2); J=np.clip(np.nan_to_num(J),-50,50); r=np.clip(np.nan_to_num(r),-5,5); d=(np.linalg.pinv(J,rcond=1e-5)@r[...,None])[...,0]; m=np.linalg.norm(d,axis=1); a=a-d*np.minimum(1,.5/np.maximum(m,1e-12))[:,None]
    r,P,ok=f(a); return a,P,ok&(np.abs(r).max(1)<1e-9)
def cone(K,P):   # rows and edge equations for one shape
    F=K['F']; n=K['n']; N=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])/H; G=np.zeros((3*len(F),3*n)); r=0
    for f in range(len(F)):
        for v in F[f]: G[r,3*v:3*v+3]=N[f]; r+=1
    Q=np.zeros((len(K['E']),3*n))
    for r,(a,b) in enumerate(K['E']): d=P[b]-P[a]; Q[r,3*a:3*a+3]=-d; Q[r,3*b:3*b+3]=d
    return G,Q
def moves(K,P,c=None):   # largest one-sided push at the three middle corners
    G,Q=cone(K,P); mid=np.isin(K['F'].ravel(),[0,1,2]); c=-(G[mid].sum(0)) if c is None else c; z=linprog(c,A_ub=np.vstack([-G,G[mid]]),b_ub=np.r_[np.zeros(len(G)),np.ones(mid.sum())],A_eq=Q,b_eq=np.zeros(len(Q)),bounds=(None,None),method='highs'); return (-z.fun,z.x.reshape(-1,3)) if z.status==0 else (None,None)
def balance(K,P,U):   # per complete corner: weight and balance; nan if the motion is not legal there
    sp=np.linalg.norm(U,axis=1); out={}
    for v,q in K['st'].items():
        if sp[v]<1e-12: return None
        R=P[q]-P[v]; D=U[v]/sp[v]; t=R@D; h=np.cross(R,np.roll(R,-1,0))@D; lon=np.arctan2(np.maximum(h,0),.5-t*np.roll(t,-1)).sum()
        if abs(lon-2*np.pi)>1e-3 or h.min()<-1e-7: return None
        th=Tq(t,np.roll(t,-1))+Tq(t,np.roll(t,1)); g=sp[q]/sp[v]; w=worst(t,th,g); c=K['cap'].get(v); val=5**.5-7
        for j,x in enumerate(q): val+=2*min(1,g[j])**S if c and x in c else w[j]
        out[v]=(sp[v]**S,val)
    return out
def pay(K,b):   # the pleat's three corners, with every other corner off the pleats giving 1/7 of itself to each neighbour on a pleat
    n=d=0
    for v,(f,x) in b.items():
        if v<3: n+=f*x; d+=f
        elif v not in K['cap']: k=sum(y<3 for y in K['st'][v])/7; n+=k*f*x; d+=k*f
    return n/d
if __name__=='__main__':
    r=np.random.default_rng(int(sys.argv[2])); secs=float(sys.argv[3])
    for ci in map(int,sys.argv[1].split(',')):
        K=model(CFG[ci]); na,nf=nfree(K); t0=time.time(); tot=simp=emb=mov=0; vals=[]; mv=[]
        while time.time()-t0<secs:
            a=r.uniform(0,2*np.pi,(8000,na)); sg=r.choice([-1,1],(8000,nf)); a,P,ok=fit(K,a,sg); tot+=len(a); ok[ok]&=stars_ok(K,P[ok]); 
            for k in np.where(ok)[0]:
                simp+=1
                if time.time()-t0>secs: break
                if crossings(K,P[k]): continue
                emb+=1; m,U=moves(K,P[k])
                if m is None or m<1e-6: continue
                mov+=1; mv.append((a[k],sg[k])); G,Q=cone(K,P[k]); mid=np.isin(K['F'].ravel(),[0,1,2])
                for _ in range(6):   # corners of the set of motions, and mixtures
                    _,V=moves(K,P[k],-(r.exponential(size=mid.sum())*r.choice([1,-1],mid.sum(),p=[.7,.3]))@G[mid]-1e-3*r.random(len(G))@G)
                    if V is None: continue
                    W=U*r.uniform(0,.3)+V; b=balance(K,P[k],W)
                    if b: vals.append(pay(K,b))
        vals=np.array(vals); print(ci,CFG[ci],'shapes',tot,'stars fine',simp,'no crossing',emb,'can move',mov,'| motions valued',len(vals),'least pay %.2f, median %.2f'%(vals.min(),np.median(vals)) if len(vals) else '',flush=True)
