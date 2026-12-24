# Does Codex's seven-ray term (Paper 9, section 6), with smooth labels, help edge rules at small s? One triangle, all three corners.
#   python3 face_rays.py <s,s,...> <seconds each> <1 with ray terms | 0 without> <seed>
# edge rules + nonnegative multiples of W_chi = (x+y)/2 - 3|x-y| at each corner, x,y = chi of its two rays in [0,1], chi = 0 where |projection|/speed >= .276 (then not all seven can be 1, so sum W <= 0 round a star)
import sys,time,numpy as np; Ss=[float(x) for x in sys.argv[1].split(',')]; lim=float(sys.argv[2]); W_=int(sys.argv[3]); sd=int(sys.argv[4]); sys.argv=['x','.5','1',str(sd),'mid']; import face as F; from face import linprog,draw,vel,PT
AL=[(q,e) for q in (.5,1,1.5,2,3,4,6) for e in (0,.5,1,2)]; TAU=.276
def edge(t,g):
    m=np.minimum(1,g); rho=np.minimum(g,1/g); z=m**F.s; tau=np.clip(t/m,-1,1); at=np.abs(tau); sg=np.sign(tau); return [z*sg*at**q*rho**e for q,e in AL],[]
F.edge=edge; F.ray=lambda *a:[]
cl=lambda x:np.clip(x,0,1)
def chis(t,g):
    """t = projection over own speed, g = neighbour's speed over own"""
    a=np.abs(t); base=[cl((TAU-a)/w) for w in (.02,.1,.27)]; lg=np.log10(g); x=a/np.minimum(1,g)               # x: projection over the slower speed
    H=[np.ones_like(g)]+[cl((c-lg)/w) for c in (0.,-.5,-1,-1.5,-2,-3) for w in (.3,1.)]+[cl((lg-c)/.3) for c in (0.,.5,1.)]
    X=[np.ones_like(x)]+[cl((c-x)/.15) for c in (.3,.5,.7,.9)]
    out=[b*h for b in base for h in H]+[base[1]*h*k for h in H[:13] for k in X[1:]]+[base[1]*np.maximum(k,h) for k in X[1:] for h in (cl(lg+1.6),cl(lg+1.),cl(lg+2.3))]
    return np.stack(out,1)
def feats(y):
    A=F.feats(y)
    if not W_: return A
    V,r=vel(y); s=F.s; tot=0; W=(r**s).sum(1)
    for i in range(3):
        j,k=(i+1)%3,(i+2)%3; ri=r[:,i]; a=(V[:,i,:2]@(PT[j]-PT[i]))/ri; b=(V[:,i,:2]@(PT[k]-PT[i]))/ri; x=chis(a,r[:,j]/ri); z=chis(b,r[:,k]/ri); tot=tot+(ri**s/W)[:,None]*((x+z)/2-3*np.abs(x-z))
    return np.hstack([A,tot])
def lp(A):
    k=A.shape[1]; ne=len(AL); z=linprog(np.r_[np.zeros(k),-1],A_ub=np.hstack([-A,np.ones((len(A),1))]),b_ub=np.zeros(len(A)),bounds=[(1,1)]+[(-6,6)]*ne+[(0,6)]*(k-1-ne)+[(None,None)],method='highs'); return z.x[:-1],z.x[-1]
def down(y,c,steps=40):
    f=lambda y:feats(y)@c; v=f(y); sz=np.full(len(y),.2); E=np.eye(6)*1e-5
    for k in range(steps):
        if k%2==0: g=np.stack([(f(y+e)-f(y-e))/2e-5 for e in E],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-12
        w=y+sz[:,None]*(F.rng.normal(size=(len(y),6)) if k%3==2 else -g); w[:,3:]=np.abs(w[:,3:]); w=np.clip(w,-F.BOX,F.BOX); z=f(w); b=z<v; y[b]=w[b]; v[b]=z[b]; sz=np.clip(np.where(b,sz*1.6,sz*.5),1e-6,3)
    return y,v
for S in Ss:
    F.s=S; t0=time.time(); A=feats(draw(4000)); it=0; best=-9
    while time.time()-t0<lim:
        c,mu=lp(A); it+=1; Q=draw(25000); v=np.concatenate([feats(q)@c for q in np.array_split(Q,3)]); o=np.argsort(v)[:130]; Q1,v1=down(np.vstack([Q[o],draw(40)]),c); lo=min(v.min(),v1.min()); best=max(best,lo)
        if mu<=0 or lo>.95*mu: break
        A=np.vstack([A[A@c<mu+.25],feats(Q1[np.argsort(v1)[:130]]),feats(Q[o[:80]])])
    ne=len(AL)+1; print('s %g rays %d: %d terms, ceiling %.4f, best attacked %.4f, rounds %d, %.0f s; ray terms used %d'%(S,W_,A.shape[1],mu,best,it,time.time()-t0,(c[ne:]>1e-6).sum()),flush=True)
