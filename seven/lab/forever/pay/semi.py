"""The lone-pleat claim with everything along the pleat exact and only the corners of ring one cut loose (lone.md, "Cutting the claim into small pieces"). A search, not a proof.
The shape is three flap angles, the motion is free over N turns. A corner of ring one is known only by what happens on its edge to the pleat corner: its balance is taken from the table M
of decoupled.cpp (smallest entry near the point), and it pays at most min(1, speed ratio)^S of it, half of it if it touches two pleat corners.
    python semi.py <table> <seed> <secs> [N, default 3] [corners in a row, default 1]"""
import warnings; warnings.filterwarnings('ignore')
import sys,time; import numpy as np
from pc import worst,solve3,S,H
KK=int(sys.argv[5]) if len(sys.argv)>5 else 1; L=[float(x) for x in open(sys.argv[1]).read().split()]; MT,MG,LG=int(L[0]),int(L[1]),L[2]; M=np.array(L[3:]).reshape(MT+1,MG+1); Pd=np.pad(M,1,mode='edge'); LOW=np.min([Pd[i:i+MT+1,j:j+MG+1] for i in range(3) for j in range(3)],0)
def Mlow(ta,h): return np.maximum(0,LOW[np.clip(np.rint((ta+1)/2*MT).astype(int),0,MT),np.clip(np.rint((np.log(h)+LG)/(2*LG)*MG).astype(int),0,MG)])
dot=lambda a,b:(a*b).sum(-1); Tq=lambda a,b:np.arcsin(np.clip((b-a/2)/H/np.sqrt(np.maximum(1-a*a,1e-300)),-1,1))
P=np.array([[0,0,0],[1.,0,0],[.5,H,0]]); n3=np.array([0,0,1.]); C0=P.mean(0); BASE=5**.5-7
def shape(ph):   # ph: n x 3 flap angles. Rays at V_j: a=V_(j+2), w, e, t, b=V_(j-2)
    W=[]
    for j in range(3): p,q,o=P[j],P[(j+2)%3],P[(j+1)%3]; m=(p+q)/2; W.append(m+H*(np.cos(ph[:,j])[:,None]*(m-o)/H+np.sin(ph[:,j])[:,None]*n3))
    ok=np.ones(len(ph),bool); R=[]; 
    for j in range(3):
        a=np.repeat((P[(j+2)%3]-P[j])[None],len(ph),0); b=np.repeat((P[(j+1)%3]-P[j])[None],len(ph),0); w=W[j]-P[j]; t=W[(j+1)%3]-P[j]; z=dot(w,t); s=(w+t)/(2+2*z)[:,None]; h2=1-dot(s,s); ok&=(z>=-.5)&(z<1-1e-6)&(h2>=0); k=np.cross(w,t); k=k/np.linalg.norm(k,axis=1)[:,None]*np.sqrt(np.maximum(h2,0))[:,None]; best=None; good=np.zeros(len(ph),bool); E=s+k
        for br in (1,-1):
            e=s+br*k; F=np.stack([a,w,e,t,b],1); N=np.cross(F,np.roll(F,-1,1))/H; g=(N@N[:,4,:,None])[:,:,0].min(1)>=-1e-12; E=np.where((g&~good)[:,None],e,E); good|=g
        ok&=good; R.append(np.stack([a,w,E,t,b],1))
    R=np.stack(R,1); N=np.cross(R,np.roll(R,-1,2))/H; return R,N,ok      # n x 3 x 5 x 3
def move(X,NT):
    n=len(X); J=3*NT; R,N,ok=shape(X[:,:3]); c=np.arange(J)%3; R=R[:,c]; N=N[:,c]; e=lambda x:np.where(x<-25,0,np.exp(np.minimum(x,20))); side=N[:,0,4]; pm=X[:,3:6]; h=e(X[:,6:6+J]); lam=e(X[:,6+J:])
    q=P[c]-C0; V=np.stack([pm[:,:1]-pm[:,2:]*q[None,:,1],pm[:,1:2]+pm[:,2:]*q[None,:,0],0*h],2)+h[:,:,None]*side[:,None]
    w=R[:,:,1]; a=R[:,:,0]; f=lambda A,b:solve3(A.reshape(-1,3,3),b.reshape(-1,3)).reshape(n,J,3); V2=np.roll(V,-2,1)
    W=f(np.stack([w,w-a,N[:,:,0]],2),np.stack([dot(w,V),dot(w-a,V2),lam],2)); T=np.roll(W,2,1); E_,t=R[:,:,2],R[:,:,3]; E=f(np.stack([E_,E_-w,E_-t],2),np.stack([dot(E_,V),dot(E_-w,W),dot(E_-t,T)],2))
    U=np.stack([V2,W,E,T,np.roll(V,2,1)],2); d=lambda A,B:(A*B).sum(-1); sz=np.linalg.norm(U,axis=3).max(2)[:,:,None]+1e-300
    ok&=(d(N,V[:,:,None])>=-1e-9*sz).all((1,2))&(d(N[:,:,:4],U[:,:,:4])>=-1e-9*sz).all((1,2))&(d(N[:,:,:4],U[:,:,1:5])>=-1e-9*sz).all((1,2))
    return V,W,E,U,R,ok
def value(X,NT,K=None):   # least weighted mean over K corners in a row that start in turn 0
    K=K or KK; V,W,E,U,R,ok=move(X,NT); J=3*NT; u=np.linalg.norm(V,axis=2); ok&=(u>0).all(1); D=V/np.maximum(u,1e-300)[:,:,None]; t=dot(R,D[:,:,None]); tn=np.roll(t,-1,2); h=dot(np.cross(R,np.roll(R,-1,2)),D[:,:,None]); ok&=(np.abs(np.arctan2(np.maximum(h,0),.5-t*tn).sum(2)-2*np.pi)<1e-3).all(1); th=Tq(t,tn)+Tq(t,np.roll(t,1,2))
    g=np.linalg.norm(U[:,:,1:4],axis=3)/u[:,:,None]; w=worst(t[:,:,1:4],th[:,:,1:4],g); own=BASE+w.sum(2)+sum(np.minimum(1,np.roll(u,-k,1)/u)**S for k in (1,2,-1,-2)); m=Mlow(np.clip(-t[:,:,1:4]/g/np.minimum(1,1/g),-1,1),1/g); pay=np.minimum(1,g)**S*m*[.5,1,.5]; z=own+pay.sum(2); f=(u/u.max(1)[:,None])**S
    y=np.min([sum((f*z)[:,(i+k)%J] for k in range(K))/sum(f[:,(i+k)%J] for k in range(K)) for i in range(3)],0); return np.where(ok&np.isfinite(y),y,1e3),own,g,m,u/u.max(1)[:,None],t
def upright(ph): return np.sort(np.abs(np.degrees(ph)),1)[:,1]
if __name__=='__main__':
    r=np.random.default_rng(int(sys.argv[2])); secs=float(sys.argv[3]); NT=int(sys.argv[4]) if len(sys.argv)>4 else 3; J=3*NT; np.set_printoptions(precision=3,suppress=True,linewidth=200); t0=time.time(); X=[]
    print('table: least %.2f'%M.min()); n=0
    while n<200:
        Z=np.zeros((40000,6+2*J)); Z[:,:3]=np.radians(r.uniform(5,89.9,(40000,3))); Z=Z[shape(Z[:,:3])[2]]; Z[:,3:6]=r.normal(size=(len(Z),3))*np.exp(r.uniform(-6,0,(len(Z),1))); Z[:,6:6+J]=r.normal(size=(len(Z),J))*r.uniform(0,2,(len(Z),1)); Z[:,6+J:]=r.normal(size=(len(Z),J))*1.5+r.uniform(-1,3,(len(Z),1)); y=value(Z,NT)[0]; b=y<1e3; X.append(Z[b]); n+=b.sum()
    X=np.concatenate(X)[:200]; y=value(X,NT)[0]; m=40; a=np.arange(len(X)); print('starts',n,'after %.0f s'%(time.time()-t0)); gen=0
    while time.time()-t0<secs:
        fr=(time.time()-t0)/secs; Z=np.repeat(X,m,0); Q=r.random(Z.shape)<r.choice([.05,.15,.4],(len(Z),1)); D=r.normal(size=Z.shape)*np.exp(r.uniform(-7,0,(len(Z),1)))*(1.2-fr); D[:,:3]*=.4; D[:,6:]*=4; Z=Z+Q*D; q=r.random(len(Z))<.1; Z[q,3:6]*=r.uniform(0,1,(q.sum(),1)); Z[:,:3]=np.clip(Z[:,:3],0,np.pi/2)
        T=.1*max(0,1-1.7*fr); w=value(Z,NT)[0].reshape(-1,m); j=(w-T*r.gumbel(size=w.shape)).argmin(1); wj=w[a,j]; b=(wj<y)|((wj<1e3)&(wj-y<T*r.exponential(size=len(X)))); X[b]=Z.reshape(-1,m,Z.shape[1])[a,j][b]; y[b]=wj[b]; gen+=1
    o=np.argsort(y); print('N %d, %d in a row, gens %d least'%(NT,KK,gen),y[o[:5]])
    for i in (o[0],o[len(o)//4]): _,own,g,mm,sp,t=value(X[i:i+1],NT); print('  value %.3f flaps'%y[i],np.degrees(X[i,:3]).round(1),'own balances',own[0],'their neighbours\' balances, least',mm[0].min(0),'pleat speeds',sp[0])
