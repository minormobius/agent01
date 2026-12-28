"""Descent along narrow valleys for one_still.py and four_stars.py: islands of walkers that step by differences of each other (differential evolution), all numbers together.
    The second flap is written as its distance (a log) from the edge of the legal shapes, because the worst corners lie on that edge.
    With SOFT=1 the conditions are slopes during the first 60% of the time, steeper and steeper, and walls again at the end.
    python valley.py <one | four> <s> <seed> <secs> <islands> <files saved by those scripts or by this one…>"""
import os,sys,numpy as np,time; import four_stars as F, one_still as O; from four_stars import *
kind=sys.argv[1]; s=float(sys.argv[2]); F.S0=s; r=np.random.default_rng(int(sys.argv[3])); secs=float(sys.argv[4]); I=int(sys.argv[5]); D=[np.load(f) for f in sys.argv[6:]]; key='Y' if kind=='one' else 'X'; dY=7 if kind=='one' else 10
def faces(x,y,side):   # least height of the normals of the four outer faces over the flat part: the three-step condition of screw/spokes.md
    n=len(x); Z=np.zeros((n,10)); Z[:,0]=x; Z[:,1]=y; Z[:,3]=np.pi/2; Z[:,5:9]=-60; Z[:,9]=side; ok,R,_,_=C.star(Z); return np.where(ok,np.cross(R[:,:4],R[:,1:])[:,:,2].min(1),-1)
xt=np.linspace(1e-3,np.pi/2+.2,40001); edge={}
for side in (-1.,1.):
    lo=np.zeros(len(xt)); hi=np.full(len(xt),np.pi/2); good=faces(xt,hi-1e-9,side)>=0
    for _ in range(45): m=(lo+hi)/2; g=faces(xt,m,side)>=0; hi=np.where(g,m,hi); lo=np.where(g,lo,m)
    edge[side]=np.where(good,hi,np.nan); print('side %d: legal for first flap %.2f to %.2f, edge at 20, 35.264, 75 deg: %s'%(side,*(np.degrees(xt[good][[0,-1]]) if good.any() else (0,0)),np.degrees(np.interp(np.radians([20,35.2644,75]),xt,edge[side])).round(3)))
def out(V):   # inner numbers to those of the other scripts
    V=V.copy(); e=np.where(V[:,dY-1]<0,np.interp(V[:,0],xt,edge[-1.]),np.interp(V[:,0],xt,edge[1.])); V[:,1]=e+np.exp(np.clip(V[:,1],-40,1)); return np.where(np.isfinite(V),V,9.)
def inn(V): V=V.copy(); e=np.where(V[:,dY-1]<0,np.interp(V[:,0],xt,edge[-1.]),np.interp(V[:,0],xt,edge[1.])); V[:,1]=np.log(np.maximum(V[:,1]-e,1e-9)); return V
f0=(lambda V:O.val(V[:,:dY],V[:,dY:].reshape(-1,3,7),s)) if kind=='one' else (lambda V:total(V[:,:dY],s,V[:,dY:].reshape(-1,3,7)))
V=np.vstack([np.column_stack([d[key],d['Q'].reshape(len(d[key]),-1)]) for d in D]); sg=[dY-1]+[dY+7*j+6 for j in range(3)]; lg=([4,5] if kind=='one' else [5,6,7,8])+[dY+7*j+k for j in range(3) for k in (3,4,5)]
f=lambda V:f0(out(V)); V=inn(V[f0(V)<1e3]); y=f(V); print('distance from the edge of the best starts (deg):',np.degrees(np.exp(V[np.argsort(y)[:8],1])).round(5)); V=V[y<1e3]; y=y[y<1e3]; o=np.argsort(y); V,y=V[o],y[o]; pick=[]   # one seed per island: the best ones that differ
for i in range(len(V)):
    if all(np.abs(V[i,:3]-V[j,:3]).max()>.02 or (V[i,sg]!=V[j,sg]).any() for j in pick): pick.append(i)
    if len(pick)==I: break
pick=[pick[i%len(pick)] for i in range(I)]; M=70; sc=np.ones(V.shape[1]); sc[lg]=4; sc[1]=4; sc[sg]=0; P=np.repeat(V[pick],M,0); Y=np.full(I*M,1e3); Y[::M]=y[pick]; P[::M]=V[pick]
for e in (.1,.03,.01,3e-3,1e-3,1e-4,1e-5,1e-6):   # a legal cloud round each seed
    for _ in range(6): b=np.flatnonzero(Y>=1e3); Z=P[b//M*M]+e*r.normal(size=(len(b),len(sc)))*sc*(r.random((len(b),len(sc)))<.5); w=f(Z); g=w<1e3; P[b[g]]=Z[g]; Y[b[g]]=w[g]
b=Y>=1e3; P[b]=P[np.flatnonzero(b)//M*M]; Y[b]=Y[np.flatnonzero(b)//M*M]; st=Y.reshape(I,M).min(1); t0=time.time(); it=0; n=len(P); base=np.arange(n)//M*M
SOFT=[(.0,3.),(.15,10.),(.3,40.),(.42,200.),(.52,2e3),(.6,3e4),(.7,1e6),(.78,3e7),(.85,0.)] if os.environ.get('SOFT') else []
while time.time()-t0<secs:
    if SOFT and (time.time()-t0)/secs>=SOFT[0][0]:
        pp=SOFT.pop(0)[1]; Yold=Y; C.PEN=pp; Y=f(P)
        if pp==0 and (Y>=1e3).any():   # back to walls: the legal walkers of an island are copied over the others
            for k in range(I): g=np.arange(k*M,k*M+M); ok=g[Y[g]<1e3]; bad=g[Y[g]>=1e3]; P[bad]=P[r.choice(ok,len(bad))] if len(ok) else P[bad]
            Y=f(P); print('islands with legal walkers at the end: %d of %d'%((Y.reshape(I,M)<1e3).any(1).sum(),I))
    it+=1; a,b,c,d=(base+r.integers(M,size=n) for _ in range(4)); best=base+np.repeat(Y.reshape(I,M).argmin(1),M); u=r.random(n)[:,None]; G=np.where(r.random(n)<.1,1.,r.uniform(.2,.9,n))[:,None]; cr=r.random((n,len(sc)))<r.choice([.1,.4,1.],(n,1))
    Z=P+np.where(u<.35,G*(P[best]-P)+G*(P[a]-P[b]),np.where(u<.8,G*(P[a]-P[b])+(u<.6)*G*(P[c]-P[d]),r.normal(size=P.shape)*sc*np.exp(r.uniform(-14,-1,(n,1)))))*cr+1e-7*r.normal(size=P.shape)*sc*(r.random((n,1))<.3); Z[:,sg]=P[:,sg]; Z[:,lg]=np.maximum(Z[:,lg],-49); Z[:,1]=np.maximum(Z[:,1],-25)
    w=f(Z); g=w<=Y; P[g]=Z[g]; Y[g]=w[g]
e=Y.reshape(I,M).min(1); i=Y.argmin(); print(kind,'s %.3g seed %s, %d rounds; islands'%(s,sys.argv[3],it),[(round(float(a),3),round(float(b),3)) for a,b in sorted(zip(st,e),key=lambda q:q[1])]); P=out(P); v=P[i:i+1]; T,y1,z,g,B,k=(O.val(v[:,:dY],v[:,dY:].reshape(1,3,7),s,True) if kind=='one' else total(v[:,:dY],s,v[:,dY:].reshape(1,3,7),True))
print('   least %.4f | S %.4f z %s g %s balances w e t %s K %s |'%(T[0],y1[0],z[0].round(4),g[0].round(5),B[0].round(4),k[0].round(4)),'numbers',v[0,:dY].round(4).tolist()); o=np.argsort(Y)[:200:5]; np.savez('val_%s_%s_%s.npz'%(kind,sys.argv[2],sys.argv[3]),**{key:P[o,:dY],'Q':P[o,dY:].reshape(-1,3,7),'y':Y[o]})
