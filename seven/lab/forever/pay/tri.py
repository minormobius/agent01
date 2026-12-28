"""Average of the growth inequality over the three corners of a pleat that repeats every three steps (one wing)."""
from pc import *
import time
C=np.array([[0,0,0],[1.,0,0],[.5,H,0]]); CEN=C.mean(0)
def fold3(X,want=False):  # a0..a2 flap turns over edges (0,1),(1,2),(2,0); s0..s2; planar motion 3; log heights 3; lam 3
    n=len(X); ok=np.ones(n,bool); pm=X[:,6:9]; U0=[np.stack([pm[:,0]-pm[:,2]*(C[i,1]-CEN[1]),pm[:,1]+pm[:,2]*(C[i,0]-CEN[0]),np.where(X[:,9+i]<-14,0,np.exp(np.minimum(X[:,9+i],20)))],1) for i in range(3)]
    W=[];UW=[];NW=[]
    for i in range(3):
        j,k=(i+1)%3,(i+2)%3; a=np.repeat(C[i][None],n,0); ax=np.repeat((C[j]-C[i])[None],n,0); w=a+rot(ax,np.repeat((C[k]-C[i])[None],n,0),X[:,i]); N=np.cross(w-a,ax)/H   # face (j,i,w), turned like (0,1,2)
        lam=np.where(X[:,12+i]<-14,0,np.exp(np.minimum(X[:,12+i],20))); u=solve3(np.stack([w-a,w-C[j],N],1),np.stack([dot(w-a,U0[i]),dot(w-C[j],U0[j]),lam],1)); ok&=(dot(U0[i],N)>=-1e-9*(1+nrm(U0[i])))&(dot(U0[j],N)>=-1e-9*(1+nrm(U0[j]))); W.append(w);UW.append(u);NW.append(N)
    f=[];O=[];info=[]
    Tq=lambda a,b:np.arcsin(np.clip((b-a/2)/H/np.sqrt(np.maximum(1-a*a,1e-300)),-1,1))
    for i in range(3):  # around corner i, turned left: next = j, then flaps: the star is j, (F) , k, W[k], e, W[i], back to j
        j,k=(i+1)%3,(i+2)%3; o=C[i]; r=[np.repeat((C[k]-o)[None],n,0),W[k]-o,None,W[i]-o,np.repeat((C[j]-o)[None],n,0)]; s=r[1]+r[3]; cc=dot(r[1],r[3]); kk=.5/(1+cc+1e-12); mid=kk[:,None]*s; q=1-dot(mid,mid); ok&=(q>=0)&(cc<1-1e-9)&(cc>-.5+1e-9); nn=np.cross(r[1],r[3]); e=mid+(np.sign(X[:,3+i])*np.sqrt(np.maximum(q,0))/nrm(nn))[:,None]*nn; r[2]=e
        sp=nrm(U0[i]); D=U0[i]/sp[:,None]; Ue=solve3(np.stack([e,e-r[1],e-r[3]],1),np.stack([dot(e,U0[i]),dot(e-r[1],UW[k]),dot(e-r[3],UW[i])],1))
        R=np.stack(r,1); Rn=np.roll(R,-1,1); N=np.cross(R,Rn)/H; t=dot(R,D[:,None]); hh=dot(N,D[:,None]); ok&=(hh>=-1e-9).all(1); lon=np.arctan2(np.maximum(hh,0)*H,.5-t*np.roll(t,-1,1)).sum(1); ok&=np.abs(lon-2*np.pi)<1e-4
        for U,m in ((UW[k],1),(Ue,1),(Ue,2),(UW[i],2)): ok&=dot(U,N[:,m])>=-1e-9*(1+nrm(U))
        th=Tq(t,np.roll(t,-1,1))+Tq(t,np.roll(t,1,1)); g=np.stack([nrm(UW[k]),nrm(Ue),nrm(UW[i])],1)/sp[:,None]; O.append(sum(worst(t[:,m+1],th[:,m+1],g[:,m]) for m in range(3))); f.append(sp**S); info.append((D,t,th,g))
    f=np.stack(f,1); O=np.stack(O,1); L=4*sum(np.minimum(f[:,i],f[:,(i+1)%3]) for i in range(3)); v=((f*(5**.5-7+O)).sum(1)+L)/f.sum(1); v=np.where(ok&np.isfinite(v),v,1e3); return (v,O,f,info,W,X) if want else v
def draw3(r,n):
    X=np.empty((n,15)); X[:,:3]=r.uniform(0,2*np.pi,(n,3)); X[:,3:6]=r.choice([-1,1],(n,3)); X[:,6:9]=r.normal(size=(n,3))*np.exp(r.uniform(-8,1,(n,1)))*r.choice([0,1,1],(n,3)); X[:,9:12]=r.uniform(-8,2,(n,3)); X[:,12:]=r.uniform(-8,2,(n,3)); z=r.random(n)<.3; X[z,9:12]=-20; z=r.random(n)<.3; X[z,9:12]=X[z,9:10]; return X
if __name__=='__main__':
    np.set_printoptions(precision=3,suppress=True,linewidth=200); r=np.random.default_rng(int(sys.argv[1])); t0=time.time(); X=[];v=[];tot=0
    while time.time()-t0<20: Z=draw3(r,100000); y=fold3(Z); b=y<1e3; X.append(Z[b]);v.append(y[b]);tot+=len(Z)
    X=np.concatenate(X);v=np.concatenate(v); print('tried',tot,'legal',len(v),'least drawn %.3f, share below 0: %.3f'%(v.min(),(v<0).mean())); i=np.argsort(v)[:200]; X,v=X[i],v[i]; s=.3
    while time.time()-t0<70:
        Z=np.repeat(X,40,0); M=r.random(Z.shape)<.35; Z=Z+M*r.normal(size=Z.shape)*s*np.exp(r.uniform(-6,0,(len(Z),1))); Z[:,3:6]=np.repeat(X[:,3:6],40,0); y=fold3(Z).reshape(-1,40); a=np.arange(len(X)); j=y.argmin(1); y=y[a,j]; b=y<v; X[b]=Z.reshape(-1,40,15)[a,j][b]; v[b]=y[b]; s=max(.02,s*.995)
    i=np.argsort(v); X,v=X[i],v[i]; print('least',v[:5],'median of 200 %.3f'%np.median(v)); w,O,f,info,W,_=fold3(X[:2],True)
    for k in range(1): print(' value %.4f outward sums'%w[k],O[k],'weights',f[k]); [print('   corner',c,'D',info[c][0][k],'heights',info[c][1][k],'folds',np.degrees(info[c][2][k]).round(),'speeds',info[c][3][k]) for c in range(3)]
