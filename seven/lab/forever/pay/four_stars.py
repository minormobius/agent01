"""Codex's revised score of a pleat corner plus the payments of its three outer neighbours, with only these four stars looked at. Everything further out is ignored, so the true least value is not smaller.
    total = S + z_W B_W/2 + z_T B_T/2 + z_E B_E if SHARE=half is set. Without it a donor j of weight b_j gives all of b_j B_j, split in proportion to min(b_v, b_j) over its spine neighbours v, which is never less, and what they earn on edges to slower corners.
       S as in credit_star.py, z = min(1, ratio^s), B the balance of the neighbour with the same weights; a negative B counts as 0. This is the law of screw/scales.md with D = s; ordinary corners are covered by the box proof for s up to 1/4 only.
31 numbers: 10 of credit_star.py and for each neighbour 3 flaps, 3 lifts and the side of its last corner. A search, not a proof.
    python four_stars.py <s> <seed> <secs> [starts] [plain | debt | slow]
    debt: the payments are switched on slowly, so the search begins at the deepest debts. slow: speeds of the neighbours are pushed down first"""
import sys,time,numpy as np; import credit_star as C, os; from credit_star import dot,nrm,Tq,H,K,solve3; S0=.25; MU=1.; FULL=os.environ.get('SHARE')!='half'
def rot(k,x,a): return x*np.cos(a)[:,None]+np.cross(k,x)*np.sin(a)[:,None]
def tip(R,V,W,q):   # R,V: n x 3 x 3 rays and velocities of the known neighbours in turning order, W: velocity of the tip, q: n x 7. Balance, 1e3 if not legal
    n=len(q); sp=nrm(W); R=[R[:,i] for i in range(3)]; V=[V[:,i]/sp[:,None] for i in range(3)]; W=W/sp[:,None]; L=np.exp(np.clip(q[:,3:6],-60,8))*(q[:,3:6]>-50); e0=np.array([.3,-.5,.81])
    for i,fwd in ((0,True),(1,False),(2,True)):
        a,Va=(R[-1],V[-1]) if fwd else (R[0],V[0]); e=np.cross(a,e0); e/=nrm(e)[:,None]; b=.5*a+H*rot(a,e,q[:,i]); N=(np.cross(a,b) if fwd else np.cross(b,a))/H; Vb=solve3(np.stack([b,b-a,N],1),np.stack([dot(b,W),dot(b-a,Va),L[:,i]],1))
        if fwd: R.append(b); V.append(Vb)
        else: R.insert(0,b); V.insert(0,Vb)
    a,b=R[-1],R[0]; c=dot(a,b); m=(a+b)*(.5/(1+c+1e-12))[:,None]; h2=1-dot(m,m); ok=(h2>1e-9)&(c<1-1e-6); nn=np.cross(a,b); x=m+(q[:,6]*np.sqrt(np.maximum(h2,0))/nrm(nn))[:,None]*nn; R.append(x); V.append(solve3(np.stack([x,x-a,x-b],1),np.stack([dot(x,W),dot(x-a,V[-1]),dot(x-b,V[0])],1)))
    R=np.stack(R,1); V=np.stack(V,1); N=np.cross(R,np.roll(R,-1,1))/H; g=np.linalg.norm(V,axis=2); tol=1e-8*(1+g); h=dot(N,W[:,None]); PEN=C.PEN; pen=0. if not PEN else PEN*(C.neg(h).sum(1)+(C.neg(dot(N,V))/(1+g)).sum(1)+(C.neg(dot(N,np.roll(V,-1,1)))/(1+np.roll(g,-1,1))).sum(1)); ok&=PEN>0 or (h>=-1e-8).all(1)&(dot(N,V)>=-tol).all(1)&(dot(N,np.roll(V,-1,1))>=-np.roll(tol,-1,1)).all(1)
    t=dot(R,W[:,None]); tn=np.roll(t,-1,1); ok&=np.abs(np.arctan2(np.maximum(h*H,0),.5-t*tn).sum(1)-2*np.pi)<(.2 if PEN else 1e-3); th=C.fold(np.roll(R,1,1),R,np.roll(R,-1,1),W[:,None]); k,mm=K(t,th,np.maximum(g,1e-200)); w=np.where(g<1e-9,0.,mm**S0*k)   # the exact law of screw/scales.md: weight ratio^D, so 0 for a neighbour at a full stop
    y=5**.5-7+w.sum(1); return np.where(ok&np.isfinite(y),np.maximum(y,0)+pen if PEN else y,1e3)
def edges(z,b,s):   # what W, T and E earn on their edges to V and to each other, beyond their balances (credit.md: a corner i keeps (1-p_ij)(1-z_ij) on each edge), with the donor's full weight b = ratio^s.
    # Flow p: V to W 1, V to E 1-2 rho, W to E 1-rho. The transfer rho z_W (1-z_WE) is in S already, with the smaller weight; the rest of it is added here.
    m=lambda x,y:np.maximum(x-y,0); w,e,t=b[:,0],b[:,1],b[:,2]; r=C.RHO
    return 2*(m(w,1)+m(t,1))+(2-2*r)*m(e,1)+(2-r)*(m(e,w)+m(e,t))+r*(m(w,e)+m(t,e))-r*(z[:,0]*(1-np.minimum(1,(e+1e-300)/(w+1e-300)))+z[:,2]*(1-np.minimum(1,(e+1e-300)/(t+1e-300))))
def total(X,s,Q,full=False):   # X: n x 10, Q: n x 3 x 7
    y,z,g,k,t,th=C.score(X,s,full=True); ok,R,V,U=C.star(X); B=np.zeros((len(X),3)); good=y<1e3
    for j,(i,hh,nb) in enumerate(((1,2,(2,None,0)),(2,1,(3,None,1)),(3,2,(4,None,2)))):   # w: e, V, a;  e: t, V, w;  t: b, V, e
        r=R[:,i]; m=np.flatnonzero(good&(g[:,j]>1e-6))
        if len(m): Rr=np.stack([-r[m] if a is None else R[m,a]-r[m] for a in nb],1); Vv=np.stack([U[m] if a is None else V[m,a] for a in nb],1); b=tip(Rr,Vv,V[m,i],Q[m,j]); B[m,j]=b
    bad=(B>=1e3).any(1); zz=z if not C.PEN else np.maximum(z,.05)
    if FULL:   # the donor gives its full weight, split between its spine neighbours in proportion to the smaller weight on each edge
        b_=np.where(g>1e-9,g,0)**s; ma=np.minimum(np.linalg.norm(V[:,[0,4]],axis=2)**s,b_[:,[0,2]]); mv=np.minimum(1,b_); sh=np.stack([b_[:,0]*mv[:,0]/np.maximum(mv[:,0]+ma[:,0],1e-300),b_[:,1],b_[:,2]*mv[:,2]/np.maximum(mv[:,2]+ma[:,1],1e-300)],1)
        if C.PEN: sh=np.maximum(sh,.025)
    else: sh=zz/np.array([2,1,2])
    if FULL: y=y+edges(z,b_,s)
    tot=np.where(good&~bad,y+MU*(sh*np.maximum(B,0)).sum(1),1e3); return (tot,y,z,g,B,k) if full else tot
def newq(r,n): return np.concatenate([r.uniform(-np.pi,np.pi,(n,3,3)),r.uniform(-12,4,(n,3,3)),r.choice([-1.,1],(n,3,1))],2)
def start(s,r,want,secs):   # a legal centre first, then a legal completion of each neighbour separately
    t0=time.time(); XX=[]; QQ=[]
    while sum(map(len,XX))<want and time.time()-t0<secs:
        X=C.new(r,40000); X=X[C.score(X,s)<1e3][:120]; Q=newq(r,len(X)); done=np.zeros((len(X),3),bool)
        for _ in range(25):
            Z=np.repeat(X,60,0); q=newq(r,len(Z)); _,y,z,g,B,k=total(Z,s,q,True); B=B.reshape(len(X),60,3); q=q.reshape(len(X),60,3,7); i=B.argmin(1)
            for j in range(3): hit=(B[np.arange(len(X)),i[:,j],j]<1e3)&~done[:,j]; Q[hit,j]=q[hit,i[hit,j],j]; done[hit,j]=True
        k=done.all(1); XX.append(X[k]); QQ.append(Q[k])
    return np.vstack(XX)[:want],np.concatenate(QQ)[:want]
def search(s,r,X,Q,secs,m=40):
    y=total(X,s,Q); k=y<1e3; X,Q,y=X[k],Q[k],y[k]; n=len(X); a=np.arange(n); t0=time.time(); it=0
    while time.time()-t0<secs:
        fr=(time.time()-t0)/secs; it+=1; Z=np.repeat(X,m,0); q=np.repeat(Q,m,0); N=len(Z); sc=np.exp(r.uniform(-14,.3,N)); D=r.normal(size=Z.shape)*sc[:,None]*(r.random(Z.shape)<r.choice([0,.1,.3,1],(N,1))); D[:,5:9]*=5; D[:,9]=0; Z+=D
        E=r.normal(size=q.shape)*np.exp(r.uniform(-10,.5,(N,3,1)))*(r.random(q.shape)<r.choice([0,.2,.6],(N,1,1))); E[:,:,3:6]*=4; E[:,:,6]=0; q+=E; j=r.random((N,3))<.02; q[j,6]*=-1; w=total(Z,s,q).reshape(n,m); i=w.argmin(1); wj=w[a,i]; b=(wj<1e3)&(wj<y+.08*max(0,1-1.5*fr)*r.exponential(size=n)); X[b]=Z.reshape(n,m,10)[a,i][b]; Q[b]=q.reshape(n,m,3,7)[a,i][b]; y[b]=wj[b]
        if it%60==0 and fr>.3: o=np.argsort(y); h=n//5; X[o[-h:]]=X[o[:h]]; Q[o[-h:]]=Q[o[:h]]; y[o[-h:]]=y[o[:h]]
    return X,Q,y,it
PUSH=0.
def push(X,s,Q):   # total plus PUSH times the logs of the neighbours' speeds
    T,y,z,g,B,k=plain(X,s,Q,True); return np.where(T<1e3,T+PUSH*np.log(np.maximum(g,1e-7)).sum(1),1e3)
if __name__=='__main__':
    s=float(sys.argv[1]); S0=s; r=np.random.default_rng(int(sys.argv[2])); secs=float(sys.argv[3]); how=sys.argv[5] if len(sys.argv)>5 else 'plain'; X,Q=start(s,r,int(sys.argv[4]) if len(sys.argv)>4 else 120,secs*.25); y0=total(X,s,Q); t1=secs*.75; log=[]
    if how=='debt':
        for MU in (0.,.1,.3,.6,1.): X,Q,y,it=search(s,r,X,Q,t1*(.12 if MU<1 else .52)); log.append(round(float(y.min()),3))
    elif how=='slow':
        plain=total
        for PUSH in (.5,.1): globals()['total']=lambda X,s,Q,full=False: plain(X,s,Q,True) if full else push(X,s,Q); X,Q,y,it=search(s,r,X,Q,t1*.2); log.append(round(float(y.min()),3))
        globals()['total']=plain; X,Q,y,it=search(s,r,X,Q,t1*.6)
    else: X,Q,y,it=search(s,r,X,Q,t1)
    o=np.argsort(y); i=o[0]; T,y1,z,g,B,k=total(X[i:i+1],s,Q[i:i+1],True); print('s %.3g seed %s %s %s: %d starts, first %.3f, least %.4f | S %.4f z %s g %s balances of w e t %s K %s | flaps %s logs %s spin %.3g side %d'%(s,sys.argv[2],how,log,len(X),y0.min(),T[0],y1[0],z[0].round(4),g[0].round(6),B[0].round(3),k[0].round(3),np.degrees(X[i,:2]).round(1),X[i,5:9].round(1),X[i,4],X[i,9]))
    np.savez('four_%s_%s_%s.npz'%(sys.argv[1],sys.argv[2],how),X=X[o[:20]],Q=Q[o[:20]],y=y[o[:20]])
