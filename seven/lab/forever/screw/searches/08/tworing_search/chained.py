"""The harder contest behind tworing.md: attacks that start from the patches the last attack found. Needs numpy, scipy and jax.
    SPHI=0.05 python3 chained.py EXPONENT SECONDS PROCESSES TAG
Each cycle refits the rule to all patches, then attacks it six times in a row, 40 s each, every time from the lowest and mutually
different patches so far, half of the attackers with crossing forbidden. All patches found are kept. State in chained_TAG.pkl."""
import sys,os; os.environ.setdefault('CHARG',' '.join(sys.argv[1:5])); s,sec,NPK,tag0=os.environ['CHARG'].split(); sys.argv=['x',s,'0','4','x']; from contest import *
if __name__=='__main__':
    fn=f'chained_{tag0}.pkl'; T0=time.time(); st=pickle.load(open(fn,'rb')) if os.path.exists(fn) else {}; X=st.get('X'); c=st.get('cB'); cy=st.get('cy',0)
    if X is None: X=np.array([x for x in np.load(os.path.join(HERE,'..','tworing.npz'))['hard'] if ok(x)])
    Y=np.concatenate([np.array(TB(X[i:i+4000])) for i in range(0,len(X),4000)]); r=np.random.default_rng([7,int(time.time())]); pool=get_context('spawn').Pool(int(NPK))
    while time.time()-T0<float(sec):
        cy+=1; c,m=lpfit(Y,c,1e4); pickle.dump(dict(X=X,cB=c,mB=m,s=S0,cy=cy),open(fn,'wb')); v=Y@c; i=np.argsort(v)[:400]; P,q=X[i],v[i]; low=[]
        if m<1e-6: print('balanced'); break
        for k in range(6):
            w=pool.map(anyattack,[(3*(z%2),(int(r.integers(1<<31)),[c],P[r.permutation(len(P))[:150]] if z%2 else P[:40],[],40.)) for z in range(int(NPK))],chunksize=1); W=[o for a in w for o in a[1]]
            if not W: continue
            N=np.array([o[2] for o in W]); yn=np.array(TB(N)); X=np.r_[X,N]; Y=np.r_[Y,yn]; P=np.r_[P,N]; q=np.r_[q,yn@c]; o=np.argsort(q); keep=[]
            for j in o:
                if all(np.linalg.norm(P[j,:87]-P[z,:87])>.02 for z in keep[-150:]): keep.append(j)
                if len(keep)==250: break
            P,q=P[keep],q[keep]; low.append(round(float(q[0]),1))
        print(tag0,'cycle',cy,'%ds'%(time.time()-T0),'patches',len(X),'fitted margin %.3f'%m,'lowest after each chained attack',low,flush=True)
