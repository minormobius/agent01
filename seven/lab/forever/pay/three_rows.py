"""Can the lone pleat be settled by three separate inequalities, one for each kind of corner: V on the pleat, W shared tip, E unshared tip?
Row of corner i, per unit of its weight:  sum_j z_ij (K_ij - 1 + p_ij)  +  transfers on the edges VW, VE, WE and in the triangles VWE.
K: the rule of corner_box. p: Codex's flow (screw/credit.md): V to W 1, V to E 1-2rho, W to E 1-rho, outwards 1 but 1-rho^2 to E's two private children, 0 on the pleat. z = min(1, ratio^D). Every transfer is a function of the edge's own data
that changes sign when the edge is read from its other end, so all of them cancel in the average. If all three rows are positive for every legal corner, no lone pleat exists for this D (given Codex's drafts and the box proof elsewhere).
A linear programme picks the transfers, an attack looks for corners that break them, and so on. A search, not a proof.
    With ANY=1 the weights are not a power: each z may be anything in [min(1,ratio)^D, 1], chosen against us. That covers every power up to D, every cap and the on/off law. Then only transfers that carry the smaller weight are used.
    With LIN=1 only terms linear in the fold (what a box prover with a table for each ray can take).
    With MENU=LO a larger menu, linear in the fold; S and C add its square and its cube, E payments that are not odd (allowed because the two ends play different parts), Q more squares.
    With PROVER=1 the transfers use only the terms of the rule itself (the columns corner_box.cpp knows), so that W's and E's rows are ordinary corners with another rule on some rays.
    python three_rows.py <D[,D2,...]> <seed> <secs> <out.json> [start.json] [largest coefficient]"""
import sys,time,json,os,numpy as np; import credit_star as C; from credit_star import dot,nrm,H,K,solve3,fold; from scipy.optimize import linprog
RHO=C.RHO; PI=np.pi
def rot(k,x,a): return x*np.cos(a)[:,None]+np.cross(k,x)*np.sin(a)[:,None]
# ---- transfers on one edge, all odd under exchange of its ends: t -> -t/g, g -> 1/g, same fold
def feats(t,th,g,D):
    g=np.maximum(g,1e-200); ro=np.log(g); m=np.minimum(1,g); a=np.clip(np.abs(t)/m,0,1); sg=np.sign(t); ra=np.minimum(1,np.abs(t)*np.exp(-ro/2)); x=th/PI; T=np.tanh; s1=1/np.cosh(np.clip(ro,-300,300)); s2=1/np.cosh(np.clip(ro/4,-300,300)); b=np.exp(np.clip(D*ro,-300,300)); z=np.minimum(1,b); q=np.abs(1-b); sr=np.sign(ro)
    if MENU:   # E: columns 108 to 170, functions with the same value from both ends of the edge. V, W and E play different parts, so one end may simply pay the other: SG below gives the first end + and the second -. L, O: linear in the fold; L keeps its value when t and the fold both change sign, O changes sign. O counts because a pleat has a side: the fold of V towards E is always positive, so V's corners have no mirror image
        hs=(a,a*a,a**3,ra,ra**(19/12),ra**2.5,ra**4); q=[]; add=lambda n,v: q.append(v if n in MENU else 0*sg)
        for h in hs:
            for e in (1,s1,s2): add('L',sg*h*x*e); add('O',sg*h*e)
        for k in (.25,.5,1,3):
            for h in (1,a,a*a,ra): add('L',T(k*ro)*h); add('O',T(k*ro)*h*x)
        for k in (.25,1,3):
            for h in (1,a,ra): add('S',T(k*ro)*x*x*h); add('S',sg*(ra if k<1 else a if k==1 else a**3)*x*x*(1 if k==1 else s1 if k<1 else s2)) if h is a else None
        for h in (a,ra):
            for e in (1,s1): add('C',sg*h*x**3*e)
        q+=[0*sg]*(108-len(q)); one=1+0*a
        for y in (one,x):
            for h in (one,a,a*a,ra):
                for e in (1,s1,s2): add('E',h*y*e)
            for k in (.25,1,3):
                for h in (a,a*a,ra): add('E',sg*T(k*ro)*h*y)
        for h in (one,a,a*a,ra):
            for e in (1,s1,s2): add('Q',h*x*x*e)
        for k in (.25,1,3):
            for h in (a,a*a,ra): add('Q',sg*T(k*ro)*h*x*x)
        for h in (a,ra):
            for e in (1,s1,s2): add('Q',sg*h*x*x*e)
        return np.stack(q if ANY else [z*v for v in q],-1)
    o=[sg*h*e for h in (a,a**3,ra) for e in (1,s1,s2,x,x*s1,x*s2,x*x)]+[T(k*ro)*e for k in (.25,1,3) for e in (1,x,x*x,a,a*a)]
    if PROVER:   # columns 0-5, 6 10 14, 27-32, 37-41 of corner_box.rule (36 is 4 again)
        th=np.asarray(th); o=[-sg*th*h for h in (ra,ra**(19/12),ra**2.5,ra**4,a,a**3)]+[T(.5*ro),T(ro),T(3*ro)]+[T(k*ro)*h for k in (.25,1,3) for h in (a,a*a)]+[sg*th/PI*h for h in (a*s1,a*s2,a*a,a*a*s1,a*a*s2)]; o=o+[0*sg]*(NF-len(o)); return np.stack(o if ANY else [z*v for v in o],-1)
    if LIN: o=[v if (i<21 and i%7!=6) or (i>=21 and (i-21)%5!=2) else 0*sg for i,v in enumerate(o)]   # linear in the fold
    if ANY: return np.stack(o+[0*sg]*6,-1)
    return np.stack([z*v for v in o]+[q*v for v in (sr,sr*x,sr*x*x,sr*a,sg*a,sg*a*x)],-1)
LIN=bool(os.environ.get('LIN')); PROVER=bool(os.environ.get('PROVER')); ANY=bool(os.environ.get('ANY')); MENU=os.environ.get('MENU'); NF=177 if MENU else 42; ED={'VW':0,'VE':1,'WE':2}; SG={(k,e):np.r_[np.ones(108),np.full(63,s),np.ones(6)] for k,e,s in (('V',0,1),('W',0,-1),('V',1,1),('E',1,-1),('W',2,1),('E',2,-1))} if MENU else None; NC=3*NF+2   # last two: from W to V rho-like part of (b_W-b_E)+, from E to V of (b_E-b_W)+
C0=np.zeros(NC)
if not ANY: C0[-2]=RHO; C0[-1]=2-RHO
# ---- samplers. V: ten numbers of credit_star. W and E: seven rays; 0 back, 1 2 3 the known ones, 4 5 6. W: 1 E, 2 V, 3 next V, 4 the other E. E: 1 W, 2 V, 3 the other W, 4 and 0 shared children, 5 6 private
PW=np.array([1,1-RHO,-1,-1,1-RHO,1,1.]); PE=np.array([1,RHO-1,-(1-2*RHO),RHO-1,1,1-RHO**2,1-RHO**2])
def seven(X,J=7,full=False):
    i=X[:,14]>=SHUT
    if not i.any(): return seven_(X,J,full)
    o=shut(X[i],full); a=[np.zeros((len(X),*v.shape[1:]),v.dtype) for v in o]
    if not i.all():
        for x,v in zip(a,seven_(X[~i],J,full)): x[~i]=v
    for x,v in zip(a,o): x[i]=v
    return tuple(a)
def seven_(X,J=7,full=False):   # J 5: the pleat corner a W E W' b. Column 14 turns the corner, so that any ray can be the one whose motion is chosen freely (1, 2, 3 below are the first three built). X: flap of ray 3 about ray 2, height and turn of the motion, spin and lift of ray 2, lifts of 1 and 3, flaps f4 f0 f5, log lifts, side of ray 6
    n=len(X); o=np.ones(n); z=0*o; r2=np.stack([z,z,o],1); r1=np.stack([H*o,z,.5*o],1); r3=np.stack([H*np.cos(X[:,0]),H*np.sin(X[:,0]),.5*o],1); st=np.sqrt(np.maximum(0,1-X[:,1]**2)); W=np.stack([st*np.cos(X[:,2]),st*np.sin(X[:,2]),X[:,1]],1); L=np.exp(np.clip(X[:,[4,5,6,10,11,12]],-60,9))*(X[:,[4,5,6,10,11,12]]>-50)
    # turning order 1,2,3: normals r1 x r2 and r2 x r3
    N12=np.cross(r1,r2)/H; N23=np.cross(r2,r3)/H; v2=np.stack([X[:,3],-L[:,0],W[:,2]],1)   # N12 = (0,-1,0): lift L0
    v1=solve3(np.stack([r1,r1-r2,N12],1),np.stack([dot(r1,W),dot(r1-r2,v2),L[:,1]],1)); v3=solve3(np.stack([r3,r3-r2,N23],1),np.stack([dot(r3,W),dot(r3-r2,v2),L[:,2]],1)); R=[r1,r2,r3]; V=[v1,v2,v3]; e0=np.array([.3,-.5,.81])
    for i,fwd in ((0,True),(1,False),(2,True))[:J-4]:
        a,Va=(R[-1],V[-1]) if fwd else (R[0],V[0]); e=np.cross(a,e0); e/=nrm(e)[:,None]; b=.5*a+H*rot(a,e,X[:,7+i]); N=(np.cross(a,b) if fwd else np.cross(b,a))/H; Vb=solve3(np.stack([b,b-a,N],1),np.stack([dot(b,W),dot(b-a,Va),L[:,3+i]],1))
        if fwd: R.append(b); V.append(Vb)
        else: R.insert(0,b); V.insert(0,Vb)
    a,b=R[-1],R[0]; c=dot(a,b); m=(a+b)*(.5/(1+c+1e-12))[:,None]; h2=1-dot(m,m); ok=(h2>1e-9)&(c<1-1e-6); nn=np.cross(a,b); x=m+(np.where(X[:,13]<0,-1,1)*np.sqrt(np.maximum(h2,0))/nrm(nn))[:,None]*nn; R.append(x); V.append(solve3(np.stack([x,x-a,x-b],1),np.stack([dot(x,W),dot(x-a,V[-1]),dot(x-b,V[0])],1)))
    R=np.stack(R,1); V=np.stack(V,1); N=np.cross(R,np.roll(R,-1,1))/H; g=np.linalg.norm(V,axis=2); tol=1e-9*(1+g); h=dot(N,W[:,None]); ok&=(h>=-1e-9).all(1)&(dot(N,V)>=-tol).all(1)&(dot(N,np.roll(V,-1,1))>=-np.roll(tol,-1,1)).all(1)
    q=(np.arange(J)+np.round(X[:,14]).astype(int)[:,None])%J; q=q[:,:,None]; R,V=[np.take_along_axis(v,np.broadcast_to(q,(n,J,3)),1) for v in (R,V)]; g,h=[np.take_along_axis(v,q[:,:,0],1) for v in (g,h)]
    if full: return R,V,W
    t=dot(R,W[:,None]); ok&=np.abs(np.arctan2(np.maximum(h*H,0),.5-t*np.roll(t,-1,1)).sum(1)-2*PI)<1e-3; t=np.where(g<1e-4,dot(R,V),t); return ok&np.isfinite(g).all(1),t,fold(np.roll(R,1,1),R,np.roll(R,-1,1),W[:,None]),g
SHUT=100   # column 14 >= 100: a corner of seven whose ray number (column 14 - 100) is folded exactly shut. Its two neighbours a, b lie on each other, and because one goes to either side the motion must lie in the shut plane. The shut ray must move to the same side of itself (in that plane) as the corner does: otherwise no corner with an almost shut fold is near.
# seven() cannot come near these corners: with ordinary lifts a nearly shut fold is torn open. The box prover found them (rows-1, 29 December 2026).
def shut(X,full=False):   # X: 0 flap of the third ray, 1 turn of the fifth, 2 turn of the shut plane, 7 the motion's angle in it (0: along b), 3 free slide of a and b, lifts 4 of b, 5 of a, 6 10 11 of the second, third, fifth ray, 13 side of the fourth
    n=len(X); o=np.ones(n); zz=0*o; z=np.stack([zz,zz,o],1); L=np.exp(np.clip(X[:,[4,5,6,10,11]],-60,16))*(X[:,[4,5,6,10,11]]>-50); az=lambda v:np.stack([np.cos(v),np.sin(v),zz],1); u=az(X[:,2]); nn=np.cross(z,u); co,si=np.cos(X[:,7]),np.sin(X[:,7]); W=co[:,None]*z+si[:,None]*u; m=.5*z+H*u
    f=lambda w:(co[:,None]*z+X[:,3,None]*u+w[:,None]*nn); vb,va=f(-L[:,0]),f(L[:,1]); tm=dot(m,W); al=tm+co-dot(m,vb); vm=al[:,None]*z+((tm-.5*al)/H)[:,None]*u
    def nxt(r,a,Va,l,fwd): N=(np.cross(a,r) if fwd else np.cross(r,a))/H; return solve3(np.stack([r,r-a,N],1),np.stack([dot(r,W),dot(r-a,Va),l],1))
    r2=.5*z+H*az(zz); v2=nxt(r2,z,vb,L[:,2],True); e=np.cross(r2,np.array([.3,-.5,.81])); e/=nrm(e)[:,None]; r3=.5*r2+H*rot(r2,e,X[:,0]); v3=nxt(r3,r2,v2,L[:,3],True); r5=.5*z+H*az(X[:,1]); v5=nxt(r5,z,va,L[:,4],False)
    c=dot(r3,r5); q=(r3+r5)*(.5/(1+c+1e-12))[:,None]; h2=1-dot(q,q); d=np.cross(nn,m); ok=(h2>1e-9)&(c<1-1e-6)&(dot(W,d)*dot(vm,d)>=0)&(np.abs(dot(W,d))>1e-9); k=np.cross(r3,r5); r4=q+(np.where(X[:,13]<0,-1,1)*np.sqrt(np.maximum(h2,0))/nrm(k))[:,None]*k; v4=solve3(np.stack([r4,r4-r3,r4-r5],1),np.stack([dot(r4,W),dot(r4-r3,v3),dot(r4-r5,v5)],1))
    R=np.stack([m,z,r2,r3,r4,r5,z],1); V=np.stack([vm,vb,v2,v3,v4,v5,va],1); N=np.cross(R,np.roll(R,-1,1))/H; g=np.linalg.norm(V,axis=2); tol=1e-13*(1+g); h=dot(N,W[:,None]); ok&=(h[:,1:6]>1e-9).all(1)&(dot(N,V)[:,1:6]>=-tol[:,1:6]).all(1)&(dot(N,np.roll(V,-1,1))[:,1:6]>=-tol[:,2:7]).all(1)   # strict: with loose signs near the vertical, corners that wind wrongly slip through (the ordinary rule showed it)
    th=fold(np.roll(R,1,1),R,np.roll(R,-1,1),W[:,None]); th[:,0]=PI*np.where(dot(W,d)>0,-1,1); t=dot(R,W[:,None]); ok&=(np.abs(t)<1-1e-9).all(1)&(np.abs(th[:,1:])<PI-1e-6).all(1); ok&=np.abs(np.arctan2(np.maximum(h*H,0),.5-t*np.roll(t,-1,1)).sum(1)-2*PI)<1e-4
    t=np.where(g<1e-4,dot(R,V),t); i=(np.arange(7)-np.round(X[:,14]-SHUT).astype(int)[:,None])%7; j=np.broadcast_to(i[:,:,None],(n,7,3)); R,V=[np.take_along_axis(v,j,1) for v in (R,V)]; t,th,g=[np.take_along_axis(v,i,1) for v in (t,th,g)]
    return (R,V,W) if full else (ok&np.isfinite(g).all(1),t,th,g)
def turn(X,J,sh):   # the same corners, written with other starting rays: sh is the new column 14. seven() read backwards
    if (X[:,14]>=SHUT).any(): Y=X.copy(); i=X[:,14]<SHUT; Y[i]=turn(X[i],J,sh[i]) if i.any() else Y[i]; return Y
    R,V,W=seven(X,J,True); n=len(X); q=((np.arange(J)-sh[:,None])%J)[:,:,None]; R,V=[np.take_along_axis(v,np.broadcast_to(q,(n,J,3)),1) for v in (R,V)]; Y=X.copy(); Y[:,14]=sh; k=1 if J==5 else 2; z=R[:,k]; x=(R[:,k-1]-.5*z)/H; y=np.cross(z,x); f=lambda v:np.stack([dot(v,x[:,None]),dot(v,y[:,None]),dot(v,z[:,None])],-1); R,V=f(R),f(V); W=np.stack([dot(W,x),dot(W,y),dot(W,z)],1); e0=np.array([.3,-.5,.81]); lg=lambda v:np.where(v>1e-26,np.log(np.maximum(v,1e-26)),-60.)
    Y[:,0]=np.arctan2(R[:,k+1,1],R[:,k+1,0]); Y[:,1]=W[:,2]; Y[:,2]=np.arctan2(W[:,1],W[:,0]); Y[:,3]=V[:,k,0]; Y[:,4]=lg(-V[:,k,1]); Y[:,5]=lg(-V[:,k-1,1]); Y[:,6]=lg(dot(np.cross(R[:,k],R[:,k+1])/H,V[:,k+1]))
    for i,a,b in ((0,k+1,k+2),(1,1,0),(2,4,5))[:J-4]:
        A,B=R[:,a],R[:,b]; e=np.cross(A,e0); e/=nrm(e)[:,None]; u=B-.5*A; Y[:,7+i]=np.arctan2(dot(u,np.cross(A,e)),dot(u,e)); Y[:,10+i]=lg((1 if b>a else -1)*dot(np.cross(A,B)/H,V[:,b]))
    Y[:,13]=np.where(dot(R[:,J-1],np.cross(R[:,J-2],R[:,0]))<0,-1,1); return Y
def vstar(X):   # the folds at a and b lie between 0 and 90 degrees, and no face points away from the strip three steps on (credit_star.py's strip condition, written with folds)
    ok,t,th,g=seven(X,5); th=np.where(ok[:,None],th,0); c,s=np.cos(th),np.sin(th); e=-1e-9; return ok&(s[:,0]>=e)&(s[:,4]>=e)&(c[:,0]>=e)&(c[:,4]>=e)&(c[:,0]*c[:,1]-.5*s[:,0]*s[:,1]>=e)&(c[:,4]*c[:,3]-.5*s[:,4]*s[:,3]>=e),t[:,1:4],th[:,1:4],g[:,1:4]
def row(kind,X,D,c=None):   # returns ok, constant part, matrix of the coefficients
    if ANY:
        ok,t,th,g=(vstar if kind=='V' else seven)(X); t=np.where(ok[:,None],t,0); th=np.where(ok[:,None],th,0); g=np.where(ok[:,None],g,1); g=np.maximum(g,1e-200); k=K(t,th,g)[0]-1+(np.array([1,1-2*RHO,1]) if kind=='V' else PW if kind=='W' else PE)
        A3=np.zeros((*t.shape,NC)); lab={'V':((0,0),(1,1),(2,0)),'W':((1,2),(4,2),(2,0),(3,0)),'E':((1,2),(3,2),(2,1))}[kind]
        for j,e in lab: A3[:,j,e*NF:(e+1)*NF]=feats(t[:,j],th[:,j],g[:,j],D)*(SG[kind,e] if MENU else 1)
        G=k+A3@(C0 if c is None else c); w=np.where(G>0,np.minimum(1,g)**D,1.); return ok,(w*k).sum(1),(w[...,None]*A3).sum(1)
    n=len(X); A=np.zeros((n,NC)); ok,t,th,g=(vstar if kind=='V' else seven)(X); t=np.where(ok[:,None],t,0); th=np.where(ok[:,None],th,0); g=np.where(ok[:,None],g,1); b=np.where(g<1e-9,0,g)**D; z=np.minimum(1,b); k=K(t,th,np.maximum(g,1e-200))[0]; pos=lambda x:np.maximum(x,0); F=lambda j:feats(t[:,j],th[:,j],np.where(g[:,j]<1e-9,1e-200,g[:,j]),D)
    def add(j,e): A[:,ED[e]*NF:(ED[e]+1)*NF]+=F(j)
    if kind=='V':
        c=(z*(k-1+np.array([1,1-2*RHO,1]))).sum(1); add(0,'VW'); add(2,'VW'); add(1,'VE'); A[:,-2]=pos(b[:,0]-b[:,1])+pos(b[:,2]-b[:,1]); A[:,-1]=pos(b[:,1]-b[:,0])+pos(b[:,1]-b[:,2])
    elif kind=='W': c=(z*(k-1+PW)).sum(1); add(1,'WE'); add(4,'WE'); add(2,'VW'); add(3,'VW'); A[:,-2]=-pos(1-b[:,1])-pos(1-b[:,4]); A[:,-1]=0
    else: c=(z*(k-1+PE)).sum(1); add(1,'WE'); add(3,'WE'); add(2,'VE'); A[:,-1]=-pos(1-b[:,1])-pos(1-b[:,3])
    return ok,c,A
def new(kind,r,n,sh=False):
    X=np.column_stack([r.uniform(-PI,PI,n),r.uniform(-1,1,n),r.uniform(-PI,PI,n),r.normal(size=n)*r.choice([.1,1,4],n),r.uniform(-12,3,(n,3)),r.uniform(-PI,PI,(n,3)),r.uniform(-12,3,(n,3)),r.choice([-1.,1],n),r.integers(0,5 if kind=='V' else 7,n)])
    if sh:   # one fold exactly shut, some with the motion close to a ray
        i=np.arange(n); m=n; X[i,14]+=SHUT; X[i,1]=r.uniform(-PI,PI,m); X[i,3]=r.normal(size=m)*np.exp(r.uniform(-7,7,m)); X[i,7]=np.where(r.random(m)<.4,r.choice([0,PI,PI/3,-2*PI/3],m)+r.choice([-1,1],m)*np.exp(r.uniform(-12,0,m)),r.uniform(-PI,PI,m)); X[i,4:7]+=r.uniform(0,6,(m,1)); X[i,10:12]+=r.uniform(0,6,(m,1))
    return X
SHUTS=bool(os.environ.get('SHUTS'))
LOG={'V':[4,5,6,10],'W':[4,5,6,10,11,12],'E':[4,5,6,10,11,12]}
def attack(kind,P,c,Ds,r,secs):   # P: walkers with a column for D. Differential steps, single steps and fresh ones
    n=len(P); d=P.shape[1]-1; f=lambda Z:val(kind,Z,c); y=f(P); a=np.arange(n); t0=time.time(); m=8; sc=np.ones(d); sc[LOG[kind]]=5; sc[13:]=0
    J=5 if kind=='V' else 7
    while time.time()-t0<secs:
        q=np.where(r.random(n)<.04)[0]; Q=P[q]; Q[:,:-1]=turn(P[q,:-1],J,r.integers(0,J,len(q))); w=f(Q); q_=np.abs(w-y[q])<1e-5*(1+np.abs(y[q])); P[q[q_]]=Q[q_]; y[q[q_]]=w[q_]
        Z=np.repeat(P,m,0); N=len(Z); D=r.normal(size=(N,d))*sc*np.exp(r.uniform(-14,.2,(N,1))); D[:,3]*=1+np.abs(Z[:,3])   # the slide can be in the thousands
        D=D*(r.random((N,d))<r.choice([.1,.3,1],(N,1))); i,j=r.integers(n,size=(2,N)); u=(r.random(N)<.35)&(P[i,14]==P[j,14]); D[u]=(P[i,:-1]-P[j,:-1])[u]*r.choice([.05,.3,.8],(u.sum(),1)); D[:,13:]=0; Z[:,:-1]+=D; q=r.random(N)<.02; Z[q,13]*=-1; q=r.random(N)<.05; Z[q,-1]=r.choice(Ds,q.sum()); w=f(Z).reshape(n,m); i=w.argmin(1); wj=w[a,i]; b=wj<y; P[b]=Z.reshape(n,m,-1)[a,i][b]; y[b]=wj[b]
    return P,y
def val(kind,Z,c):
    o=np.full(len(Z),1e3)
    for D in np.unique(Z[:,-1]): i=Z[:,-1]==D; ok,k,A=row(kind,Z[i,:-1],D,c); o[i]=np.where(ok,k+A@c,1e3)
    return o
def rowsof(kind,Z,c=None):
    k=np.zeros(len(Z)); A=np.zeros((len(Z),NC))
    for D in np.unique(Z[:,-1]): i=Z[:,-1]==D; _,k[i],A[i]=row(kind,Z[i,:-1],D,c)
    return k,A
def fill(kind,r,n,Ds):   # half of the corners of seven have a fold exactly shut
    o=[]
    for sh,m in ((False,n),) if kind=='V' else ((True,n),) if SHUTS else ((False,n-n//2),(True,n//2)):
        q=[]
        while sum(map(len,q))<m: X=new(kind,r,60000,sh); ok=(vstar if kind=='V' else seven)(X)[0]; X=X[ok]; q.append(np.column_stack([X,r.choice(Ds,len(X))]))
        o.append(np.vstack(q)[:m])
    return np.vstack(o)
CAP=float(os.environ.get('CAP','.3'))
EPS=float(os.environ.get('EPS','.003'))
def solve(k,A,box):   # largest margin common to all rows, less EPS times the distance of the transfers from Codex's
    G=np.hstack([-A,A,np.ones((len(A),1))]); r=linprog(np.r_[np.full(2*NC,EPS),-1],A_ub=G,b_ub=k+A@C0,bounds=[(0,box)]*(2*NC)+[(None,CAP)],method='highs-ipm'); return (C0+r.x[:NC]-r.x[NC:2*NC],r.x[-1]) if r.status==0 else (None,None)
if __name__=='__main__':
    Ds=[float(x) for x in sys.argv[1].split(',')]; r=np.random.default_rng(int(sys.argv[2])); secs=float(sys.argv[3]); out=sys.argv[4]; box=float(sys.argv[6]) if len(sys.argv)>6 else 5; t0=time.time(); c=C0.copy()
    if len(sys.argv)>5 and sys.argv[5]!='-': c=np.array(json.load(open(sys.argv[5]))['c'])
    P={k:fill(k,r,240,Ds) for k in 'VWE'}; ks=[];As=[]; print('walkers ready %.0fs'%(time.time()-t0),flush=True); it=0; least={}
    for k in 'VWE': q=rowsof(k,fill(k,r,400,Ds)); ks.append(q[0]); As.append(q[1])
    while time.time()-t0<secs:
        it+=1; msg=[]
        for k in 'VWE':
            P[k][::6]=fill(k,r,40,Ds); P[k],y=attack(k,P[k],c,Ds,r,1.6 if it>1 else 3); o=np.argsort(y); o=o[y[o]<1e3]; sel=np.unique(np.r_[o[:60],o[r.integers(len(o),size=30)]]); q=rowsof(k,P[k][sel],c); ks.append(q[0]); As.append(q[1]); least[k]=float(y.min()); msg.append('%s %.3f'%(k,y.min()))
        kk=np.concatenate(ks); AA=np.vstack(As); c2,mu=solve(kk,AA,box)
        if c2 is None: print('programme failed'); continue
        if len(kk)>9000: v=kk+AA@c2-mu; keep=np.argsort(v)[:5000]; ks=[kk[keep]]; As=[AA[keep]]
        print('round %d %.0fs: attack found %s | rows %d, best margin still possible %.4f'%(it,time.time()-t0,'  '.join(msg),len(kk),mu),flush=True); json.dump(dict(c=c.tolist(),least=least,D=Ds,ceiling=mu),open(out,'w')) if min(least.values())>-.0 or it%10==0 else None
        c=.6*c2+.4*c if it>3 and mu>0 else c2   # damped, so the attack does not chase corners of the programme
        if mu<0: print('no choice of these transfers works'); break
