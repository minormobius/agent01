"""Attack: pleat corners plus the ring round them, on two-ring sheets that repeat every three steps. Crossings far apart are allowed (that only helps the attack).
    python att.py <seed> <secs> <share of ring 1 that may be used> [each]
    each: the share goes to every neighbour on the pleat, so a corner with two such neighbours gives twice"""
from pc import *; from rings import rd,Tq,ALL
import sys,time
EACH=len(sys.argv)>4
V,U,T=rd('e3'); T=[t for t in T if max(t)<24]; assert len(T)==31
nb={v:sorted({x for t in T if v in t for x in t if x<v}) for v in range(24)}; dirE={(t[a],t[(a+1)%3]):t[(a+2)%3] for t in T for a in range(3)}
def star(v):
    d={a:[x for x in t if x not in(v,a)][0] for t in T if v in t for a in [t[(t.index(v)+1)%3]]}; s=next(iter(d)); r=[s]
    while d[r[-1]]!=s: r.append(d[r[-1]])
    return r
ST={v:star(v) for v in range(9)}; TA=np.array(T); free=[v for v in range(3,24) if len(nb[v])==2]; root=[v for v in range(3,24) if len(nb[v])==3]; F={}
for v in free: a,b=nb[v]; F[v]=(a,b) if dirE.get((a,b))==v else (b,a); assert dirE[F[v]]==v
C=np.array([[0,0,0],[1.,0,0],[.5,H,0]]); CEN=C.mean(0); nf,nr=len(free),len(root); DIM=6+2*nf+nr
third={v:[x for t in T if F[v][0] in t and F[v][1] in t for x in t if x not in F[v] and x!=v][0] for v in free}
def build(X):
    n=len(X); P=np.zeros((n,24,3)); Q=np.zeros((n,24,3)); ok=np.ones(n,bool); P[:,:3]=C
    for i in range(3): Q[:,i,0]=X[:,0]-X[:,2]*(C[i,1]-CEN[1]); Q[:,i,1]=X[:,1]+X[:,2]*(C[i,0]-CEN[0]); Q[:,i,2]=np.where(X[:,3+i]<-14,0,np.exp(np.minimum(X[:,3+i],20)))
    fi=ri=0
    for v in range(3,24):
        if v in F:
            a,b=F[v]; pa,pb=P[:,a],P[:,b]; c=P[:,third[v]]-pa; k=pb-pa; p=pa+rot(k,c,X[:,6+fi]); Nn=np.cross(pb-pa,p-pa)/H; l=X[:,6+nf+fi]; l=np.where(l<-14,0,np.exp(np.minimum(l,20))); q=solve3(np.stack([p-pa,p-pb,Nn],1),np.stack([dot(p-pa,Q[:,a]),dot(p-pb,Q[:,b]),l],1)); fi+=1
        else:
            a,b,c=nb[v]; u,w=P[:,b]-P[:,a],P[:,c]-P[:,a]; nn=np.cross(u,w); n2=dot(nn,nn); m=(dot(u,u)[:,None]*np.cross(w,nn)+dot(w,w)[:,None]*np.cross(nn,u))/(2*np.maximum(n2,1e-12)[:,None]); r=1-dot(m,m); ok&=(r>1e-9)&(n2>1e-8); p=P[:,a]+m+(np.sign(X[:,6+2*nf+ri])*np.sqrt(np.maximum(r,0)/np.maximum(n2,1e-12)))[:,None]*nn; q=solve3(np.stack([p-P[:,a],p-P[:,b],p-P[:,c]],1),np.stack([dot(p-P[:,x],Q[:,x]) for x in (a,b,c)],1)); ri+=1
        P[:,v]=p; Q[:,v]=q
    N=np.cross(P[:,TA[:,1]]-P[:,TA[:,0]],P[:,TA[:,2]]-P[:,TA[:,0]])/H; sp=np.linalg.norm(Q,axis=2)
    for j in range(3): ok&=((N*Q[:,TA[:,j]]).sum(2)>=-1e-9*(1+sp[:,TA[:,j]])).all(1)
    return P,Q,sp,ok&np.isfinite(sp).all(1)
def total(X,share):
    with np.errstate(all='ignore'):
        P,Q,sp,ok=build(X); tot=np.zeros((2,len(X))); wt=np.zeros((2,len(X))); vals=[]
        for v in range(9):
            r=ST[v]; R=P[:,r]-P[:,v:v+1]; D=Q[:,v]/sp[:,v:v+1]; t=dot(R,D[:,None]); tn=np.roll(t,-1,1); h=dot(np.cross(R,np.roll(R,-1,1)),D[:,None]); ok&=np.abs(np.arctan2(np.maximum(h,0),.5-t*tn).sum(1)-2*np.pi)<1e-3; th=Tq(t,tn)+Tq(t,np.roll(t,1,1)); g=sp[:,r]/sp[:,v:v+1]; w=worst(t,th,g); f=sp[:,v]**S
            if v<3: val=5**.5-7+sum(w[:,j] for j in range(5) if r[j]>2)+2*sum(np.minimum(1,g[:,j])**S for j in range(5) if r[j]<3)
            else: val=5**.5-7+w.sum(1)
            k=int(v>2); c=sum(x<3 for x in r) if v>2 and EACH else 1; tot[k]+=c*f*val; wt[k]+=c*f; vals.append(val)
        y=(tot[0]+share*tot[1])/(wt[0]+share*wt[1]); return np.where(ok&np.isfinite(y),y,1e3),tot/wt,np.array(vals)
def params(f):  # read a real sheet back into parameters
    V,U,_=rd(f); 
    if max(V)<23: return None
    x=np.zeros(DIM); P=np.array([V[k] for k in range(24)]); Q=np.array([U[k] for k in range(24)]); e1=P[1]-P[0]; e3=np.cross(e1,P[2]-P[0])/H; M=np.array([e1,np.cross(e3,e1),e3]); P=(P-P[0])@M.T; Q=Q@M.T; x[3:6]=np.log(Q[:3,2])
    for i,v in enumerate(free): a,b=F[v]; k=P[b]-P[a]; c=P[third[v]]-P[a]; d=P[v]-P[a]; c=c-k*(c@k); d=d-k*(d@k); x[6+i]=np.arctan2(k@np.cross(c,d),c@d); x[6+nf+i]=np.log(max(np.cross(P[b]-P[a],P[v]-P[a])/H@Q[v],1e-9))
    for i,v in enumerate(root): a,b,c=nb[v]; x[6+2*nf+i]=np.sign(np.cross(P[b]-P[a],P[c]-P[a])@(P[v]-P[a]))
    return x
if __name__=='__main__':
    np.set_printoptions(precision=3,suppress=True,linewidth=220); r=np.random.default_rng(int(sys.argv[1])); secs=float(sys.argv[2]); share=float(sys.argv[3]); t0=time.time()
    X=np.array([x for x in map(params,ALL) if x is not None]); y,m,_=total(X,share); X=X[y<1e3]; print('start: real sheets',len(X),'values',np.sort(y[y<1e3])[:6]); X=np.repeat(X,60//len(X)+1,0); y=total(X,share)[0]; s=1.; T_=1.; gen=0
    while time.time()-t0<secs:
        fr=(time.time()-t0)/secs; s=.6*(1-fr)+.02; T_=.5*max(0,1-1.6*fr); m=100; Z=np.repeat(X,m,0); M=r.random(Z.shape)<r.choice([.04,.1,.3],(len(Z),1)); d=r.normal(size=Z.shape)*s*np.exp(r.uniform(-5,0,(len(Z),1))); d[:,3:6]*=4; d[:,6+nf:6+2*nf]*=4; Z=Z+M*d; k=r.random(len(Z))<.05; j=r.integers(nr,size=len(Z)); Z[k,6+2*nf+j[k]]*=-1; Z[:,6+2*nf:]=np.sign(Z[:,6+2*nf:]); q=np.array([0,1,2]); w=total(Z,share)[0]; e=(w-T_*r.gumbel(size=len(w))*.3).reshape(-1,m); a=np.arange(len(X)); j=e.argmin(1); wj=w.reshape(-1,m)[a,j]; b=(wj<y)|((wj<1e3)&(wj-y<T_*.3*r.exponential(size=len(X)))); X[b]=Z.reshape(-1,m,DIM)[a,j][b]; y[b]=wj[b]; gen+=1
        if gen%25==0 and T_<.2: o=np.argsort(y); X[o[-15:]]=X[o[:15]]; y[o[-15:]]=y[o[:15]]
    o=np.argsort(y); X,y=X[o],y[o]; _,m,v=total(X[:1],share); P,Q,sp,_=build(X[:1]); print('share %g gens %d least'%(share,gen),y[:4],'| pleat mean %.3f ring one mean %.3f'%tuple(m[:,0]),'| corners',v[:,0],'| middle velocities',Q[0,:3].round(3).tolist())
