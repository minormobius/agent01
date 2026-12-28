"""Walk to a legal one-sided motion, then to the least pay. python walk.py <config> <seed> <secs> [legal_*.npz to restart from]"""
from crowd import *
from pc import solve3,dot
import warnings; warnings.filterwarnings('ignore')
ci=int(sys.argv[1]); r=np.random.default_rng(int(sys.argv[2])); secs=float(sys.argv[3]); K=model(CFG[ci]); na,nf=nfree(K); assert not K['ne']; F=K['F']; DIM=2*na+6; C=np.array([[0,0,0],[1.,0,0],[.5,H,0]]); CEN=C.mean(0); full=list(K['st'])
def build(X,sg):
    n=len(X); P,ok=place(K,X[:,:na],sg); Q=np.zeros_like(P); m=X[:,2*na:]
    for i in range(3): Q[:,i,0]=m[:,0]-m[:,2]*(C[i,1]-CEN[1]); Q[:,i,1]=m[:,1]+m[:,2]*(C[i,0]-CEN[0]); Q[:,i,2]=np.exp(np.clip(m[:,3+i],-16,6))
    i=0
    for v in K['order'][3:]:
        q=K['rule'][v]
        if q[0]=='free': a,b=q[1:3]; d,e=P[:,v]-P[:,a],P[:,v]-P[:,b]; N=np.cross(P[:,b]-P[:,a],d)/H; o=next(f for f in F.tolist() if a in f and b in f and v in f); s=1 if (o.index(b)-o.index(a))%3==1 else -1; Q[:,v]=solve3(np.stack([d,e,s*N],1),np.stack([dot(d,Q[:,a]),dot(e,Q[:,b]),np.exp(np.clip(X[:,na+i],-16,6))],1)); i+=1
        else: Q[:,v]=solve3(np.stack([P[:,v]-P[:,x] for x in q[1:]],1),np.stack([dot(P[:,v]-P[:,x],Q[:,x]) for x in q[1:]],1))
    N=np.cross(P[:,F[:,1]]-P[:,F[:,0]],P[:,F[:,2]]-P[:,F[:,0]])/H; sp=np.linalg.norm(Q,axis=2); viol=np.zeros(n)
    for j in range(3): viol+=np.maximum(0,-(N*Q[:,F[:,j]]).sum(2)/np.maximum(sp[:,F[:,j]],1e-12)).sum(1)
    for v in full:   # once round, not more
        R=P[:,K['st'][v]]-P[:,v:v+1]; D=Q[:,v]/np.maximum(sp[:,v:v+1],1e-12); t=dot(R,D[:,None]); h=dot(np.cross(R,np.roll(R,-1,1)),D[:,None]); viol+=np.abs(np.arctan2(np.maximum(h,0),.5-t*np.roll(t,-1,1)).sum(1)-2*np.pi)*.5
    viol=np.where(ok&np.isfinite(viol),viol,99); return P,Q,sp,viol
def paym(P,Q,sp,share=1/7):
    num=np.zeros(len(P)); den=np.zeros(len(P)); parts={}
    for v in full:
        q=K['st'][v]; c=K['cap'].get(v); 
        if c is not None and v>2: continue
        R=P[:,q]-P[:,v:v+1]; D=Q[:,v]/sp[:,v:v+1]; t=dot(R,D[:,None]); th=Tq(t,np.roll(t,-1,1))+Tq(t,np.roll(t,1,1)); g=sp[:,q]/sp[:,v:v+1]; w=worst(t,th,g); val=5**.5-7+sum(2*np.minimum(1,g[:,j])**S if c and x in c else w[:,j] for j,x in enumerate(q)); k=1 if v<3 else share*sum(y<3 for y in q); f=sp[:,v]**S; num+=k*f*val; den+=k*f; parts[v]=val
    return num/den,parts
def score(X,sg):
    P,Q,sp,v=build(X,sg); y=np.where(v<1e-6,paym(P,Q,sp)[0],100+v); return np.where(np.isfinite(y),y,1e4)
t0=time.time(); n=160; m=50
X=np.empty((60000,DIM)); X[:,:na]=r.uniform(0,2*np.pi,(60000,na)); X[:,na:2*na]=r.uniform(-7,1,(60000,na)); X[:,2*na:2*na+3]=r.normal(size=(60000,3)); X[:,2*na+3:]=r.uniform(-4,1.5,(60000,3)); sg=r.choice([-1.,1.],(60000,nf)); y=score(X,sg); i=np.argsort(y)[:n]; X,sg,y=X[i],sg[i],y[i]; first=None
import os
if len(sys.argv)>4 and os.path.exists(sys.argv[4]):
    z=np.load(sys.argv[4]); q=np.resize(np.arange(len(z['y'])),n); X,sg,y=z['X'][q],z['sg'][q],z['y'][q]; first=0
while time.time()-t0<secs:
    fr=(time.time()-t0)/secs; Z=np.repeat(X,m,0); G=np.repeat(sg,m,0); M=r.random(Z.shape)<r.choice([.05,.15,.4],(len(Z),1)); d=r.normal(size=Z.shape)*(.7*(1-fr)+.03)*np.exp(r.uniform(-5,0,(len(Z),1))); d[:,na:2*na]*=4; d[:,2*na+3:]*=3; Z+=M*d; k=r.random(len(Z))<.08; j=r.integers(nf,size=len(Z)); G[k,j[k]]*=-1
    w=score(Z,G).reshape(n,m); a=np.arange(n); T_=.3*max(0,1-1.5*fr); j=(w-T_*r.gumbel(size=w.shape)).argmin(1); wj=w[a,j]; b=(wj<y)|((wj<99)&(y<99)&(wj-y<T_*r.exponential(size=n))); X[b]=Z.reshape(n,m,DIM)[a,j][b]; sg[b]=G.reshape(n,m,nf)[a,j][b]; y[b]=wj[b]
    if first is None and y.min()<99: first=time.time()-t0
    if r.random()<.03: o=np.argsort(y); h=n//8; X[o[-h:]]=X[o[:h]]; sg[o[-h:]]=sg[o[:h]]; y[o[-h:]]=y[o[:h]]
o=np.argsort(y); X,sg,y=X[o],sg[o],y[o]; g=y<99; g.any() and np.savez(os.path.join(os.environ.get('OUT','/tmp'),'legal_%d_%s.npz'%(ci,sys.argv[2])),X=X[g],sg=sg[g],y=y[g]); P,Q,sp,v=build(X[:40],sg[:40]); near=[k for k in range(40) if y[k]<99 and not crossings(K,P[k]) and stars_ok(K,P[k:k+1])[0]]
line='%d %s: legal walkers %d of %d (first after %s s), least violation %.3f; least pay %.3f'%(ci,CFG[ci],(y<99).sum(),n,'-' if first is None else '%.0f'%first,max(0,y[0]-100),y[0])
if near: k=near[0]; p=paym(P[k:k+1],Q[k:k+1],sp[k:k+1])[1]; line+='; without any crossing %.3f, corners %s'%(y[k],{a:round(float(b[0]),2) for a,b in p.items()})
print(line,flush=True)
