"""Split the triangle sum round a lone pleat (faces.py) into single stars and single triangles. Next step after split.py, where only the pleat corner was kept whole.
Pieces, up to a shift: the whole star of a pleat corner (V), of the two kinds of ring-one corner (W, E), and 10 kinds of triangle. A star seen along its own velocity is a list of heights t_k of its rays whose
longitude steps add to 2 pi. Triangles hand any function of their corner to the star there; stars hand any function of a shared edge (its projection, two speeds, its fold) to the star at the other end.
Triangles inside ring two keep the standard rule at their ring-two corners and edges. If all 13 pieces are nonnegative for one choice, the pleat is paid for, for every motion.
    python stars.py <s> <secs> <seed> [file]     Linear program with cuts: a search for the choice, not a proof."""
import sys,time,numpy as np; from scipy.optimize import linprog
s,secs,seed=float(sys.argv[1]),float(sys.argv[2]),int(sys.argv[3]); r_=np.random.default_rng(seed); H=np.sqrt(3)/2; PT=np.array([[0,0,0],[1,0,0],[.5,H,0]]); BD=float(__import__('os').environ.get('BD','30')); CAP=.5
FR=[lambda x,o:.862*x*o-.29*x**1.5+.975*x**2-.921*x**3*o+.312*x**6, lambda x,o:.91*x*o+.732*x**3-x**3*o+.594*x**4-.352*x**6, lambda x,o:1.013*x*o+.1*x**3-1.107*x**3*o+1.557*x**4-.705*x**6][2 if s<.27 else 1 if s<.37 else 0]
FACE=['VVW','VWE','VEW','WE3','EW4','W35','W54','E46','E67','E73']
# stars: rays in order, and the triangle corner between each ray and the next one (inside a corner the first ray goes to the next corner of the triangle)
STAR={'V':('a w e t b'.split(),[('VVW',0),('VWE',0),('VEW',0),('VVW',1)]),                          # a=V(j+2) w=W(j) e=E(j) t=W(j-2) b=V(j-2); between b and a the flat triangle
      'W':('V2 Eb 3 5 4 Ea V1'.split(),[('VEW',2),('WE3',0),('W35',0),('W54',0),('EW4',1),('VWE',1),('VVW',2)]),
      'E':('V Wa 4 6 7 3 Wb'.split(),[('VWE',2),('EW4',0),('E46',0),('E67',0),('E73',0),('WE3',1),('VEW',1)])}
# edges between stars: (star, ray) at the first end, (star, ray) at the second
LINK={'VWb':(('V','w'),('W','V1')),'VWa':(('V','t'),('W','V2')),'VE':(('V','e'),('E','V')),'WEa':(('W','Ea'),('E','Wa')),'WEb':(('W','Eb'),('E','Wb')),'VV':(('V','a'),('V','b')),'S':(('V','b+'),('V','a-'))}
FAR={('WE3',2,'n'):'W3',('WE3',2,'p'):'E3',('EW4',2,'n'):'E4',('EW4',2,'p'):'W4',('W35',1,'p'):'W3',('W35',2,'n'):'W5',('W54',1,'p'):'W5',('W54',2,'n'):'W4',('E46',1,'p'):'E4',('E46',2,'n'):'E6',('E67',1,'p'):'E6',('E67',2,'n'):'E7',('E73',1,'p'):'E7',('E73',2,'n'):'E3'}
NK,NH=12,11; var={}; block=lambda k,n:[var.setdefault(k+(i,),len(var)) for i in range(n)]
for _,(_,C) in STAR.items():
    for f,i in C: block((f,i,'fg'),2); [block((f,i,z),NK) for z in 'npNP']
for e in sorted(set(FAR.values())): block((e,'k'),NK)
for e in LINK: block((e,'k'),NK); block((e,'h'),NH)
MU=var.setdefault('mu',len(var)); NV=len(var)
def base(t,ra,rb):
    m=np.minimum(ra,rb); M=np.maximum(ra,rb); x=np.minimum(np.abs(t)/m,1); o=m/M; z=np.sign(t); ms=m**s; g=(ra-rb)/(ra+rb)
    F=z*ms*FR(x,o); K=np.stack([F,F*g,F*o,z*ms*x,z*ms*x*o,z*ms*x**3,z*ms*x**3*o,z*ms*x**6,ms,ms*g,z*ms*x*g,z*ms*x**3*g],1); h=np.stack([ms,ms*x**2,ms*x**4,z*ms*x,z*ms*x**3,ms*g*x**2,ra**s-rb**s,z*x*(ra**s-rb**s),ms*o,F,F*g],1)
    return K,h,F
def make(q):
    V=np.zeros((len(q),3,3))
    for i in range(3): V[:,i,0]=q[:,0]-q[:,2]*(PT[i,1]-H/3); V[:,i,1]=q[:,1]+q[:,2]*(PT[i,0]-.5)
    V[:,:,2]=np.abs(q[:,3:]); return V/np.maximum(np.abs(V).max((1,2)),1e-300)[:,None,None]
def step(a,b):   # rays at heights a, b: longitude step, inclinations at the first and at the second
    L=np.sqrt(np.maximum(.75-a*a-b*b+a*b,0)); return np.arctan2(L,.5-a*b),np.arctan2(b-a/2,L),np.arctan2(a-b/2,L)
def add(R,k,X): q=var[k+(0,)]; R[:,q:q+X.shape[1]]+=X
def frow(f,V,raw=False):
    r=np.maximum(np.linalg.norm(V,axis=2),1e-200); n=len(V); R=np.zeros((n,NV)); fix=np.zeros(n); rs=r**s; tot=rs.sum(1); near=[k for k in f if k in 'VWE']
    for i in range(3):
        j,k=(i+1)%3,(i+2)%3; x=V[:,i]@(PT[j]-PT[i]); y=V[:,i]@(PT[k]-PT[i]); A,B=np.clip(x/r[:,i],-1,1),np.clip(y/r[:,i],-1,1); L=V[:,i,2]/r[:,i]*H; ph,Tn,Tp=np.arctan2(L,.5-A*B),np.arctan2(B-A/2,L),np.arctan2(A-B/2,L); inside=f[i] not in 'VWE'
        if inside: fix+=rs[:,i]*(ph-2*np.pi/7)
        else: add(R,(f,i,'fg'),np.stack([rs[:,i]*ph,rs[:,i]],1))
        for z,Z,t,w,T in (('n','N',x,j,Tn),('p','P',y,k,Tp)):
            K,h,F=base(t,r[:,i],r[:,w])
            if not inside: add(R,(f,i,z),K*T[:,None]); add(R,(f,i,Z),h)
            elif (f,i,z) in FAR: add(R,(FAR[f,i,z],'k'),K*T[:,None])
            else: fix-=F*T
    return (R,fix) if raw else (R/tot[:,None],fix/tot)
def srow(v,q,direct=None):   # q: heights t (m of them, longitudes already add to 2 pi), then the speed of each neighbour over its height as two numbers; for V two more neighbours b+ (on b) and a- (on a)
    ray,C=STAR[v]; m=len(ray); t=q[:,:m]; n=len(q); nm=ray+(['b+','a-'] if v=='V' else []); tt=np.column_stack([t]+([t[:,4],t[:,0]] if v=='V' else [])); k=len(nm)
    sp=direct if direct is not None else np.maximum(np.abs(tt)*np.exp(np.abs(q[:,m:m+k])),1e-12)+np.exp(np.minimum(q[:,m+k:m+2*k],8))*(q[:,m+k:m+2*k]>-15); R=np.zeros((n,NV)); one=np.ones(n); ph,Tn,Tp=step(t,np.roll(t,-1,1)); th=Tn+np.roll(Tp,1,1); ix={x:i for i,x in enumerate(nm)}
    ok=(np.abs(ph.sum(1)-2*np.pi)<1e-6)&((.75-t*t-np.roll(t,-1,1)**2+t*np.roll(t,-1,1))>=-1e-9).all(1)
    for c,(f,i) in enumerate(C):
        d=(c+1)%m; add(R,(f,i,'fg'),-np.stack([ph[:,c],one],1))
        for z,Z,u,T in (('n','N',c,Tn[:,c]),('p','P',d,Tp[:,c])): K,h,_=base(t[:,u],one,sp[:,u]); add(R,(f,i,z),-K*T[:,None]); add(R,(f,i,Z),-h)
    for e in sorted(set(FAR.values())):
        if e[0]==v: u=ix[e[1]]; add(R,(e,'k'),-base(-tt[:,u],sp[:,u],one)[0]*th[:,u:u+1])          # the far end of this edge, added over its two triangles, is K x fold; the fold is the same from both ends
    for e,(p,r) in LINK.items():
        for (w,x),sg in ((p,1),(r,-1)):
            if w!=v: continue
            u=ix[x]; K,h,_=base(tt[:,u],one,sp[:,u]) if sg>0 else base(-tt[:,u],sp[:,u],one)
            fold=th[:,ix[{'b+':'b','a-':'a'}.get(x,x)]] if e!='S' else 0*one; add(R,(e,'k'),sg*K*fold[:,None]); add(R,(e,'h'),sg*h)
    tot=1+(sp**s).sum(1)
    if direct is not None: return R
    R=R/tot[:,None]; R[:,MU]=1/tot; R[~ok]=np.nan; return R
GR=np.linspace(-1,1,201)
def close(t,k,near):   # change height k so that the longitudes add to 2 pi (nearest root to the old value if near)
    n,m=t.shape; a,b=t[np.arange(n),(k-1)%m],t[np.arange(n),(k+1)%m]; u=t.copy(); u[np.arange(n),k]=np.nan; ph=step(u,np.roll(u,-1,1))[0]; need=2*np.pi-np.nansum(ph,1)
    def F(x): w=step(a,x)[0]+step(x,b)[0]-need; bad=(.75-a*a-x*x+a*x<0)|(.75-b*b-x*x+b*x<0); return np.where(bad,np.nan,w)
    G=np.stack([F(np.full(n,g)) for g in GR],1); cr=(G[:,:-1]*G[:,1:]<=0); mid=(GR[1:]+GR[:-1])/2; w=np.where(cr,np.abs(mid-t[np.arange(n),k][:,None]) if near else r_.random(cr.shape),9); j=w.argmin(1); ok=w.min(1)<9; lo,hi=GR[j],GR[j+1]; fl=F(lo)
    for _ in range(42): c=(lo+hi)/2; fc=F(c); s_=fl*fc>0; lo=np.where(s_,c,lo); fl=np.where(s_,fc,fl); hi=np.where(s_,hi,c)
    out=t.copy(); out[np.arange(n),k]=(lo+hi)/2; return out,ok
def sdraw(v,n):
    m=len(STAR[v][0]); k=7; out=[]; c=0
    while c<n: N=6000; t=r_.uniform(-1,1,(N,m))*np.where(r_.random((N,1))<.4,1,r_.uniform(0,1,(N,1))); t,ok=close(t,r_.integers(m,size=N),False); q=np.column_stack([t,r_.exponential(1,(N,k))*(r_.random((N,k))<.7),np.where(r_.random((N,k))<.6,-20,r_.uniform(-14,4,(N,k)))])[ok]; ok=np.isfinite(srow(v,q)[:,MU]); out.append(q[ok]); c+=ok.sum()
    return np.vstack(out)[:n]
def draw(n):
    q=np.column_stack([r_.normal(size=(n,3))*10**r_.uniform(-6,1,(n,3)),np.where(r_.random((n,3))<.3,0,10**r_.uniform(-8,3,(n,3)))]); i=r_.integers(3,size=n); k=r_.integers(3,size=n)==0; e=10**r_.uniform(-7,0,(n,2))*r_.normal(size=(n,2))
    q[k,0]=(q[:,2]*(PT[i,1]-H/3)*(1+e[:,0]))[k]; q[k,1]=(-q[:,2]*(PT[i,0]-.5)*(1+e[:,1]))[k]; w=r_.random(n)<.35; q[w]=np.column_stack([r_.normal(size=(n,3))*10**r_.uniform(-1,1,(n,1)),np.abs(r_.normal(size=(n,3)))])[w]; return q
val=lambda f,X,q:np.nan_to_num(srow(f,q)@X,nan=9) if f in STAR else (lambda R,b:R@X+b)(*frow(f,make(q)))
def low(f,X,rounds=12,keep=50):
    st=f in STAR; q=sdraw(f,3000) if st else draw(5000); v=val(f,X,q); o=np.argsort(v)[:keep]; q,v=q[o],v[o]; a=np.arange(len(q)); G=12
    for _ in range(rounds):
        z=np.repeat(q,G,0); d=10**r_.uniform(-3,.3,(len(z),1))
        if st: m=len(STAR[f][0]); M=r_.random(z.shape)<.3; d=d*np.where(np.arange(z.shape[1])<m,.4,1); z=z+M*d*r_.normal(size=z.shape); z[:,:m]=np.clip(z[:,:m],-1,1); z[:,:m]=close(z[:,:m],r_.integers(m,size=len(z)),True)[0]
        else: z=z*np.exp(d*r_.normal(size=z.shape)*(r_.random(z.shape)<.5))+(r_.random(z.shape)<.15)*d*r_.normal(size=z.shape)*np.abs(z).max(1,keepdims=True); z[:,3:]=np.abs(z[:,3:]); z[:,3:]*=r_.random((len(z),3))>.02
        w=val(f,X,z).reshape(-1,G); j=w.argmin(1); b=w[a,j]<v; q[b]=z.reshape(-1,G,z.shape[1])[a,j][b]; v[b]=w[a,j][b]
    return q,v
PIECE=list(STAR)+FACE
def lines(f,q):
    if f in STAR: return srow(f,q),np.zeros(len(q))
    return frow(f,make(q))
if __name__=='__main__':
    t0=time.time(); A={}; B={}; Q={}; np.set_printoptions(precision=3,suppress=True,linewidth=220); print('%d numbers to choose'%NV,flush=True); it=0
    for f in PIECE: Q[f]=sdraw(f,1500) if f in STAR else draw(600); A[f],B[f]=lines(f,Q[f]); assert np.isfinite(A[f]).all()
    while time.time()-t0<secs:
        Au=-np.vstack([np.where(np.arange(NV)==MU,-(A[f][:,MU:MU+1] if f=='V' else 0),A[f]) for f in PIECE]); bu=np.concatenate([B[f] for f in PIECE]); c=np.zeros(NV); c[MU]=-1
        z=linprog(c,A_ub=Au,b_ub=bu,bounds=[(-BD,BD)]*(NV-1)+[(None,CAP)],method='highs-ipm',options=dict(ipm_optimality_tolerance=1e-7)); X=z.x; it+=1; X0=X.copy(); X0[MU]=0; res=[]; act=bu-Au@X; k=0; tl=time.time()
        w=-z.ineqlin.marginals; Q0=dict(Q); B0=dict(B)
        for f in PIECE:
            n=len(B[f]); sl=act[k:k+n]; k+=n; q,v=low(f,X0); res.append(v.min()); R,b=lines(f,q); g=np.isfinite(R).all(1); keep=sl<(.4 if len(bu)>16000 else 99); A[f]=np.vstack([A[f][keep],R[g]]); B[f]=np.concatenate([B[f][keep],b[g]]); Q[f]=np.vstack([Q[f][keep],q[g]])
        print('round %d %3.0fs (attack %.0fs) rows %d: ceiling %.4f | least found'%(it,time.time()-t0,time.time()-tl,len(bu),X[MU]),' '.join('%s %.3f'%x for x in zip(PIECE,res)),flush=True)
        if len(sys.argv)>4: np.savez(sys.argv[4],X=X)
        if X[MU]<0:
            print('no such choice in this family; at the bound %d; weights in the blocking mix:'%(np.abs(X[:-1])>.99*BD).sum()); k=0
            for f in PIECE: n=len(B0[f]); u=w[k:k+n]; k+=n; print('%s %.3f'%(f,u.sum()),end='  '); globals().setdefault('TOP',[]).extend((u[i],f,Q0[f][i]) for i in np.argsort(-u)[:12])
            print()
            for u,f,x in sorted(TOP,key=lambda a:-a[0])[:40]:
                if f in STAR: m=len(STAR[f][0]); tt=np.r_[x[:m],[x[4],x[0]] if f=='V' else []]; print('%.4f %s heights'%(u,f),x[:m],'speeds',np.maximum(np.abs(tt)*np.exp(np.abs(x[m:m+len(tt)])),1e-12)+np.exp(np.minimum(x[m+len(tt):m+2*len(tt)],8))*(x[m+len(tt):m+2*len(tt)]>-15))
                else: V=make(x[None])[0]; r=np.linalg.norm(V,axis=1); print('%.4f %s speeds'%(u,f),r/r.max(),'t/m',np.array([V[i]@(PT[(i+1)%3]-PT[i])/min(r[i],r[(i+1)%3]) for i in range(3)]),'up',V[:,2]/r)
            break
