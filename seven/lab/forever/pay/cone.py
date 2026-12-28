"""The local claim of lone.md with motions chosen by a linear programme. For a given shape of the pleat all one-sided motions of the pleat and ring one form a cone. Its extreme rays have tips and corners at a full stop,
which random speeds never find. State: three flap angles and the sides of the E's; two extreme motions (each the least of a random nonnegative mix of normal speeds) and their mix; and for each of the three
outer neighbours of V_0 its own free ring-two corners (flaps, lifts, side), chosen separately, so ring two does not object and the value is a lower one. A search, not a proof.
    python cone.py <seed> <secs> <N turns, even> <folder of Codex's screw note> [debt | joint | credit | creditjoint] [start from Codex's example: 1 | 0]
    credit: Codex's revised score (screw/credit.md) in place of the old balance of V_0, with exact weights ratio^(1/4). The pleat's own speeds drop out of it."""
import sys; from credit_star import fold; A2=sys.argv[:]; sys.argv=['x','0','1','5',A2[3],A2[4]]; from still_scan import *; from pc import K as KK
r=np.random.default_rng(int(A2[1])); secs=float(A2[2]); what=A2[5] if len(A2)>5 else 'joint'; cod=int(A2[6]) if len(A2)>6 else 1; X0=template()[0]; sg0=np.sign(X0[[i5,i3,i4]]); s0=np.array([X0[k] for k in se]); FL0=np.abs(X0[[i5,i3,i4]])
TIP={5:([6,0,2,8],2),3:([7,1,0,6],2),6:([3,0,5],1)}   # known neighbours in turning order, and how many corners of the pleat it touches
for v,(k,_) in TIP.items(): c=ST[v]*2; assert any(c[i:i+len(k)]==k for i in range(7)),(v,ST[v])
PL=[(1,d[0,1]),(2,d[0,2]),(1,ZIG[0][0][1]),(2,ZIG[0][1][1])]; nrm1=np.linalg.norm
def pose9(x,side):
    Y=np.zeros((1,DIMN)); Y[0,:nf]=X0[:nf]; Y[0,-nr:]=X0[nf:nS]; Y[0,[i5,i3,i4]]=x*sg0; Y[0,[DIMN-nr+root.index(k) for k in (6,7,8)]]=s0*side; P=shape(Y)[0]
    if not np.isfinite(P[:9]).all() or max(abs(nrm1(P[v]-P[k])-1) for v in (6,7,8) for k in nb[v])>1e-6: return None
    return P
def ray(E,G,f,w):
    A=np.zeros(nv); A[[at(0,0,c) for c in range(3)]]=f; z=linprog(G.T@w,A_ub=-G,b_ub=np.zeros(len(G)),A_eq=np.vstack([E,A]),b_eq=np.r_[np.zeros(len(E)),1.],bounds=[(None,None)]*nv,method='highs'); return z.x if z.status==0 else None
_a=np.linspace(-1,1,41)
def stopped(th):   # least possible term of a neighbour at a full stop: its direction, so t/g, is free, and any weight in [0,1] is allowed
    th=np.asarray(th,float); return np.minimum(0,KK(_a*1e-30,th[...,None],np.full(41,1e-30))[0].min(-1))
rotv=lambda k,x,a:x*np.cos(a)[:,None]+np.cross(k,x)*np.sin(a)[:,None]
def bal(v,P,z,q):   # q: n x 7: flap and lift of up to three ring-two corners, then the side of the closing one. Returns the balance of tip v
    kn=TIP[v][0]; n=len(q); s0_=d[0,v]; get=lambda x:z[[at(x,s0_+(d[v,x] if x!=v else 0),c) for c in range(3)]]; Uv=get(v); sp=nrm1(Uv); R=[np.repeat((P[x]-P[v])[None],n,0) for x in kn]; V=[np.repeat(get(x)[None],n,0) for x in kn]; W=np.repeat(Uv[None],n,0); ok=np.ones(n,bool); L=np.exp(np.clip(q[:,3:6],-40,8))*max(sp,1e-9)*(q[:,3:6]>-30)
    def put(a,Va,fl,l,fwd):   # new ray beside ray a; fwd: it follows a in the turning order
        m=np.cross(a,rotv(a,np.cross(a,[.123,.456,.789]),0*fl)); e=np.cross(a,np.array([.3,-.5,.81])); e/=nrm(e)[:,None]; g=np.cos(fl)[:,None]*e+np.sin(fl)[:,None]*np.cross(a,e); b=.5*a+H*g; Nn=(np.cross(a,b) if fwd else np.cross(b,a))/H; return b,solve3(np.stack([b,b-a,Nn],1),np.stack([dot(b,W),dot(b-a,Va),l],1))
    for i,fwd in ((0,True),(1,False),(2,True))[:7-len(kn)-1]:
        a,Va=(R[-1],V[-1]) if fwd else (R[0],V[0]); b,Vb=put(a,Va,q[:,i],L[:,i],fwd)
        if fwd: R.append(b); V.append(Vb)
        else: R.insert(0,b); V.insert(0,Vb)
    a,b=R[-1],R[0]; c=dot(a,b); k=.5/(1+c+1e-12); m=k[:,None]*(a+b); h2=1-dot(m,m); ok&=(h2>1e-9)&(c<1-1e-6); nn=np.cross(a,b); x=m+(q[:,6]*np.sqrt(np.maximum(h2,0))/nrm(nn))[:,None]*nn; R.append(x); V.append(solve3(np.stack([x,x-a,x-b],1),np.stack([dot(x,W),dot(x-a,V[-1]),dot(x-b,V[0])],1)))
    R=np.stack(R,1); V=np.stack(V,1); Rn=np.roll(R,-1,1); Nn=np.cross(R,Rn)/H; tol=1e-8*(1+np.linalg.norm(V,axis=2)); ok&=(dot(Nn,W[:,None])>=-1e-8*(1+sp)).all(1)&(dot(Nn,V)>=-tol).all(1)&(dot(Nn,np.roll(V,-1,1))>=-np.roll(tol,-1,1)).all(1)
    if sp<1e-9: D=None; return np.where(ok,0.,1e3)   # at a full stop the weight is 0
    D=W/sp; t=dot(R,D[:,None]); tn=np.roll(t,-1,1); h=dot(Nn,D[:,None])*H; ok&=np.abs(np.arctan2(np.maximum(h,0),.5-t*tn).sum(1)-2*np.pi)<1e-3; th=fold(np.roll(R,1,1),R,np.roll(R,-1,1),D[:,None]); g=np.linalg.norm(V,axis=2)/sp; y=5**.5-7+np.where(g<1e-7,stopped(th),worst(t,th,np.maximum(g,1e-200))).sum(1); return np.where(ok&np.isfinite(y),y,1e3)
RHO=(3-5**.5)/2
def own0(P,z):
    U=z[:3]; sp=nrm1(U); D=U/sp; rr=ST[0]; R=P[rr]-P[0]; t=R@D; h=np.cross(R,np.roll(R,-1,0))@D
    if h.min()<-1e-7 or abs(np.arctan2(np.maximum(h,0),.5-t*np.roll(t,-1)).sum()-2*np.pi)>1e-3: return None
    th=Tq(t[None],np.roll(t,-1)[None])[0]+Tq(t[None],np.roll(t,1)[None])[0]; y=5**.5-7; g={}
    if what[:6]=='credit':
        y=0.; g={v:max(nrm1(z[[at(v,d[0,v],c) for c in range(3)]])/sp,1e-200) for v in TIP}; q={v:min(1,g[v])**S for v in TIP}
        for v in TIP: j=rr.index(v); k=float(KK(t[j:j+1],th[j:j+1],np.array([g[v]]))[0][0]); y+=q[v]*(k-2*RHO) if v==6 else q[v]*(k+RHO*(1-min(1,g[6]/g[v])**S))
        return y,g
    for v,k in PL: y+=min(1,nrm1(z[[at(v,k,c) for c in range(3)]])/sp)**S
    for v in TIP: g[v]=nrm1(z[[at(v,d[0,v],c) for c in range(3)]])/sp; j=rr.index(v); w=worst(t[j:j+1],th[j:j+1],np.array([max(g[v],1e-200)]))[0]; y+=w if g[v]>1e-7 else stopped(th[j])
    return y,g
def newq(n): return np.column_stack([r.uniform(-np.pi,np.pi,(n,3)),r.uniform(-9,4,(n,3)),r.choice([-1.,1],n)])
class St: pass
def evalu(s,extra=40):
    P=pose9(s.x,s.side)
    if P is None: return 1e3
    E,G=setup(P); z1=ray(E,G,s.f,s.w1)
    if z1 is None: return 1e3
    z=z1
    if s.l>0: z2=ray(E,G,s.f,s.w2); z=z1 if z2 is None else (1-s.l)*z1+s.l*z2
    if nrm1(z[:3])<1e-7: return 1e3
    o=own0(P,z)
    if o is None: return 1e3
    s.P,s.z,s.own,s.g=P,z,*o; y=o[0]; s.b={}
    if what in ('debt','credit'): return y
    for v,(k,h) in TIP.items():
        g=o[1][v]
        if g<1e-7: s.b[v]=np.nan; continue
        q=np.vstack([s.q[v][None],np.repeat(s.q[v][None],extra,0)+np.r_[np.full(3,.6),np.full(3,2.5),0]*r.normal(size=(extra,7))*10**r.uniform(-2.5,0,(extra,1))*(r.random((extra,7))<.6),newq(extra)]); w=bal(v,P,z,q); i=w.argmin()
        if w[i]>=1e3: return 1e3
        s.q[v]=q[i]; s.b[v]=w[i]; y+=(min(1,g)**S if w[i]>0 else g**S)*w[i]/h
    return y
import copy
def fresh():
    s=St(); s.x=FL0+r.normal(size=3)*.02 if cod else np.radians(r.uniform(5,178,3)); s.side=np.ones(3) if cod else np.ones(3)*r.choice([1,-1]); s.f=np.array([0,0,1.]) if r.random()<.5 else r.normal(size=3); s.w1=rw(); s.w2=rw(); s.l=0.; s.q={v:newq(1)[0] for v in TIP}; s.q=dict(s.q); return s
nG=None
def rw(): w=np.zeros(nG); k=r.integers(1,9); w[r.choice(near if r.random()<.8 else np.arange(nG),k)]=r.exponential(size=k); return w+1e-6
P=pose9(FL0,np.ones(3)); E,G=setup(P); nG=len(G); hot=[at(v,s,c) for v,s in [(0,0),(5,d[0,5]),(3,d[0,3]),(6,d[0,6])]+PL for c in range(3)]; near=np.flatnonzero(np.abs(G[:,hot]).sum(1)>1e-9)
if __name__=='__main__':
    t0=time.time(); pop=[]; tried=0
    while len(pop)<24 and time.time()-t0<secs*.35:
        s=fresh(); tried+=1; s.y=evalu(s,150)
        if s.y<1e3: pop.append(s)
    print('starts %d of %d tries, least %.3f'%(len(pop),tried,min(s.y for s in pop)) if pop else 'no start',flush=True); gen=0
    while time.time()-t0<secs:
        fr=(time.time()-t0)/secs; i=r.integers(len(pop)); s=copy.copy(pop[i]); s.q=dict(s.q); u=r.random(6); sc=10**r.uniform(-3.5,-.6)*(1.2-fr)
        if u[0]<.5: s.x=s.x+r.normal(size=3)*sc*(r.random(3)<.6)
        if u[1]<.4: s.f=s.f+r.normal(size=3)*sc*3
        if u[2]<.3: s.w1=np.where(r.random(nG)<.1,rw(),s.w1) if r.random()<.6 else rw()
        if u[3]<.3: s.w2=rw() if r.random()<.5 else np.where(r.random(nG)<.1,rw(),s.w2)
        if u[4]<.3: s.l=0. if r.random()<.4 else float(np.clip(s.l+r.normal()*.2,0,1)) if r.random()<.6 else r.random()
        if u[5]<.03: s.side=-s.side
        s.y=evalu(s); gen+=1; T_=.06*max(0,1-1.5*fr)
        if s.y<pop[i].y+T_*r.exponential(): pop[i]=s
        if gen%150==0 and T_<.03: pop.sort(key=lambda s:s.y); pop[-5:]=[copy.copy(p) for p in pop[:5]]
    s=min(pop,key=lambda s:s.y); sp=nrm1(s.z[:3]); print('%s N %d, %d steps: least %.4f | own %.4f | speeds W5 %.4f W3 %.4f E6 %.4f | their balances'%(what,N,gen,s.y,s.own,s.g[5],s.g[3],s.g[6]),{k:round(float(v),3) for k,v in s.b.items()},'| flaps',np.degrees(s.x).round(1),'side',s.side[0],'mix %.2f'%s.l,'pleat',[round(float(nrm1(s.z[[at(v,k,c) for c in range(3)]])/sp),3) for v,k in PL])
