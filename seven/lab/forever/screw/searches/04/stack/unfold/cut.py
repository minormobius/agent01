"""Order fixed: strip triangles while at least K corner pairs stay locked, judged exactly by lockset.py.   cut.py BASE CENTRE SECONDS OUT SEED   env FIX (with a start motion), PATCH, K, LOCKS=output of lockset.py for the whole patch, STEP=first chunk"""
import os,sys,json,time,io,contextlib,numpy as np
base,cen,secs,out,seed=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4],int(sys.argv[5]);t0=time.time();src=open('lockset.py').read();rg=np.random.default_rng(seed);K=int(os.environ.get('K','10'))
full=sorted(json.load(open(os.environ['PATCH'][1:]))['patch']);D=json.load(open(os.environ['FIX']));os.environ['IDLE']='4';Z_=json.load(open(os.environ['LOCKS']));LK=[tuple(p) for p in Z_['locked']];MV=[dict(zip(Z_['ids'],map(np.array,u))) for u in Z_['moves']]
def test(keep,zero=3):
    keep=sorted(keep);k={full.index(f):n for n,f in enumerate(keep)};json.dump({'patch':keep},open('_p'+out,'w'))
    json.dump({'P':[],'order':[[k[a],k[b]] for a,b in D['order'] if a in k and b in k]},open('_o'+out,'w'))
    s2=src.replace("left=set(ps);z0=0;t=0;bad=0;mov=[]\n","left={tuple(sorted((ix[a],ix[b]))) for a,b in LK if a in ix and b in ix}&set(ps);z0=0;t=0;bad=0;mov=[np.array([M_[int(v)] for v in used]) for M_ in MV]\n").replace("uu=(np.array(Dm['P'])-w).ravel();uu=uu/max(abs(uu).max(),1e-9)*20","uu=np.zeros(n3)").replace("uu=(np.array(Dm['P'])-w).ravel();uu=uu/abs(uu).max()*20","uu=np.zeros(n3)");os.environ.update(PATCH='@_p'+out,FIX='_o'+out,ZERO=str(zero),FAST='8');sys.argv=['x',base,cen,'6','40','_x'+out,str(int(rg.integers(1e6)))]
    ns={'KEEPK':K,'LK':LK,'MV':MV,'__name__':'x'}
    with contextlib.redirect_stdout(io.StringIO()): exec(s2,ns)
    return ns['L_'] if len(ns['L_'])>=K and ns['z0']>=zero else False
r=test(full);print('whole patch locked',len(r) if r else 0,f'{time.time()-t0:.0f}s',flush=True)
keep=list(full);step=int(os.environ.get('STEP','24'));n=0
while step>=1:
    ex=list(keep);rg.shuffle(ex);ch=False
    for i in range(0,len(ex),step):
        if time.time()-t0>secs: break
        c=[f for f in keep if f not in set(ex[i:i+step])];n+=1
        if len(c)>3 and test(c): keep=c;ch=True
    print(f'{time.time()-t0:.0f}s chunks of {step}: {len(keep)} triangles left, tests {n}',flush=True);json.dump({'patch':[int(f) for f in keep],'done':step},open(out,'w'))
    if time.time()-t0>secs: break
    step=step//2 if step>1 else (1 if ch else 0)
r=test(keep,8);print('final',len(keep),'triangles, locked',len(r) if r else 0,r)
