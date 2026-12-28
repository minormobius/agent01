"""Bookkeeping of stars.py: for random coefficients the pieces, added over a real two-ring sheet with a free motion, must equal the true total of faces.py (triangles minus what the pleat owes).
    python stars_check.py <s>"""
import sys; sv=sys.argv[1]; sys.argv=['x','1','1','2',sv,'2']; import faces as F; sys.argv=['x',sv,'1','1']; import stars as T; import numpy as np
r=np.random.default_rng(3); X=np.array([F.lift(x) for x in map(F.params,F.ALL) if x is not None]); y=F.score(X)[0]; X=np.repeat(X[y<1e3],60,0); X=X+(r.random(X.shape)<.3)*r.normal(size=X.shape)*.05*(np.arange(X.shape[1])<X.shape[1]-F.nr)
C,o,f,ok,P,Q=F.tally(X); X,C,o,P,Q=X[ok],C[ok],o[ok],P[ok],Q[ok]; n,N=len(X),F.N; sp=np.linalg.norm(Q,axis=3); sc=1/np.linalg.norm(F.full(X)[1][:,:,:9],axis=3).max((1,2)); H=T.H
nm='VWE34567'; kinds=[]
for t in F.FACES:
    k=''.join(nm[x//3] for x in t)
    for i in range(3):
        if k[i:]+k[:i] in T.FACE: kinds.append((k[i:]+k[:i],t[i:]+t[:i])); break
assert len(kinds)==len(F.FACES)
at=lambda A,x,k:np.roll(A[:,:,x],-k,1); d=F.d; rng=np.random.default_rng(5); co=rng.normal(size=(4,T.NV)); co[:,T.MU]=0; tot=np.zeros((n,4))
for k,t in kinds:
    p=P[:,list(t)]; e1=p[:,1]-p[:,0]; e3=np.cross(e1,p[:,2]-p[:,0])/H; M=np.stack([e1,np.cross(e3,e1),e3],1); U=np.stack([Q[:,:,t[0]],at(Q,t[1],d[t[0],t[1]]),at(Q,t[2],d[t[0],t[2]])],2); U=np.einsum('nab,nsib->nsia',M,U)
    R,b=T.frow(k,U.reshape(-1,3,3),raw=True); tot+=(R@co.T+b[:,None]).reshape(n,N,4).sum(1)
for v in range(9):
    kv=nm[v//3]; ray,Cn=T.STAR[kv]; lab=[]
    for k,i in Cn: lab.append([t[(i+1)%3] for q,t in kinds if q==k and t[i]==v][0])
    if kv=='V': k,i=Cn[-1]; lab.append([t[(i+2)%3] for q,t in kinds if q==k and t[i]==v][0])
    D=Q[:,:,v]/sp[:,:,v,None]; tt=[]; u=[]
    for x in lab: tt.append(np.einsum('nj,nsj->ns',P[:,x]-P[:,v],D)); u.append(at(sp,x,d[v,x])/sp[:,:,v])
    if kv=='V': (nx,a),(pv,b)=F.ZIG[v]; assert nx==lab[4] and pv==lab[0]; u+=[at(sp,nx,a)/sp[:,:,v],at(sp,pv,b)/sp[:,:,v]]
    R=T.srow(kv,np.stack(tt,2).reshape(n*N,-1),direct=np.stack(u,2).reshape(n*N,-1)); tot+=((R@co.T).reshape(n,N,4)*(sp[:,:,v]**T.s)[:,:,None]).sum(1)
want=(C-o)[:,None]; print('s %s: %d poses, 4 random choices of %d numbers: largest gap %.1e, sizes of the true totals %.2f to %.2f'%(sv,n,T.NV,np.abs(tot-want).max(),want.min(),want.max()))
