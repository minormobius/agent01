# Attack the stronger condition of OUTWARD.md. On a two-ring patch take  G = sum of w_f * feature_f  at the centre, where every feature averages to zero around
# the typical corners of an endless sheet. If some w keeps G above zero on every patch, the condition holds at this s. Start from corners of finished sheets, choose the
# best w for the patches so far (a small linear programme), bend a patch to lower G for that w, add it, choose again. A w that survives is evidence, not a bound.
# With `local` the averages are left out, so the rule sees one corner and its seven neighbours.
# Only what OUTWARD.md proves is used: averages with weight >= 0, and edge quantities of degree s that change sign from end to end and are at most (a constant times) the
# slower end's speed to the power s. Patches found are kept in combine/<s>_<seed>.npz under $SEVEN_DATA or tmp/, and later runs at any s start from them too.
#   python3 combine.py <s> <minutes> <seed> [local]      reads sheets/ and any disks under $SEVEN_DATA or tmp/
import os
import sys,glob,json,time,collections,warnings,numpy as np; warnings.filterwarnings('ignore'); from scipy.optimize import linprog; import side, outward; from side import *
HERE=os.path.dirname(os.path.abspath(__file__)); LOCAL=len(sys.argv)>4; s=float(sys.argv[1]); mins=float(sys.argv[2]); seed=int(sys.argv[3]); rng=np.random.default_rng(seed); end=time.time()+60*mins; real=linprog
V2,T2,R2=disk(2); T2=np.array(T2); R=np.array([R2[v] for v in range(V2)]); face={(int(t[j]),int(t[(j+1)%3])):(i,int(t[(j+2)%3])) for i,t in enumerate(T2) for j in range(3)}
spokes=[(w,face[0,w][0],face[w,0][0],face[0,w][1],face[w,0][1]) for w in np.where(R==1)[0].tolist()]; W1=np.array([q[0] for q in spokes]); A1=np.array([q[3] for q in spokes]); B1=np.array([q[4] for q in spokes]); Y2=np.where(R==2)[0]
POW=(1.,19/12,2.5); names=['flow%.2g'%a for a in POW]+['mean1','mean2','low1','low1.6','low3','drop','drop*|fold|','drop*fold','drop*fold2']
def feats(X,U):
    """degree s, centre speed divided out; every one sums to zero under the average of OUTWARD.md. Broadcasts over leading axes"""
    x0=X[...,:1,:]; e=X[...,W1,:]-x0; a=X[...,A1,:]-x0; b=X[...,B1,:]-x0; nl=np.cross(e,a); nr=np.cross(b,e); nl=nl/np.linalg.norm(nl,axis=-1,keepdims=True); nr=nr/np.linalg.norm(nr,axis=-1,keepdims=True); e=e/np.linalg.norm(e,axis=-1,keepdims=True)
    th=np.arctan2((np.cross(nr,nl)*e).sum(-1),(nr*nl).sum(-1)); r=np.linalg.norm(U,axis=-1); r=r/r[...,:1]; t=(e*(U[...,:1,:]/np.linalg.norm(U[...,:1,:],axis=-1,keepdims=True))).sum(-1); g=np.clip(r[...,W1],1e-9,1e9)
    m=np.minimum(1,g); tau=np.clip(np.abs(t)/m,0,1); lg=np.tanh(np.log(g)); z=m**s                     # the slower end's speed sets the size of these, so a neighbour far slower counts little
    low=[(-th*np.sign(t)*tau**q*z).sum(-1) for q in (1.,19/12,3.)]+[(lg*z).sum(-1),(lg*z*np.abs(th)).sum(-1),(-lg*z*th).sum(-1),(lg*z*th**2).sum(-1)]
    out=[(-th*np.sign(t)*np.abs(t)**q*g**((s-q)/2)).sum(-1) for q in POW]; h=lambda z:(np.clip(z,1e-9,1e9)**s-1)/s
    return np.stack(out+[h(r[...,W1]).mean(-1),h(r[...,Y2]).mean(-1)]+low,-1)
def choose(D):
    w=1/(1+np.abs(D).max(1)); n=D.shape[1]; E=D*w[:,None]; z=linprog(np.r_[np.zeros(2*n),-1],A_ub=np.hstack([-E,E,w[:,None]]),b_ub=np.zeros(len(E)),A_eq=[np.r_[np.ones(2*n),0]],b_eq=[1],bounds=[(0,0 if LOCAL and f.startswith('mean') else None) for f in names]+[(0,0 if f.startswith('mean') else None) for f in names]+[(None,None)],method='highs'); return z.x[:n]-z.x[n:2*n],z.x[-1]
class Adv(outward.Patch):
    def J(self,X,W,s=None): f=feats(X,W); return float(np.arcsinh(f@self.w))
    def lp(self,floor,rho,less=None):
        def solve(c,A_ub,b_ub,A_eq,b_eq,bounds,method,options):
            M,X,W,V=self.M,self.X,self.W,self.V; q3=len(M.ci); o=3*V; r=np.linalg.norm(W,axis=1); mg=M.margins(X,W); E=np.eye(2*o)*1e-6; dx=E[:,:o].reshape(-1,V,3); dv=E[:,o:].reshape(-1,V,3)*r[None,:,None]
            q=lambda sg:(lambda f:np.arcsinh(f@self.w))(feats(X+sg*dx,W+sg*dv)); g=(q(1)-q(-1))/2e-6
            A=sp.hstack([A_ub.tocsr()[:,:2*o],sp.csr_matrix((A_ub.shape[0],1))]).tocsr(); b=b_ub.copy(); b[:q3]=mg-np.minimum(1.3*floor,mg.min()+min(.1*floor,.1*rho)); m=len(M.open); t=self.rim(X,W); b[q3:q3+m]=np.where(t<outward.RIM,-min(.05*rho,.01),np.minimum(b[q3:q3+m],t-outward.RIM))
            if less is not None: b[:q3+m]-=less
            bd=bounds.copy(); bd[-1]=[0,0]; return real(np.r_[g,0],A_ub=A,b_ub=b,A_eq=A_eq,b_eq=b_eq,bounds=bd,method=method,options=options)
        return solve
    def attack(self,w,floor,stop):
        self.w=w; rho=.1; j=self.J(self.X,self.W); past=[j]
        try:
            while time.time()<stop and rho>2e-3 and not(len(past)>20 and past[-21]-j<.002):
                y=self.move(floor,rho,j)
                if y is None: rho/=2; continue
                self.X,Wn=y; self.W=Wn/np.linalg.norm(Wn[0]); j=self.J(self.X,self.W); past.append(j); rho=min(.15,rho*1.5)
        finally: side.linprog=real
        return j
def local(X,T,U,c,F):
    """the two-ring patch about corner c, labelled as disk(2)"""
    nb=next(b for (a,b) in F if a==c); m={0:c,1:nb}; todo=[(0,1)]
    for a,b in todo:
        for p,q in ((a,b),(b,a)):
            if (p,q) in face:
                k=face[p,q][1]
                if (m[p],m[q]) not in F: return None
                if k not in m: m[k]=F[m[p],m[q]]; todo+=[(p,k),(k,q)]
    if len(m)<V2: return None
    i=[m[v] for v in range(V2)]; return X[i],U[i]
pool=[]
for fn in sorted(sum((glob.glob(q) for q in (HERE+'/sheets/side_*.json',HERE+'/sheets/outward_*.json',ROOT+'/*/outward_*.json',ROOT+'/*/side_[345].json')),[])):
    m=json.load(open(fn)); X=np.array(m['P']); T=np.array(m['T'])
    if X.shape[1]!=3 or len(T)>3000: continue
    U=unit(np.array(m['U'])); lg=np.array(m['logU']); F={(int(t[j]),int(t[(j+1)%3])):int(t[(j+2)%3]) for t in T for j in range(3)}; full=np.bincount(T.ravel(),minlength=len(X))==7
    for c in rng.permutation(np.where(full)[0])[:25].tolist()+[0]:
        z=local(X,T,U*np.exp(np.clip(lg-lg[c],-60,60))[:,None],c,F)
        if z: pool.append(z)
for f in sorted(glob.glob(ROOT+'/combine/*.npz')): k=np.load(f); pool+=[(x,u) for x,u in zip(k['X'][-250:],k['U'][-250:])]
rng.shuffle(pool); D=np.array([feats(*z) for z in pool]); print('s',s,len(pool),'patches to start; features',names,flush=True); found=0; rounds=0; good=0
while time.time()<end:
    w,m=choose(D); rounds+=1
    if m<1e-6: print('NO combination survives after',found,'attacks; margin',m,flush=True); break
    G=D@w; order=np.argsort(G)[:60]; i=int(rng.choice(order)) if rng.random()<.6 else int(rng.integers(len(pool))); A=Adv(*pool[i],s); 
    if A.M.margins(A.X,A.W).min()<=0: good+=1; continue
    j=A.attack(w,.001,min(end,time.time()+25)); D=np.vstack([D,feats(A.X,A.W)]); pool.append((A.X,A.W)); found+=1
    if found%4==1: print('attack %d: margin before %.3f, patch pushed from %.3f to %.3f | weights %s'%(found,m,G[i],j,w.round(2).tolist()),flush=True)
w,m=choose(D); print('END s %g: %d attacks, margin now %.4f weights %s'%(s,found,m,dict(zip(names,w.round(3).tolist()))),flush=True)
os.makedirs(ROOT+'/combine',exist_ok=True); np.savez(ROOT+'/combine/%g_%d.npz'%(s,seed),X=np.array([p[0] for p in pool[-found:]]),U=np.array([p[1] for p in pool[-found:]])) if found else None
