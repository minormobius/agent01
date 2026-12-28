"""The fully crowded patch (configuration 12) closes up: twelve corners, twenty faces, five at each. How many different shapes, and what is the area-weighted sum of a motion?"""
from crowd import *
K=model(CFG[12]); r=np.random.default_rng(1); na,nf=nfree(K); print('corners',K['n'],'faces listed',len(K['F'])); t0=time.time(); seen={}
from collections import Counter
while time.time()-t0<40:
    a=r.uniform(0,2*np.pi,(8000,na)); sg=r.choice([-1,1],(8000,nf)); a,P,ok=fit(K,a,sg); ok[ok]&=stars_ok(K,P[ok])
    for k in np.where(ok)[0]:
        if crossings(K,P[k]): continue
        d=np.linalg.norm(P[k][:,None]-P[k][None],axis=2); key=tuple(np.round(np.sort(d[np.triu_indices(K['n'],1)]),4))
        if key in seen: seen[key][0]+=1; continue
        G,Q=cone(K,P[k]); rk=np.linalg.matrix_rank(Q,tol=1e-7); seen[key]=[1,K['n']*3-rk-6,round(d.max(),3)]
print('different shapes',len(seen),'(times found, free motions beyond moving rigidly, width):',sorted(seen.values(),reverse=True)[:12])
