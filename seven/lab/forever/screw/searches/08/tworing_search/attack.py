"""Fresh attacks on the finished rule of tworing.npz.   SPHI=0.05 python3 attack.py EXPONENT SEED SECONDS"""
import sys; s,seed,sec=sys.argv[1:4]; sys.argv=['x',s,'0','4','x']; from contest import *
if __name__=='__main__':
    z=np.load(os.path.join(HERE,'..','tworing.npz')); c=z['rule_0.05']; X=np.array([x for x in z['hard'] if ok(x)]); stars=np.concatenate([np.array(e['stars']) for e in RJ['balanced']]); r=np.random.default_rng(int(seed)); pool=get_context('spawn').Pool(4); W=[]; t=time.time(); n=0
    while time.time()-t<float(sec):
        w=pool.map(anyattack,[(i,(int(r.integers(1<<31)),[c],X,stars,min(60.,float(sec)))) for i in range(4)],chunksize=1); n+=sum(q[0] for q in w); W+=[o for q in w for o in q[1]]
    v=np.array([w[0] for w in W]); print('exponent',s,'attacks',n,'finished patches',len(v),'negative',(v<0).sum(),'lowest',np.sort(v)[:6].round(2))
