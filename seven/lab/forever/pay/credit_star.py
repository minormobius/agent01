"""Codex's revised score of a pleat corner (screw/credit.md), alone, over everything the five free edges a, w, e, t, b at that corner allow. No payment from any neighbour is counted.
    S = sum over W of z K + z_E (K_E - 2 rho) + rho sum over W of z (1 - z_WE),     z = min(1, ratio^s), K the rule of corner_box.
Nine numbers: two flap angles, direction of motion, spin, two heights along the pleat, lifts of w and t. The motion of e is then fixed. A search, not a proof; ring one's other faces are not asked, so the true least value is not smaller.
    python credit_star.py <s> <seed> <secs> [least ratio of E's weight z_VE, default 0] [largest, default 1]"""
import sys,time,numpy as np; from pc import K,solve3
H=.75**.5; RHO=(3-5**.5)/2; dot=lambda a,b:(a*b).sum(-1); nrm=lambda a:np.sqrt(np.maximum(dot(a,a),1e-300)); Tq=lambda a,b:np.arcsin(np.clip((b-a/2)/H/np.sqrt(np.maximum(1-a*a,1e-300)),-1,1))
def fold(p,a,n,u):   # signed fold at ray a between the faces (p,a) and (a,n): pi less the turn from n to p about a. Equals the two inclinations of the rule for every legal motion, and has no hole where the motion runs along the ray.
    # A shut fold is +pi or -pi: the motion u then lies in the plane of the two faces, and its side decides
    th=np.pi-np.arctan2(dot(np.cross(n,p),a),dot(n,p)-dot(n,a)*dot(p,a))%(2*np.pi); return np.where(np.abs(th)>np.pi-1e-4,np.abs(th)*np.where(dot(p-a*dot(p,a)[...,None],u)<0,-1,1),th)
A=np.array([1.,0,0]); B=np.array([.5,-H,0]); STRIP=True   # the condition that comes from comparing the strip with its own three-step shift. False: left out. 2: asked of the two faces next to the pleat only (there it says that the folds at a and b are at most 90 degrees)
PEN=0.   # 0: every condition is a wall. Otherwise a breach costs PEN times its size (used by soft.py to slide along the edge; final values are always taken with 0)
neg=lambda a:np.maximum(0,-a)
def star(X):   # columns: flap1, flap2, azimuth, height angle of U, spin, log heights of a and b, log lifts of w and t. Returns ok, rays a w e t b, their velocities, U, E's side is column 9
    n=len(X); o=np.ones(n); z=0*o; c1,s1,c2,s2=np.cos(X[:,0]),np.sin(X[:,0]),np.cos(X[:,1]),np.sin(X[:,1]); a=np.tile(A,(n,1)); b=np.tile(B,(n,1)); w=np.stack([.5*o,H*c1,H*s1],1); t=np.stack([.25-.75*c2,-H*(1+c2)/2,H*s2],1); c=dot(w,t); ok=c<1-1e-9; m=(w+t)*(.5/(1+c))[:,None]; h2=1-dot(m,m); ok&=h2>=0
    nn=np.cross(w,t); e=m+(X[:,9]*np.sqrt(np.maximum(h2,0))/nrm(nn))[:,None]*nn
    U=np.stack([np.cos(X[:,3])*np.cos(X[:,2]),np.cos(X[:,3])*np.sin(X[:,2]),np.sin(X[:,3])],1); L=np.exp(np.clip(X[:,5:9],-60,8))*(X[:,5:9]>-50)
    flat=lambda r,h:np.stack([U[:,0]-X[:,4]*r[:,1],U[:,1]+X[:,4]*r[:,0],h],1); Va=flat(a,L[:,0]); Vb=flat(b,L[:,1]); Nw=np.cross(a,w)/H; Nt=np.cross(t,b)/H
    Vw=solve3(np.stack([w,w-a,Nw],1),np.stack([dot(w,U),dot(w-a,Va),L[:,2]],1)); Vt=solve3(np.stack([t,t-b,Nt],1),np.stack([dot(t,U),dot(t-b,Vb),L[:,3]],1)); Ve=solve3(np.stack([e,e-w,e-t],1),np.stack([dot(e,U),dot(e-w,Vw),dot(e-t,Vt)],1))
    R=np.stack([a,w,e,t,b],1); V=np.stack([Va,Vw,Ve,Vt,Vb],1); return ok,R,V,U
def score(X,s,lo=0.,hi=1.,full=False):
    ok,R,V,U=star(X); N=np.cross(R[:,:4],R[:,1:])/H; N0=np.array([0,0,1.])   # normal of the flat part b x a / h
    tol=1e-9*(1+nrm(V)); hs=dot(N,U[:,None]); pen=0. if not PEN else PEN*(neg(hs).sum(1)+neg(U[:,2])+(neg(dot(N,V[:,:4]))/(1+nrm(V[:,:4]))).sum(1)+(neg(dot(N,V[:,1:]))/(1+nrm(V[:,1:]))).sum(1)+neg(N[:,:,2]).sum(1)); ok=ok if PEN else ok&(hs>=-1e-9).all(1)&(U[:,2]>=-1e-9)&(dot(N,V[:,:4])>=-tol[:,:4]).all(1)&(dot(N,V[:,1:])>=-tol[:,1:]).all(1)&((N[:,[0,3] if STRIP==2 else slice(None),2]>=-1e-9).all(1)|(not STRIP))   # the last one: the comparison of the strip with its own three-step shift
    t=dot(R,U[:,None]); C5=np.column_stack([hs,U[:,2]]); ok&=(np.arctan2(np.maximum(C5*H,0),.5-t*np.roll(t,-1,1)).sum(1)<7) if not PEN else True   # once round, not twice: the five faces and the one between b and a turn about the motion
    th=np.stack([fold(R[:,j-1],R[:,j],R[:,j+1],U) for j in (1,2,3)],1); g=np.maximum(nrm(V[:,1:4]),1e-200); k,_=K(t[:,1:4],th,g); z=np.minimum(1,g)**s; zwe=np.minimum(1,(g[:,1:2]/g[:,[0,2]]))**s
    y=z[:,0]*k[:,0]+z[:,2]*k[:,2]+z[:,1]*(k[:,1]-2*RHO)+RHO*(z[:,0]*(1-zwe[:,0])+z[:,2]*(1-zwe[:,1])); ok&=(z[:,1]>=lo)&(z[:,1]<=hi)&np.isfinite(y); y=np.where(ok,y+pen,1e3); return (y,z,g,k,t[:,1:4],th) if full else y
def new(r,n): return np.column_stack([r.uniform(0,np.pi,(n,2)),r.uniform(-np.pi,np.pi,n),np.arcsin(r.random(n)),r.normal(size=n)*r.choice([.1,1,3],n),r.uniform(-12,3,(n,2)),r.uniform(-20,3,(n,2)),r.choice([-1.,1],n)])
if __name__=='__main__':
    s=float(sys.argv[1]); r=np.random.default_rng(int(sys.argv[2])); secs=float(sys.argv[3]); lo=float(sys.argv[4]) if len(sys.argv)>4 else 0; hi=float(sys.argv[5]) if len(sys.argv)>5 else 1; X=[]; t0=time.time(); tries=0
    while sum(map(len,X))<400 and time.time()-t0<secs*.4: Z=new(r,60000); y=score(Z,s,lo,hi); X.append(Z[y<1e3]); tries+=len(Z)
    X=np.vstack(X)[:400]; y=score(X,s,lo,hi); n0=len(X); first=y.min(); n=len(X); a=np.arange(n); m=20
    while time.time()-t0<secs:
        fr=(time.time()-t0)/secs; Z=np.repeat(X,m,0); D=r.normal(size=Z.shape)*np.exp(r.uniform(-16,0,(len(Z),1)))*(r.random(Z.shape)<r.choice([.15,.4,1],(len(Z),1))); D[:,5:9]*=5; D[:,9]=0; Z+=D; j=r.random(len(Z))<.02; Z[j,9]*=-1; w=score(Z,s,lo,hi).reshape(n,m); q=w.argmin(1); wj=w[a,q]; b=wj<y+.05*max(0,1-1.6*fr)*r.exponential(size=n)*(wj<1e3); X[b]=Z.reshape(n,m,10)[a,q][b]; y[b]=wj[b]
    i=y.argmin(); y,z,g,k,t,th=score(X[i:i+1],s,lo,hi,True); print('s %.3g z_E in [%g,%g]: %d starts of %d tries, first %.3f, least %.5f | z %s g %s K %s t %s fold %s | flaps %s U %s spin %.3g logs %s side %d'%(s,lo,hi,n0,tries,first,y[0],z[0].round(4),g[0].round(5),k[0].round(3),t[0].round(4),np.degrees(th[0]).round(1),np.degrees(X[i,:2]).round(1),star(X[i:i+1])[3][0].round(4),X[i,4],X[i,5:9].round(1),X[i,9]),flush=True)
