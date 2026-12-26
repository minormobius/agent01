"""Attack one rule from a new seed: many starts, then descents in the seven heights that are kept apart. Prints the six lowest different spots.

  python3 corner_fresh.py <seed> <seconds> 3 <rule file> .1     in a scratch directory; give it 8 minutes. Never score a fold shut exactly: corner_true.cpp lets a speed float there.
"""
import numpy as np,subprocess,os,sys,time,json
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); import corner_attack as att,walk
from scipy.optimize import linprog
def meet(a,b,s):   # unit vector at 60 degrees from a and b
    c=(a*b).sum(1); w=np.cross(a,b); k=1/(2*(1+c)); r2=1-2*k*k*(1+c); return k[:,None]*(a+b)+(s*np.sqrt(np.maximum(r2,0))/np.maximum(np.linalg.norm(w,axis=1),1e-300))[:,None]*w, r2>1e-9
h=np.sqrt(3)/2; seed=int(sys.argv[1]); LIM=float(sys.argv[2]); BOX=float(sys.argv[3]); tag='fresh'+sys.argv[1]; NG=40; NEED=float(sys.argv[5])
IX=[0,1,2,3,4,5,6,10,14,27,28,29,30,31,32,36,37,38,39,40,41]; rng=np.random.default_rng(seed)
if not os.path.exists('corner_true'): subprocess.run(['g++','-O3','-march=native','-fopenmp','-o','corner_true',HERE+'/corner_true.cpp'],check=True)
def rot(a,ph):
    e=np.where(np.abs(a[:,:1])<.7,[[1.,0,0]],[[0,1.,0]]); e=np.cross(a,e); e/=np.linalg.norm(e,axis=1)[:,None]; f=np.cross(a,e); return .5*a+h*(np.cos(ph)[:,None]*e+np.sin(ph)[:,None]*f)
def gen(p):
    """p (n,8): log10 of the angle between rays 0 and 2, three turns, log10 angle and turn of the axis, two side signs; rest: axis made level to rays chosen in p[:,8:10]"""
    n=len(p); o=np.zeros(n); r0=np.stack([o,o,o+1],1); d=10**p[:,0]; r2=np.stack([np.sin(d),o,np.cos(d)],1); r1,k=meet(r0,r2,np.sign(p[:,6])); r3=rot(r2,p[:,1]); r6=rot(r0,p[:,2]); r4=rot(r3,p[:,3]); r5,l=meet(r4,r6,np.sign(p[:,7])); k&=l&(d<2.09)
    B=np.stack([r0,r1,r2,r3,r4,r5,r6],1); q=10**p[:,4]; u=np.stack([np.sin(q)*np.cos(p[:,5]),np.sin(q)*np.sin(p[:,5]),np.cos(q)],1)
    a,b=p[:,8].astype(int),p[:,9].astype(int); i=np.arange(n); x=np.cross(B[i,a%7],B[i,b%7]); nx=np.linalg.norm(x,axis=1); two=(a>=0)&(b>=0)&(a!=b)&(nx>1e-6); one=(a>=0)&~two
    u=np.where(two[:,None],x/np.maximum(nx,1e-300)[:,None],u); w=u-(u*B[i,a%7]).sum(1)[:,None]*B[i,a%7]; u=np.where(one[:,None],w/np.maximum(np.linalg.norm(w,axis=1),1e-300)[:,None],u)
    N=np.cross(B,np.roll(B,-1,1)); s=np.einsum('njk,nk->nj',N,u); sg=np.sign(s[:,:1]); u=u*sg; s=s*sg; k&=(s>1e-12).all(1); t=np.einsum('njk,nk->nj',B,u); P=B-t[...,None]*u[:,None]; lon=np.arctan2(s,(P*np.roll(P,-1,1)).sum(2)); k&=np.abs(lon.sum(1)-2*np.pi)<1e-3
    t=np.where(np.abs(t)<1e-14,0,t); Nn=N/np.linalg.norm(N,axis=2)[...,None]; M=np.roll(Nn,1,1); th=np.arctan2((B*np.cross(M,Nn)).sum(2),(M*Nn).sum(2)); return t,th,k
def rand(n):
    p=np.empty((n,10)); p[:,0]=np.where(rng.random(n)<.5,rng.uniform(-4,.32,n),np.log10(rng.uniform(.2,2.09,n))); p[:,1:4]=rng.uniform(0,2*np.pi,(n,3)); p[:,4]=np.where(rng.random(n)<.6,p[:,0]+rng.uniform(-1.,1.,n),np.log10(np.arccos(rng.uniform(-1,1,n)))); p[:,5]=rng.uniform(0,2*np.pi,n); p[:,6:8]=rng.choice([-1,1],(n,2)); r=rng.random(n); p[:,8]=np.where(r<.4,rng.integers(0,7,n),-1); p[:,9]=np.where(r<.25,rng.integers(0,7,n),-1); return p
def ang(a,b):
    e=np.where(np.abs(a[:,:1])<.7,[[1.,0,0]],[[0,1.,0]]); e=np.cross(a,e); e/=np.linalg.norm(e,axis=1)[:,None]; f=np.cross(a,e); return np.arctan2((b*f).sum(1),(b*e).sum(1))
def special(n):
    '''a fold shut at ray 1 and a second special thing: another shut fold, or level rays with the axis along rays 0 and 2'''
    p=rand(n); p[:,0]=rng.uniform(-5,-1,n); p[:,8:]=-1; o=np.zeros(n); r0=np.stack([o,o,o+1],1); d=10**p[:,0]; r2=np.stack([np.sin(d),o,np.cos(d)],1); r3=rot(r2,p[:,1]); s=rng.choice([-1,1],n); e=lambda:10**rng.uniform(-6,-1,n)*rng.normal(size=n); k=rng.integers(0,6,n)
    r6,_=meet(r0,r3,s); a6=ang(r0,r6); p[:,2]=np.where(k<2,a6+e(),p[:,2]); p[:,3]=np.where(k==1,ang(r3,r6)+e(),p[:,3]); p[:,3]=np.where(k==2,ang(r3,r2)+e(),p[:,3]); p[:,3]=np.where(k==3,ang(r3,r6)+e(),p[:,3])
    lo=np.arctan2(r3[:,1],r3[:,0])+s*np.arccos(.5/np.sqrt(.75)); r4=np.stack([np.cos(lo),np.sin(lo),o],1); p[:,3]=np.where(k>=4,ang(r3,r4)+np.where(rng.random(n)<.5,0,e()),p[:,3]); l2=lo+s*np.pi/3; r5=np.stack([np.cos(l2),np.sin(l2),o],1); r6b,_=meet(r0,r5,rng.choice([-1,1],n)); p[:,2]=np.where(k==5,ang(r0,r6b)+np.where(rng.random(n)<.5,0,e()),p[:,2]); p[k>=4,8]=4; p[k==5,9]=5
    p[:,4]=np.where(rng.random(n)<.8,p[:,0]+rng.uniform(-1.5,1,n),p[:,4]); return p
SP=[]
for q in ([0,0,0,0],[.25,-.25,-.25,.25],[-.2,-.2,-.2,-.2],[.5,0,0,.5]):
    H,th,l=att.polestar(np.array([q],float)); 
    if l[0]: SP.append((H[0],th[0]))
def score(c,T,TH,N=NG):
    f='r_%s.txt'%tag; open(f,'w').write(''.join('%d %.12g\n'%(i,c[i]) for i in IX if c[i])); r=subprocess.run([os.path.abspath('corner_true'),str(N),'v'],input='\n'.join(' '.join('%.17g'%x for x in np.r_[a,b]) for a,b in zip(T,TH)),capture_output=True,text=True,env=dict(os.environ,RULE=f)); L=[list(map(float,l.split())) for l in r.stdout.strip().split('\n')]; return np.array([(l+[-9]*7)[:8] for l in L])
def cut(c,t,th,g):
    """linear in c: value of these speeds with the branch taken at c"""
    rest=g<-.5; none=g<-8; tt=np.where(rest,(-g-2)*1e-30,t); gg=np.where(rest,1e-30,np.maximum(g,1e-200)); 
    def pq(cc): P,Q=walk.coef(tt[None],gg[None],cc); return (P+th*Q)[0]
    K=pq(c); w=np.where(none,0,np.where(K>0,np.minimum(1,gg)**.25,1.)); w=np.where(rest&(K>0),0,w); z=np.zeros(127); z[126]=1; o=[]
    for i in IX: e=np.zeros(127); e[i]=1; o.append((w*pq(e)).sum())
    return np.array(o),(w*pq(z)).sum()+np.sqrt(5)-7
def cut2(c,t,g,th):
    g=np.maximum(g,1e-300); K=(lambda q:q[0]+th*q[1])(walk.coef(t[None],g[None],c))[0]; w=np.where(K>0,np.minimum(1,g)**.25,1.); o=[]
    for i in IX+[126]: e=np.zeros(127); e[i]=1; q=walk.coef(t[None],g[None],e); o.append((w*(q[0]+th*q[1])[0]).sum())
    return np.array(o[:-1]),o[-1]+np.sqrt(5)-7
def folds(t):
    n=np.roll(t,-1,1); p=np.roll(t,1,1); c=h*np.sqrt(np.maximum(1-t*t,1e-300)); return np.arcsin(np.clip((n-t/2)/c,-1,1))+np.arcsin(np.clip((p-t/2)/c,-1,1))
def turn(t):
    n=np.roll(t,-1,1); return np.arccos(np.clip((.5-t*n)/np.sqrt(np.maximum((1-t*t)*(1-n*n),1e-300)),-1,1)).sum(1)-2*np.pi
def legal(t): n=np.roll(t,-1,1); return (np.abs(folds(t))<np.pi-1e-6).all(1)&(np.abs(t)<1-1e-9).all(1)&((.75-t*t-n*n+t*n)>=0).all(1)
def close(t,k):
    i=np.arange(len(t))
    for _ in range(40):
        f=turn(t); a=t.copy(); a[i,k]+=1e-7; d=(turn(a)-f)/1e-7; t[i,k]-=np.clip(np.where(np.abs(d)>1e-9,f/np.where(d==0,1,d),9),-.05,.05); t=np.clip(t,-1,1)
    return t[(np.abs(turn(t))<1e-10)&legal(t)]
def upright(n):
    '''heights with one to three faces standing upright (both rays in one plane with the motion), level rays, and free ones'''
    t=rng.uniform(-1,1,(n,7))*rng.choice([.3,.6,1],(n,1)); i=np.arange(n)
    for r in range(3):
        on=rng.random(n)<[1,.5,.2][r]; k=rng.integers(0,7,n); b=np.arccos(np.clip(t[i,k],-1,1))+rng.choice([-1,1],n)*np.pi/3; e=np.where(rng.random(n)<.5,1-10**rng.uniform(-9,-2,n),1.); t[i,(k+1)%7]=np.where(on,np.cos(b)*e,t[i,(k+1)%7])
    t=np.where(rng.random((n,7))<rng.choice([0,.3,.5],(n,1)),10**rng.uniform(-9,-2,(n,7))*rng.choice([-1,1],(n,7)),t); return close(t,rng.integers(0,7,n))
def nudge(t,m):
    t=np.repeat(t,m,0); n=len(t); return close(np.clip(t+10**rng.uniform(-9,-1,(n,1))*rng.normal(size=t.shape)*(rng.random(t.shape)<.5),-1,1),rng.integers(0,7,n))
U=np.array([[0.060726,-0.005496,-0.00429,-0.001345,-0.242225,0.448156,0.89479-d] for d in (0,1e-7,1e-6)]);
def fit(t,k):
    for _ in range(60): f=turn(t[None])[0]; a=t.copy(); a[k]+=1e-7; t[k]-=np.clip(f/((turn(a[None])[0]-f)/1e-7),-.02,.02)
    return t
U=np.array([fit(x,5) for x in U]); U=np.concatenate([U,np.roll(U[:,::-1],1,1),-U]); TP=np.loadtxt(HERE+'/sheets/corner_check.txt')[:,1:8]; NEAR=np.concatenate([U,close(TP.copy(),np.full(len(TP),3))])
c=np.zeros(127); c[126]=1
if os.path.exists('best_%s.json'%tag): d=json.load(open('best_%s.json'%tag)); A,b=d['A'],d['b']; pop=np.array(d['pop'])
else: A,b=[],[]; pop=np.empty((0,10))
for l in open(sys.argv[4]): i,x=l.split(); c[int(i)]=float(x)

c[:]=0; c[126]=1
for l in open(sys.argv[4]): i,x=l.split(); c[int(i)]=float(x)
P=np.concatenate([upright(6000)[:60],NEAR[:25]]+[gen(q)[0][gen(q)[2]][:30] for q in (rand(60000),special(60000))]); P=P[legal(P)]; t0=time.time(); k=0
R=score(c,P,folds(P))[:,0]
while time.time()-t0<LIM:
    o=np.argsort(R)[:12]; r=rng.integers(0,len(R),12); Q=np.concatenate([nudge(P[o],8),nudge(P[r],4),upright(3000)[:80]]); q=score(c,Q,folds(Q))[:,0]; P=np.concatenate([P,Q]); R=np.concatenate([R,q]); k+=1
    o=np.argsort(R); keep=[]; 
    for j in o:
        if len(keep)>=150: break
        if all(np.abs(P[j]-P[m]).max()>.02 for m in keep[:150]) or rng.random()<.02: keep.append(j)
    P,R=P[keep],R[keep]
print(sys.argv[4],'seed',seed,'steps',k,'lowest different spots',R[:6].round(4).tolist(),'at',P[0].round(5).tolist())
