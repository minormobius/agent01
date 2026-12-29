"""Transfers for three_rows.py that survive attacks from fresh starts. Each round four processes start anew (every third start grows from corners already known), attack the present transfers,
and hand over their worst corners; a linear programme over all corners ever found picks the next ones. Same environment variables as three_rows.py.
    python harden.py <D> <seed> <secs> <out.json> <start.json or -> <largest coefficient> [corners.npz to go on from]"""
import sys; A2=sys.argv[:]; sys.argv=['x']; from three_rows import *; from multiprocessing import Pool
Ds=[float(A2[1])]
def upright(k,s,r,n):   # a shut ray between two rays that lie on each other and are almost vertical: the family on which the prover got stuck
    q=[]
    while sum(map(len,q))<n: X=new(k,r,60000,True); m=len(X); X[:,14]=SHUT+s; X[:,7]=PI+r.choice([-1,1],m)*np.exp(r.uniform(-9.9,-5,m)); X=X[seven(X)[0]]; q.append(np.column_stack([X,np.full(len(X),Ds[0])]))
    return np.vstack(q)[:n]
def job(a):
    k,seed,c,start,secs=a; r=np.random.default_rng(seed); P=upright(k,int(r.choice(4 if k=='E' and r.random()<.5 else 7)),r,300) if k!='V' and r.random()<.4 else fill(k,r,300,Ds)
    if start is not None and len(start): i=r.integers(len(start),size=150); P[:150]=start[i]; q=np.where(r.random(150)<.5)[0]; P[q,14]=np.floor(P[q,14]/SHUT)*SHUT+r.integers(0,5 if k=='V' else 7,len(q))   # the same corner with its parts dealt out anew
    for u in range(3): P,y=attack(k,P,c,Ds,r,secs/3); o=np.argsort(y); P=P[np.r_[o[:150],o[:75],o[:75]]]; y=y[np.r_[o[:150],o[:75],o[:75]]]
    y,i=np.unique(y,return_index=True); P=P[i]; return k,P[:50],y[:50]
if __name__=='__main__':
    r=np.random.default_rng(int(A2[2])); secs=float(A2[3]); box=float(A2[6]); t0=time.time(); c=np.array(json.load(open(A2[5]))['c']) if A2[5]!='-' else C0.copy(); H_={k:[] for k in 'VWE'}
    if len(A2)>7: q=np.load(A2[7]); q={k:q[k] if q[k].shape[1]==16 else np.zeros((0,16)) if k=='V' else np.insert(q[k],14,0,axis=1) for k in 'VWE'}; H_={k:[q[k][val(k,q[k],c)<1e3]] for k in 'VWE'}
    it=0; order='VWEVWEVEWVEW'; KK=[];AK=[]
    W0={k:np.vstack(H_[k])[np.argsort(val(k,np.vstack(H_[k]),c))[:600]] for k in 'WE'}   # the weakest corners known are attacked again and again
    with Pool(4) as pool:
        for k in 'VWE': H_[k].insert(0,fill(k,r,300,Ds))
        while time.time()-t0<secs:
            it+=1; T=float(os.environ.get('ATT') or (8 if it<8 else 16)); jobs=[(k,int(r.integers(2**62)),c,(np.vstack(H_['V'][-12:]) if k=='V' else np.vstack(H_['W'][-12:]+H_['E'][-12:]+[W0['W'],W0['E'],W0['E']])) if r.random()<.6 else None,T) for k in (order[(it*4+i)%12] for i in range(4))]; res=pool.map(job,jobs); msg=[]
            for k,P,y in res: H_[k].append(P); msg.append('%s %.3f'%(k,y[0]))
            c2=c; mu=None; H1={k:np.vstack(H_[k]) for k in 'VWE'}; now=None
            for rep in range(6):   # cutting planes: with free weights a corner is one condition for every choice of weights, so old cuts stay
                X=[rowsof(k,H1[k],c2) for k in 'VWE']; kk=np.concatenate([x[0] for x in X]); AA=np.vstack([x[1] for x in X]); v=kk+AA@c2
                if now is None: now=float(v.min())
                if mu is not None and v.min()>mu-.01: break
                o=np.argsort(v)[:1500]; KK.append(kk[o]); AK.append(AA[o]); K1=np.concatenate(KK); A1=np.vstack(AK); w=K1+A1@c2; q=np.argsort(w)[:9000]; c3,mu=solve(K1[q],A1[q],box)
                if len(K1)>30000: q=np.argsort(K1+A1@(c3 if c3 is not None else c2))[:15000]; KK=[K1[q]]; AK=[A1[q]]
                if c3 is None: break
                c2=c3
            print('round %d %.0fs: fresh attacks %s | corners kept %d, least of them %.3f, ceiling %.4f (%d cuts rounds)'%(it,time.time()-t0,'  '.join(sorted(msg)),len(v),now,mu if mu is not None else np.nan,rep),flush=True)
            json.dump(dict(c=c2.tolist(),least=now,ceiling=mu),open(A2[4],'w')); np.savez(A2[4].replace('.json','.npz'),**{k:np.vstack(H_[k]) for k in 'VWE'})
            if mu is None: continue
            if mu<.02: print('no choice of these transfers works'); break
            c=c2; W0={k:H1[k][np.argsort(val(k,H1[k],c))[:600]] for k in 'WE'}
