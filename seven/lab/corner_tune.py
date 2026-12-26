"""Tune a rule for the corner inequality: the smallest coefficients whose value stays above NEED at every corner found so far (a linear programme), against attackers that know
folds shut once or twice, one or two rays along the motion, resting rays, faces standing upright, and a descent in the seven heights.

  python3 corner_tune.py <seed> <seconds> <largest coefficient> <tag> <NEED>     in a scratch directory (15 minutes is enough); keeps its cuts in best_<tag>.json and the rule in r_<tag>.txt
"""
import numpy as np,subprocess,os,sys,time,json
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); import corner_attack as att,walk
from scipy.optimize import linprog
def meet(a,b,s):   # unit vector at 60 degrees from a and b
    c=(a*b).sum(1); w=np.cross(a,b); k=1/(2*(1+c)); r2=1-2*k*k*(1+c); return k[:,None]*(a+b)+(s*np.sqrt(np.maximum(r2,0))/np.maximum(np.linalg.norm(w,axis=1),1e-300))[:,None]*w, r2>1e-9
h=np.sqrt(3)/2; seed=int(sys.argv[1]); LIM=float(sys.argv[2]); BOX=float(sys.argv[3]); tag=sys.argv[4]; NG=40; NEED=float(sys.argv[5])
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
for l in open(HERE+'/sheets/corner_box.rule'): i,x=l.split(); c[int(i)]=float(x)
best=(-9,c.copy()); lows={}; arc=[pop.copy()] if len(pop) else []; t0=time.time(); it=0; ub=9
while time.time()-t0<LIM:
    q=[rand(120000),special(60000),special(60000)]; 
    if len(pop):
        m=np.repeat(pop[:60],60,0); s=10**rng.uniform(-4,-.3,(len(m),1)); m[:,:6]+=s*rng.normal(size=(len(m),6)); m[rng.random(len(m))<.1,8:]=-1; q.append(m)
    if arc:
        ar=np.concatenate(arc); ar=ar[rng.permutation(len(ar))[:160]]; q.append(ar); m=np.repeat(ar[:80],40,0); m[:,:6]+=10**rng.uniform(-4,-.3,(len(m),1))*rng.normal(size=(len(m),6)); q.append(m)
    T=[];TH=[];PP=[]
    for k,p in enumerate(q):
        t,th,ok=gen(p); j=np.where(ok)[0]; j=rng.permutation(j)[:130]; T.append(t[j]);TH.append(th[j]);PP.append(p[j])
    for t in (NEAR[:150],nudge(NEAR[:40],6)[:200],nudge(NEAR[rng.permutation(len(NEAR))[:60]],2),upright(4000)[:250]): T.append(t);TH.append(folds(t));PP.append(np.full((len(t),10),np.nan))
    if len(pop): t,th,ok=gen(pop[:120]); T.append(t[ok]);TH.append(th[ok]);PP.append(pop[:120][ok])
    T+= [np.array([x[0] for x in SP])]; TH+=[np.array([x[1] for x in SP])]; PP.append(np.full((len(SP),10),np.nan)); T=np.concatenate(T);TH=np.concatenate(TH);PP=np.concatenate(PP)
    R=score(c,T,TH); v=R[:,0]; o=np.argsort(v); lo=v[o[0]]; n=0; miss=0; oo=o[np.isfinite(v[o])]; oo=oo[legal(T[oo])&(np.abs(turn(T[oo]))<1e-6)]; NEAR=np.concatenate([T[oo[:100]],NEAR[rng.permutation(len(NEAR))[:300]],U])
    for j in np.r_[o[:30],o[np.isnan(PP[o,0])][:25]]:
        a,z=cut(c,T[j],TH[j],R[j,1:]); cc=a@c[IX]+z
        if abs(cc-v[j])>1e-3: miss+=1; continue
        A.append(a.tolist()); b.append(z); n+=1
    kd=it%2; old=att.attack(c,rng,2.5,kd,40); lo2=9
    if old:
        v2,H2,G2,t2=old; j2=np.argsort(v2)[:25]; lo2=v2[j2[0]]
        for j in j2:
            a,z=cut2(c,H2[j],G2[j],t2[j])
            if v2[j]<90 and abs(a@c[IX]+z-v2[j])<1e-3: A.append(a.tolist()); b.append(z); n+=1
    lows[it%4]=min(lo,lo2); new=min(lo,lo2); json.dump(dict(A=A,b=b,pop=pop.tolist()),open("best_%s.json"%tag,"w")) if it%5==4 else None
    j=o[:30]; j=j[~np.isnan(PP[j,0])]; arc.append(PP[j]); arc=[np.concatenate(arc)[-6000:]]
    keep=o[~np.isnan(PP[o,0])][:150]; pop=PP[keep]
    if new>best[0]: best=(new,c.copy())
    elif 1: best=(best[0]-.004,best[1])
    M=np.array(A); nI=len(IX); r=linprog(np.ones(2*nI),A_ub=np.c_[-M,M],b_ub=np.array(b)-NEED,bounds=[(0,BOX)]*(2*nI),method='highs')
    if r.x is None: print('no rule left at',NEED); break
    ub=r.fun; c=np.zeros(127); c[126]=1; c[IX]=r.x[:nI]-r.x[nI:]; it+=1
    if it%6==1: print('%4.0fs new family %.3f round %d: this rule %.3f / old attack %.3f, cuts %d (+%d, %d unread), size of the next %.4f, best seen %.3f'%(time.time()-t0,v[np.isnan(PP[:,0])].min(),it,lo,lo2,len(A),n,miss,ub,best[0]),flush=True)
json.dump(dict(A=A,b=b,pop=pop.tolist(),best=best[0],c={str(i):best[1][i] for i in IX}),open('best_%s.json'%tag,'w')); print('best',best[0],{i:round(best[1][i],4) for i in IX})
