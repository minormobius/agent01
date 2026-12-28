"""Takes the best corner saved by valley.py (one or four) and (1) recomputes its four stars from scratch with 40 digits, (2) asks a linear programme whether its motion extends to the whole pleat and ring one, for every third flap and side.
    python four_check.py <file saved by valley.py> <folder of Codex's screw note> [s]"""
import sys; A2=sys.argv[:]; sys.argv=['x','0','1','5','2',A2[2]]; from still_scan import *; import one_still as O, credit_star as CS, four_stars as F
SS=float(A2[3]) if len(A2)>3 else .25; F.S0=SS
import mpmath as mp; mp.mp.dps=40; d_=np.load(A2[1]); i=d_['y'].argmin(); Q=d_['Q'][i:i+1]
if 'Y' in d_: Y=d_['Y'][i:i+1]; X=O.lift(Y)
else: X=d_['X'][i:i+1]; Y=X[:,[0,1]]
T,y1,z,g,B,k=F.total(X,SS,Q,True); print('floating point: total %.6f, S %.6f, balances %s'%(T[0],y1[0],B[0]))
c_=np.zeros(127)
for l in open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../sheets/corner_box.rule')): a=l.split(); c_[int(a[0])]=float(a[1])
M=lambda v:mp.matrix([mp.mpf(float(x)) for x in v]); D=lambda a,b:mp.fsum(a[i]*b[i] for i in range(3)); X3=lambda a,b:mp.matrix([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]); NR=lambda a:mp.sqrt(D(a,a)); h_=mp.sqrt(3)/2
def Kmp(t,th,g):
    c=[mp.mpf(float(x)) for x in c_]; ro=mp.log(g); m=min(mp.mpf(1),g); ta=max(-1,min(1,t/m)); a=abs(ta); sg=mp.sign(ta); ra=min(mp.mpf(1),abs(t)*mp.exp(-ro/2)); q=-sg*(c[0]*ra+c[1]*ra**(mp.mpf(19)/12)+c[2]*ra**mp.mpf(2.5)+c[3]*ra**4+c[4]*a+c[5]*a**3)
    P=1+c[6]*mp.tanh(ro/2)+c[10]*mp.tanh(ro)+c[14]*mp.tanh(3*ro)+(c[27]*a+c[28]*a*a)*mp.tanh(ro/4)+(c[29]*a+c[30]*a*a)*mp.tanh(ro)+(c[31]*a+c[32]*a*a)*mp.tanh(3*ro); q+=sg/mp.pi*((c[36]+c[37]*mp.sech(ro)+c[38]*mp.sech(ro/4))*a+(c[39]+c[40]*mp.sech(ro)+c[41]*mp.sech(ro/4))*a*a); return P+th*q
def incl(u,r,o):   # inward inclination at ray r of the face (r,o), u the unit motion: from the component of o square to r
    p=o-r*D(o,r); ur=u-r*D(u,r); return mp.asin(max(-1,min(1,D(p,ur)/NR(p)/NR(ur))))
SHOW='show' in A2; STEP=8.
def rays(j):   # full star of neighbour j (0 w, 1 e, 2 t) as four_stars builds it
    ok,R,V,U=CS.star(X); idx=(1,2,3)[j]; nb=((2,None,0),(3,None,1),(4,None,2))[j]; r=R[0,idx]; Rr=[-r if a is None else R[0,a]-r for a in nb]; Vv=[U[0] if a is None else V[0,a] for a in nb]; return Rr,Vv,V[0,idx]
def star_mp(j):
    Rr,Vv,W=rays(j); R=[M(x) for x in Rr]; V=[M(x) for x in Vv]; W=M(W); sp=NR(W); q=Q[0,j]
    e0=M([.3,-.5,.81])
    def put(a,Va,fl,l,fwd):
        e=X3(a,e0); e/=NR(e); fl=mp.mpf(float(fl)); g=e*mp.cos(fl)+X3(a,e)*mp.sin(fl); b=a/2+g*h_; N=(X3(a,b) if fwd else X3(b,a))/h_; A=mp.matrix(3,3); rhs=mp.matrix(3,1)
        for i,(v,x) in enumerate(((b,D(b,W)),(b-a,D(b-a,Va)),(N,l*sp))):
            rhs[i]=x
            for c in range(3): A[i,c]=v[c]
        return b,mp.lu_solve(A,rhs)
    for i,fwd in ((0,True),(1,False),(2,True)):
        l=mp.exp(mp.mpf(float(np.clip(q[3+i],-60,8)))) if q[3+i]>-50 else mp.mpf(0); b,Vb=put(R[-1] if fwd else R[0],V[-1] if fwd else V[0],q[i],l,fwd)
        if fwd: R.append(b); V.append(Vb)
        else: R.insert(0,b); V.insert(0,Vb)
    a,b=R[-1],R[0]; m=(a+b)/(2*(1+D(a,b))); n=X3(a,b); x=m+n*(mp.mpf(float(q[6]))*mp.sqrt(1-D(m,m))/NR(n)); A=mp.matrix(3,3); rhs=mp.matrix([D(x,W),D(x-a,V[-1]),D(x-b,V[0])])
    for i,v in enumerate((x,x-a,x-b)):
        for c in range(3): A[i,c]=v[c]
    R.append(x); V.append(mp.lu_solve(A,rhs)); u=W/sp; n=7; worst_=mp.inf; tot=mp.sqrt(5)-7; turn=mp.mpf(0)
    for i in range(n):
        a,b=R[i],R[(i+1)%n]; N=X3(a,b)/h_; worst_=min(worst_,D(N,W)/sp,D(N,V[i])/(sp+NR(V[i])),D(N,V[(i+1)%n])/(sp+NR(V[(i+1)%n]))); worst_=min(worst_,mp.mpf('1e-3') if abs(D(a,b)-mp.mpf(1)/2)<1e-12 else -1); turn+=mp.atan2(D(X3(a,b),u),D(a,b)-D(a,u)*D(b,u))
        th=incl(u,a,b)+incl(u,a,R[i-1]); gg=NR(V[i])/sp; SHOW and print('   ray %d: t %s fold %s speed %s K %s'%(i,mp.nstr(D(a,u),8),mp.nstr(th*180/mp.pi,6),mp.nstr(gg,6),mp.nstr(Kmp(D(a,u),th,max(gg,mp.mpf('1e-60'))),5))); kk=Kmp(D(a,u),th,max(gg,mp.mpf('1e-60'))); tot+=(min(1,gg)**mp.mpf(SS)*kk if gg>1e-9 else 0)
    return tot,worst_,turn/2/mp.pi
for j,nm in ((0,'W'),(1,'E'),(2,'T')):
    if g[0,j]<1e-6: continue
    b,w,tu=star_mp(j); print(nm,'with 40 digits: balance %s, least slack of its conditions %s, turning number %s'%(mp.nstr(b,8),mp.nstr(w,3),mp.nstr(tu,10)))
if SHOW: sys.exit()
# the same corner in the whole strip. Match shapes by the two flaps and the side, then look for the third flap
ok,R,V,U=CS.star(X); X0=template()[0]; sg0=np.sign(X0[[i5,i3,i4]]); s0=np.array([X0[k] for k in se]); G0=lambda P,o:np.array([[(P[a]-P[0])@(P[b]-P[0]) for a in o] for b in o]); goal=R[0]@R[0].T; best=[]
def P9(x,side): Yy=np.zeros((1,DIMN)); Yy[0,:nf]=X0[:nf]; Yy[0,-nr:]=X0[nf:nS]; Yy[0,[i5,i3,i4]]=x*sg0; Yy[0,[DIMN-nr+root.index(k) for k in (6,7,8)]]=s0*side; return shape(Yy)[0]
TW={5:0,3:2}; st=ST[0]; print('star of V_0 in the strip',st)
from scipy.optimize import linprog
fa=np.degrees(Y[0,:2]); cand=[(p,q) for p in (fa[0],180-fa[0],fa[1],180-fa[1]) for q in (fa[0],180-fa[0],fa[1],180-fa[1])]; res=[]
for third in np.arange(4,180,STEP):
  for sides in np.array(np.meshgrid([1,-1],[1,-1],[1,-1])).T.reshape(-1,3):
    for p,q in cand:
        P=P9(np.radians([p,q,third]),sides)
        if not np.isfinite(P[:9]).all(): continue
        j6=st.index(6); o=[st[(j6+k)%len(st)] for k in (-2,-1,0,1,2)]
        for oo in (o,o[::-1]):
            if np.abs(G0(P,oo)-goal).max()>1e-6: continue
            Rp=np.array([P[k]-P[0] for k in oo]); T_=np.linalg.lstsq(R[0],Rp,rcond=None)[0]   # maps my frame to the strip's: x' = x T_
            E,G=setup(P); sgn=1. if G.shape[0] else 1.
            A=[];b=[];S1=[(0,U[0])]+[(oo[k],V[0,k]) for k in range(1,4)]
            A=np.zeros((12,nv)); b=np.zeros(12)
            for n_,(v,x) in enumerate(S1):
                for c in range(3): A[3*n_+c,at(v,d[0,v] if v else 0,c)]=1; b[3*n_+c]=(x@T_)[c]
            one=np.ones; H1=np.vstack([np.hstack([-G,-one((len(G),1))]),np.hstack([A,-one((12,1))]),np.hstack([-A,-one((12,1))])])
            for sg_ in (1,-1):   # least common breach of all conditions and of the four given velocities; edges are kept exactly
                z_=linprog(np.r_[np.zeros(nv),1],A_ub=H1,b_ub=np.r_[np.zeros(len(G)),sg_*b,-sg_*b],A_eq=np.hstack([E,np.zeros((len(E),1))]),b_eq=np.zeros(len(E)),bounds=[(None,None)]*nv+[(0,None)],method='highs'); res.append((round(float(z_.fun),5) if z_.status==0 else 9.,float(third),tuple(int(q) for q in sides),sg_))
res.sort(key=lambda r:r[0]); print('poses matched %d; least breach needed in the whole pleat and ring one (0: it extends; V_0 has speed 1), third flap, sides, sign:'%len(res)); [print('  ',r) for r in res[:4]]
