"""One lone pleat, a purely local claim: take any k corners in a row on the pleat, each with its share of ring one (a corner of ring one splits its balance
equally over its neighbours on the pleat). Is the sum of weight times balance ever negative? Weights are speed^S. A payment never exceeds the balance times the smaller of the two weights (Astra's rule), so the result also holds for capped weights. The motion is free, the shape repeats.
    python local.py <seed> <secs> <N, even> <k in a row> [first part of the time, default .3] [quiet | alone | debt | ring]
    In the first part only the speeds count: as uneven as possible along the pleat, or with 'quiet' one corner as fast as possible against its three outer neighbours,
    or with 'alone' one corner as fast as possible against the other corners of the pleat.
    'debt' looks only for the largest debt of a pleat corner, 'ring' only for the poorest corner of ring one."""
import sys; A0=sys.argv[:]; sys.argv=[A0[0],A0[1],A0[2],A0[3],'1']
from free_motion import *
K=int(A0[4]); pre=float(A0[5]) if len(A0)>5 else .3
NX=[ZIG[c][0] for c in range(3)]    # (label, turns on) of the next corner of the pleat
PAY={v:[(x,d[v,x]) for x in ST[v] if x<3 and (v,x) in d] for v in range(3,9)}
assert sorted(map(len,PAY.values()))==[1,1,1,2,2,2],PAY
def local(X):
    P,Q,u,ok=full(X); n=len(X); val=np.zeros((n,N,9))
    for v in range(9):
        r=ST[v]; R=P[:,r]-P[:,v:v+1]; D=Q[:,:,v]/u[:,:,v,None]; t=np.einsum('nkj,nsj->nsk',R,D); tn=np.roll(t,-1,2); h=np.einsum('nkj,nsj->nsk',np.cross(R,np.roll(R,-1,1)),D); ok&=(np.abs(np.arctan2(np.maximum(h,0),.5-t*tn).sum(2)-2*np.pi)<1e-3).all(1); th=Tq(t,tn)+Tq(t,np.roll(t,1,2)); gs=np.stack([np.roll(u[:,:,x],-(d[v,x] if (v,x) in d else 0),1) for x in r],2)/u[:,:,v,None]; w=worst(t,th,gs)
        if v<3:
            x=5**.5-7+sum(w[:,:,j] for j in range(5) if r[j]>2)+sum(np.minimum(1,gs[:,:,j])**S for j in range(5) if r[j]<3)
            for y,k in ZIG[v]: x=x+np.minimum(1,np.roll(u[:,:,y],-k,1)/u[:,:,v])**S
        else: x=5**.5-7+w.sum(2)
        val[:,:,v]=x
    f=u[:,:,:9]**S; e=f*val; a=e[:,:,:3].copy()
    for v,L in PAY.items():
        for x,k in L: B=np.roll(val[:,:,v],k,1); w=np.roll(f[:,:,v],k,1); a[:,:,x]+=np.where(B>0,np.minimum(w,f[:,:,x]),w)*B/len(L)
    num=0; den=0; at=[(c,0) for c in range(3)]; num=np.zeros((n,N,3)); den=np.zeros((n,N,3))
    for c in range(3):
        x,k=c,0
        for _ in range(K): num[:,:,c]+=np.roll(a[:,:,x],-k,1); den[:,:,c]+=np.roll(f[:,:,x],-k,1); y,q=NX[x]; x,k=y,k+q
    z=num/den
    if A0[-1]=='debt': z=val[:,:,:3]
    if A0[-1]=='ring': z=val[:,:,3:9]
    y=z.min((1,2)); return np.where(ok&np.isfinite(y),y,1e3),z,val,u
def spread(sp):
    l=np.log(sp)
    if A0[-1]=='alone': q=np.sort(l[:,:,:3].reshape(len(l),-1),1); return q[:,-1]-q[:,-2]
    if A0[-1]!='quiet': return l[:,:,:3].max((1,2))-l[:,:,:3].min((1,2))
    o=np.full(l[:,:,:3].shape,-1e9)
    for v,L in PAY.items():
        for x,k in L: o[:,:,x]=np.maximum(o[:,:,x],np.roll(l[:,:,v],k,1))
    return (l[:,:,:3]-o).max((1,2))
if __name__=='__main__':
    r=np.random.default_rng(int(A0[1])); secs=float(A0[2]); t0=time.time(); np.set_printoptions(precision=2,suppress=True,linewidth=220)
    X=np.array([lift(x) for x in map(params,ALL) if x is not None]); y=local(X)[0]; X=X[y<1e3]; y=y[y<1e3]; print('start',len(X),'least %.3f'%y.min()); X=X[r.integers(len(X),size=32)]; y=local(X)[0]; m=50; a=np.arange(32); gen=0; best=(1e3,None); D0=X.shape[1]; sg=slice(D0-nr,D0); mode=0
    while time.time()-t0<secs:
        fr=(time.time()-t0)/secs; g2=max(0,(fr-pre)/(1-pre)); T_=.2*max(0,1-1.6*g2); Z=np.repeat(X,m,0); M=r.random(Z.shape)<r.choice([.02,.06,.2],(len(Z),1)); D=r.normal(size=Z.shape)*(.6*(1-g2)+.02)*np.exp(r.uniform(-5,0,(len(Z),1))); D[:,nf+3:]*=4; D[:,sg]=0; Z=Z+M*D; q=r.random(len(Z))<.03; Z[q,sg.start+r.integers(nr,size=q.sum())]*=-1;
        w,_,_,sp=local(Z); b=w.min(); 
        if b<best[0]: best=(b,Z[w.argmin()].copy())
        w=w.reshape(-1,m)
        if fr<pre: w=np.where(w<1e3,-spread(sp).reshape(-1,m),1e3); T_=0; y=np.full(32,1e3) if gen==0 else y
        elif not mode: mode=1; print('first part: factor up to %.3g'%np.exp(-y.min())); y=local(X)[0]; continue
        j=(w-T_*r.gumbel(size=w.shape)).argmin(1); wj=w[a,j]; b=(wj<y)|((wj<1e3)&(wj-y<T_*r.exponential(size=32))); X[b]=Z.reshape(-1,m,D0)[a,j][b]; y[b]=wj[b]; gen+=1
        if gen%20==0 and mode and T_<.08: o=np.argsort(y); X[o[-6:]]=X[o[:6]]; y[o[-6:]]=y[o[:6]]
    b,x=best; _,z,v,sp=local(x[None]); i=np.unravel_index(z[0].argmin(),z[0].shape); s=np.roll(sp[0],-i[0],0); print('that factor here %.3g |'%np.exp(spread(sp))[0],'N %d, %d in a row, %d gens: least %.3f at corner %d | speeds of the pleat from there'%(N,K,gen,b,i[1]),(s[:,:3]/s[:,:9].max()).ravel(),'balances',np.roll(v[0],-i[0],0)[:2,:3].ravel(),'ring one',np.roll(v[0],-i[0],0)[0,3:9],flush=True)
