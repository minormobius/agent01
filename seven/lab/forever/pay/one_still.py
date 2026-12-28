"""The four-star claim (four_stars.py) in the limit where one shared neighbour W of the pleat corner stands still. Its weight is then 0. Six numbers and a side are left for the corner: two flaps, the angle of U in the plane square to w,
the spin, the height of b and the lift of t. The height of a follows. Then 7 numbers for each of the two moving neighbours.
    python one_still.py <s> <seed> <secs> [files saved by this script: go on from them, with the payments on from the start]"""
import sys,numpy as np,time; import four_stars as F, credit_star as C; from four_stars import *
def lift(Y):   # Y: flap1, flap2, angle, spin, log h_b, log lift t, side. Returns the ten numbers of credit_star; rows that cannot be are nan
    n=len(Y); c1,s1=np.cos(Y[:,0]),np.sin(Y[:,0]); w=np.stack([.5+0*c1,H*c1,H*s1],1); e1=np.cross(w,[0,0,1.]); e1/=nrm(e1)[:,None]; e2=np.cross(w,e1); U=np.cos(Y[:,2])[:,None]*e1+np.sin(Y[:,2])[:,None]*e2; U*=np.where(U[:,2]<0,-1,1)[:,None]
    h=(.5*U[:,0]-H*c1*(U[:,1]+Y[:,3]))/(H*s1); X=np.column_stack([Y[:,0],Y[:,1],np.arctan2(U[:,1],U[:,0]),np.arcsin(np.clip(U[:,2],-1,1)),Y[:,3],np.log(np.maximum(h,1e-300)),Y[:,4],np.full(n,-60.),Y[:,5],Y[:,6]]); X[(h<0)]=np.nan; return X
def val(Y,Q,s,full=False):
    X=lift(Y); g=np.isfinite(X).all(1); X[~g]=0; r=total(X,s,Q,full); return r if full else np.where(g,r,1e3)
def newY(r,n): return np.column_stack([r.uniform(0,np.pi,(n,2)),r.uniform(0,np.pi,n),r.normal(size=n)*r.choice([.1,.5,2],n),r.uniform(-12,3,n),r.uniform(-20,3,n),r.choice([-1.,1],n)])
def centre(Y,s): X=lift(Y); g=np.isfinite(X).all(1); X[~g]=0; return np.where(g,C.score(X,s),1e3)
if __name__=='__main__':
    s=float(sys.argv[1]); F.S0=s; r=np.random.default_rng(int(sys.argv[2])); secs=float(sys.argv[3]); t0=time.time(); YY=[]; QQ=[]; tried=legal=0
    old=sys.argv[4:]
    while not old and time.time()-t0<secs*.25 and sum(map(len,YY))<200:
        Y=newY(r,60000); y=centre(Y,s); tried+=len(Y); legal+=(y<1e3).sum(); Y=Y[y<1e3]; Y=Y[np.argsort(y[y<1e3]+.3*r.random((y<1e3).sum()))[:80]] if len(YY)%2 else Y[:80]; Q=newq(r,len(Y)); done=np.zeros((len(Y),3),bool); done[:,0]=True
        for _ in range(20):
            if not len(Y): break
            q=newq(r,len(Y)*60); B=val(np.repeat(Y,60,0),q,s,True)[4].reshape(len(Y),60,3); q=q.reshape(len(Y),60,3,7); i=B.argmin(1)
            for j in (1,2): hit=(B[np.arange(len(Y)),i[:,j],j]<1e3)&~done[:,j]; Q[hit,j]=q[hit,i[hit,j],j]; done[hit,j]=True
        k=done.all(1); YY.append(Y[k]); QQ.append(Q[k])
    if old: D=[np.load(f) for f in old]; YY=[np.repeat(np.concatenate([d['Y'] for d in D]),5,0)]; QQ=[np.repeat(np.concatenate([d['Q'] for d in D]),5,0)]; tried=legal=0
    Y=np.vstack(YY); Q=np.concatenate(QQ); j=r.permutation(len(Y))[:200]; Y=Y[j]; Q=Q[j]; y=val(Y,Q,s); k=y<1e3; Y,Q,y=Y[k],Q[k],y[k]; n=len(Y); a=np.arange(n); m=30; first=y.min(); t1=time.time(); T1=secs-(t1-t0); it=0
    F.MU=1. if old else 0.; y=val(Y,Q,s)
    while time.time()-t1<T1:
        fr=(time.time()-t1)/T1; it+=1; mu=min(1,fr/.4)
        if it%20==0 and F.MU<1: F.MU=mu; y=val(Y,Q,s)
        N=n*m; hop=old and it%4==0; Z=np.repeat(Y,m,0); q=np.repeat(Q,m,0); D=r.normal(size=Z.shape)*np.exp(r.uniform(-13,0,(N,1)))*(r.random(Z.shape)<r.choice([0,.2,.5,1],(N,1))); D[:,4:6]*=5; D[:,6]=0; Z+=D; E=r.normal(size=q.shape)*np.exp(r.uniform(-9,.5,(N,3,1)))*(r.random(q.shape)<r.choice([0,.2,.6],(N,1,1))); E[:,:,3:6]*=4; E[:,:,6]=0; q+=E
        if hop: f=r.random((N,3))<.4; q[f]=np.where(r.random((f.sum(),1))<.5,newq(r,f.sum())[:,0],q[f]+r.normal(size=(f.sum(),7))*np.array([.6,.6,.6,3,3,3,0]))
        j=r.random((N,3))<.03; q[j,6]*=-1
        w=val(Z,q,s).reshape(n,m); i=w.argmin(1); wj=w[a,i]; b=(wj<1e3)&(wj<y+.08*max(0,1-1.5*fr)*r.exponential(size=n)); Y[b]=Z.reshape(n,m,7)[a,i][b]; Q[b]=q.reshape(n,m,3,7)[a,i][b]; y[b]=wj[b]
        if it%50==0 and fr>.5: o=np.argsort(y); h=n//5; Y[o[-h:]]=Y[o[:h]]; Q[o[-h:]]=Q[o[:h]]; y[o[-h:]]=y[o[:h]]
    F.MU=1.; y=val(Y,Q,s); o=np.argsort(y); i=o[0]; T,y1,z,g,B,k,=val(Y[i:i+1],Q[i:i+1],s,True); print('s %.3g seed %s: legal %d of %d, %d starts, first %.3f, %d rounds, least %.4f | S %.4f z %s g %s balances w e t %s K %s | flaps %s angle %.4f spin %.4f logs %s side %d'%(s,sys.argv[2],legal,tried,n,first,it,T[0],y1[0],z[0].round(4),g[0].round(4),B[0].round(4),k[0].round(4),np.degrees(Y[i,:2]).round(2),Y[i,2],Y[i,3],Y[i,4:6].round(2),Y[i,6]))
    np.savez('one_%s_%s.npz'%(sys.argv[1],sys.argv[2]),Y=Y[o[:20]],Q=Q[o[:20]],y=y[o[:20]])
