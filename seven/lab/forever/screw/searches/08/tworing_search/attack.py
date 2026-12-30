"""Attack a frozen rule. args: contest_TAG.pkl  exponent  seed  seconds  processes  rand|stars|uncross|wander   (SPHI as in the contest)"""
import sys,os; os.environ.setdefault('SARG',' '.join(sys.argv[1:7])); fn,s,seed,T,NP,mode=os.environ['SARG'].split(); sys.argv=['x',s,'0','1','x']; from contest import *; from cross import *
def uncross(a):
    """pull a crossing patch apart by random relaxations, then attack"""
    seed,cs,Xs,stars,T=a; rng=np.random.default_rng(seed); Q=pairs(two.FA); t0=time.time(); out=[]; k=0
    while time.time()-t0<T:
        x=Xs[rng.integers(len(Xs))].copy(); good=None
        for sg in 10**rng.uniform(-2.5,-.2,12):
            y=x+rng.normal(0,sg,174)*np.r_[np.ones(87),np.repeat(np.linalg.norm(x[87:].reshape(29,3),axis=1),3)]
            try: y=feas(y,60,0.)
            except Exception: y=None
            if y is not None and ok(y) and crossings(y[:87].reshape(1,29,3),Q)[0]==0: good=y; break
        k+=1
        if good is None: continue
        os.environ['WARM']='1'
        try: _,o=attackf((int(rng.integers(1<<31)),cs,[good],[],2.))
        finally: os.environ.pop('WARM',None)
        out+=o
    return k,out
def wander(a):
    """drive a patch far away with random objectives, then attack the rule from there"""
    seed,cs,Xs,sc,T=a; rng=np.random.default_rng(seed); t0=time.time(); out=[]; k=0; os.environ['WARM']='1'
    while time.time()-t0<T:
        x=Xs[rng.integers(len(Xs))]; k+=1; x0=x
        for _ in range(rng.integers(1,4)):
            c=rng.normal(0,1,len(sc))/sc*(rng.random(len(sc))<.1)
            _,o=attackf((int(rng.integers(1<<31)),[c],[x],[],.6))
            if o: x=o[-1][2]
        _,o=attackf((int(rng.integers(1<<31)),cs,[x],[],1.5)); out+=[(q[0],float(np.linalg.norm(x[:87]-x0[:87])),q[2]) for q in o]
    return k,out
if __name__=='__main__':
    d=pickle.load(open(fn,'rb')); c=d['cB']; T=float(T); NP=int(NP); import json
    if mode=='stars': st=np.concatenate([np.array(e['stars']) for e in RJ['balanced']])
    else: st=[]
    X=np.load(os.path.join(HERE,'..','tworing.npz'))['bal_one_0.075'][:,1:] if mode=='uncross' else []
    if mode=='wander': X=d['X'][::7]; from cross import pairs as pr_; Qp=pr_(two.FA); X=X[np.concatenate([crossings(X[i:i+500,:87].reshape(-1,29,3),Qp) for i in range(0,len(X),500)])==0]; st=np.percentile(abs(np.array(TB(X))),90,axis=0)+1e-6
    pool=get_context('spawn').Pool(NP); W=pool.map(dict(uncross=uncross,wander=wander).get(mode,attackf),[(int(seed)*1000+i,[c],X,st,T) for i in range(NP)]); o=[q for w in W for q in w[1]]
    v=np.array([q[0] for q in o]); X=np.array([q[2] for q in o]); print(mode,'s',s,'fitted margin %.3f'%d['mB'],'starts',sum(w[0] for w in W),'finished',len(v),'negative',(v<0).sum(),'below margin',(v<d['mB']).sum(),'lowest',np.sort(v)[:6].round(2),flush=True); print('median distance wandered',np.median([q[1] for q in o])); np.save(f'attack_{mode}_{s}_{seed}.npy',X[np.argsort(v)[:200]])
