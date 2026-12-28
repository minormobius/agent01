"""The searches of faces.py and local.py, started from Codex's example with two nearly still tips (screw/two_still.md) instead of ordinary sheets, with steps down to 1e-9 so that slow tips can stay slow.
    python from_still.py <local | faces> <s, for faces> <seed> <secs> <folder of Codex's note>"""
import sys,json; what,s_,seed,secs,DIRC=sys.argv[1:6]; seed=int(seed); secs=float(secs)
if what=='faces': sys.argv=['x','1','1','2',s_,'2']; from faces import *; val=lambda X:score(X)[0]
else: sys.argv=['x','1','1','2','1']; from local import *; val=lambda X:local(X)[0]
sys.path.insert(0,DIRC); import two_still as TS
fl=lambda p:np.array([[float((c.lo+c.hi)/2/TS.Q) for c in x] for x in p]); j=json.load(open(DIRC+'/two_still.json')); p=TS.positions(j); u=fl(TS.stationary(p,j['rates'])); z=fl(TS.flex(p,j['vertical'],True)); P=fl(p); r=np.random.default_rng(seed); X=[]; EPS=(1e-6,1e-5,1e-4,1e-3,1e-2,.03,.1,.3,1,3)
for eps in EPS:
    U=u+eps*z; x=np.zeros(DIM); e=lambda y:np.log(max(y,1e-9)); om=U[1,1]-U[0,1]; x[2]=om; x[0]=U[0,0]+om*(C[0,1]-CEN[1]); x[1]=U[0,1]-om*(C[0,0]-CEN[0]); x[3:6]=[e(U[k,2]) for k in range(3)]
    for i,v in enumerate(free): a,b=F[v]; k=P[b]-P[a]; c=P[third[v]]-P[a]; dd=P[v]-P[a]; c=c-k*(c@k); dd=dd-k*(dd@k); x[6+i]=np.arctan2(k@np.cross(c,dd),c@dd); x[6+nf+i]=e(np.cross(P[b]-P[a],P[v]-P[a])/H@U[v])
    for i,v in enumerate(root): a,b,c=nb[v]; x[6+2*nf+i]=np.sign(np.cross(P[b]-P[a],P[c]-P[a])@(P[v]-P[a]))
    X.append(lift(x))
X=np.array(X); y=val(X); print(what,s_,'at eps',EPS,':',y.round(3)); X=X[y<1e3]; assert len(X); X=X[r.integers(len(X),size=32)]; y=val(X); m=50; a=np.arange(32); t0=time.time(); D0=X.shape[1]
while time.time()-t0<secs:
    fr=(time.time()-t0)/secs; Z=np.repeat(X,m,0); M=r.random(Z.shape)<r.choice([.02,.06,.2],(len(Z),1)); D=r.normal(size=Z.shape)*np.exp(r.uniform(-20,-.5,(len(Z),1))); D[:,nf+3:-nr]*=4; D[:,-nr:]=0; Z=Z+M*D; T_=.05*max(0,1-1.6*fr); w=val(Z).reshape(-1,m); q=(w-T_*r.gumbel(size=w.shape)).argmin(1); wj=w[a,q]; b=(wj<y)|((wj<1e3)&(wj-y<T_*r.exponential(size=32))); X[b]=Z.reshape(-1,m,D0)[a,q][b]; y[b]=wj[b]
k=y.argmin(); _,Q,sp,_=full(X[k:k+1]); print(what,s_,'least from there %.4f'%y.min(),'| speeds of pleat, W, E, first turn',(sp[0,0,:9]/sp[0,:,:9].max()).round(4),'second',(sp[0,1,:9]/sp[0,:,:9].max()).round(4))
