# corners with some neighbours standing (almost) still: V_j=0 exactly for j in S needs b_j.U=0. Their weight min(1,g)^s may then be anything down to 0. Tries saved rules of corner.py on them.
# Each start is then walked downhill, the still neighbours staying still and the unit lengths and signs kept exactly.
#   python3 still.py <rule.npz> <seconds> <seed>
import os,sys,time,numpy as np
from scipy.optimize import least_squares, linprog
fn=sys.argv[1]; s=float(fn.split('corner_')[-1].split('_')[0]); lim=float(sys.argv[2]); seed=int(sys.argv[3])
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'corner.py')).read(); a=src.index('def rot('); b=src.index('def draw('); h=np.sqrt(3)/2; rng=np.random.default_rng(seed); LAST=[None]*3; big=FACE=True
code=src[a:b].replace("m=np.minimum(1,g); z=m**s;","m=np.minimum(1,g); z=np.where(g<1e-9,0,m**s);").replace("z={j:m[j]**s for j in (1,2)}","z={j:np.where(r[j]<1e-9,0,m[j]**s) for j in (1,2)}"); assert code.count('1e-9,0')==2
exec(code); c=np.load(fn)['c']; t0=time.time(); best={}; cnt={}
def rand():
    while True:
        f=np.column_stack([rng.uniform(-3,3,(50000,4)),rng.choice([-1.,1.],50000),rng.normal(size=(50000,3))]); f[:,5:]/=np.linalg.norm(f[:,5:],axis=1)[:,None]; ok,th,t=star(f[:,:4],f[:,4],f[:,5:]); yield from f[ok][:400]
gen=rand()

def proj(q,k,S):
    """nearest star with b_S square to U"""
    def g0(x): return np.r_[rays(x[None,:4],q[4:5])[1][0][S]@x[4:],x[4:]@x[4:]-1]
    x=np.r_[q[:4],q[5:]]
    for _ in range(8):
        r=g0(x)
        if np.abs(r).max()<1e-13: return np.r_[x[:4],q[4],x[4:]]
        J=np.stack([(g0(x+1e-6*e)-g0(x-1e-6*e))/2e-6 for e in np.eye(7)],1); x=x-np.linalg.lstsq(J,r,rcond=1e-9)[0]
    return None
def system(q,S):
    b_=rays(q[None,:4],q[4:5])[1][0]; u=q[5:]; N=np.cross(b_,np.roll(b_,-1,0))/h; Np=np.roll(N,1,0); A=np.zeros((14,21)); y=np.zeros(14)
    for j in range(7): i=(j+1)%7; e=b_[i]-b_[j]; A[j,3*j:3*j+3]=b_[j]; y[j]=b_[j]@u; A[7+j,3*i:3*i+3]=e; A[7+j,3*j:3*j+3]=-e
    return b_,u,N,Np,A,y
def value(b_,u,th,t,V,S):
    g_=np.maximum(np.linalg.norm(V,axis=1),1e-14); LAST[:]=[b_[None],u[None],V[None]]; tt=t.copy(); tt[0,S]=0; return float((basis(th,tt,g_[None])@c)[0])
def full(q,V,S):
    if np.abs(q[:4]).max()>3.05: return None
    ok,th,t=star(q[None,:4],q[4:5],q[None,5:])
    if not ok[0] or np.abs(th).max()>3.05: return None
    b_,u,N,Np,A,y=system(q,S); fr=np.setdiff1d(np.arange(21),[3*j+i for j in S for i in range(3)]); v=np.zeros(21); v[fr]=V.reshape(-1)[fr]; w=np.maximum(np.linalg.norm(V,axis=1),1e-6).repeat(3)[fr]
    for _ in range(3): v[fr]-=w*(np.linalg.lstsq(A[:,fr]*w,A@v-y,rcond=1e-10)[0])
    if np.abs(A@v-y).max()>1e-9*(1+np.abs(v).max()): return None
    V=v.reshape(7,3); r=np.linalg.norm(V,axis=1)
    if ((N*V).sum(1)<-1e-9*r).any() or ((Np*V).sum(1)<-1e-9*r).any(): return None
    return value(b_,u,th,t,V,S),V
heap={}
while time.time()-t0<lim:
    q=next(gen); t=star(q[None,:4],q[4:5],q[None,5:])[2][0]; k=int(rng.integers(0,6)); S=[int(i) for i in np.argsort(np.abs(t))[:k]]
    if k:
        q=proj(q,k,S)
        if q is None: continue
    if np.abs(q[:4]).max()>3.05 or not star(q[None,:4],q[4:5],q[None,5:])[0][0]: continue
    b_,u,N,Np,A,y=system(q,S); G=np.zeros((14,21))
    for j in range(7): G[2*j,3*j:3*j+3]=-N[j]; G[2*j+1,3*j:3*j+3]=-Np[j]
    st=[]
    for _ in range(8):
        R=10**rng.choice([0.1,.3,.7,1.5,3,6]); z=linprog(rng.normal(size=21),A_ub=G,b_ub=np.zeros(14),A_eq=A,b_eq=y,bounds=[(0,0) if (i//3) in S else (-R,R) for i in range(21)],method='highs')
        if z.status!=0: break
        r=full(q,z.x.reshape(7,3),S); 
        if r: st.append(r)
    if not st: continue
    v,V=min(st,key=lambda r:r[0]); sz=.1; cnt[k]=cnt.get(k,0)+1
    for it in range(500):
        p=q.copy(); m=rng.integers(3)
        if m!=1:
            p[:4]+=sz*rng.normal(size=4)*(rng.random(4)<.6); p[5:]+=sz*rng.normal(size=3)*(rng.random()<.7); p[5:]/=np.linalg.norm(p[5:]); p=proj(p,k,S) if k else p
            if p is None: sz*=.8; continue
        W=V+(sz*np.linalg.norm(V,axis=1)[:,None]*rng.normal(size=(7,3))*(rng.random((7,1))<.6) if m else 0); W=W*np.exp(sz*rng.normal()) if m==2 else W; r=full(p,W,S)
        if r and r[0]<v: v,V=r; q=p; sz=min(sz*1.5,1)
        else: sz=max(sz*.93,1e-5)
        if it==150 and v>best.get(k,(9,))[0]+.15: break
    if v<best.get(k,(9,))[0]: ok,th,t=star(q[None,:4],q[4:5],q[None,5:]); best[k]=(v,np.round(th[0]/np.pi,3),S,np.linalg.norm(V,axis=1))
print(fn,'s',s); [print('  still',k,'walks',cnt[k],'least %.4f'%best[k][0],'folds/pi',best[k][1],'still ones',best[k][2],'log10 speeds',np.round(np.log10(np.maximum(best[k][3],1e-14)),2)) for k in sorted(best)]
