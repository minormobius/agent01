"""Follows still_scan.py: at every legal shape with two still tips, the least of own(V_0) + min(1,g)^S/2 x balance(W5). Velocities of the pleat and ring one come from random corners of the legal set (linear programmes);
the flaps and lifts of W5's two free ring-two neighbours are then searched. Ring two itself does not object, so this is a lower bound up to the search.
    python still_pay.py <part> <parts> <secs> <folder of Codex's note> <scan files...>"""
import sys; A1=sys.argv[:]; sys.argv=['x','0','1','5','2',A1[4]]; from still_scan import *
pt,ps,secs=int(A1[1]),int(A1[2]),float(A1[3]); r=np.random.default_rng(pt); L=np.vstack([np.load(f) for f in A1[5:] if len(np.load(f))]); L=L[np.argsort(L[:,0])][pt::ps]
X=template()[0]; base=np.zeros(DIMN); base[-nr:]=X[nf:nS]; base[:nf]=X[:nf]; sg0=np.sign(X[[i5,i3,i4]]); i11,i12=[free.index(k) for k in (11,12)] if 11 in free and 12 in free else (None,None); print('free ring-two neighbours of W5:',[k for k in (8,11,12,15) if k in free],'closed:',[k for k in (8,11,12,15) if k in root]) if pt==0 else 0
def lpsol(P,u,E,G,n):
    A=np.zeros((9,nv)); b=np.zeros(9)
    for k,(v,s,q) in enumerate(((0,0,u),(3,d[0,3],0*u),(6,d[0,6],0*u))):
        for c in range(3): A[3*k+c,at(v,s,c)]=1; b[3*k+c]=q[c]
    out=[]
    for _ in range(n):
        c=-G[r.integers(len(G),size=3)].T@r.exponential(size=3)*r.choice([1,-1]); z=linprog(c,A_ub=np.vstack([-G,G.sum(0)]),b_ub=np.r_[np.zeros(len(G)),10**r.uniform(1,3)],A_eq=np.vstack([E,A]),b_eq=np.r_[np.zeros(len(E)),b],bounds=[(None,None)]*nv,method='highs')
        if z.status==0: out.append(z.x)
    if len(out)>1: out+= [np.array(out).T@r.dirichlet(np.ones(len(out))) for _ in range(n)]
    return out
def b5(P0,z,Y0,rounds=16,n=600):   # P0 pose; z velocities; Y0 parameters
    get=lambda v:z[[at(v,d[0,5]+(d[5,v] if v!=5 else 0),c) for c in range(3)]]; U={v:get(v) for v in (0,2,5,6,8)}; best=None; q=np.column_stack([r.uniform(-np.pi,np.pi,(n,2)),r.uniform(-8,4,(n,2)),r.choice([-1.,1],n)]); y=np.full(n,1e3)
    def ev(q):
        Y=np.repeat(Y0[None],len(q),0); Y[:,i11]=q[:,0]; Y[:,i12]=q[:,1]; Y[:,DIMN-nr+root.index(15)]=q[:,4]; P=shape(Y); ok=np.isfinite(P).all((1,2)); m=len(q); V={v:np.repeat(U[v][None],m,0) for v in U}
        for i,(a,b),l in ((11,(5,8),q[:,2]),(12,(6,5),q[:,3])): Nn=np.cross(P[:,b]-P[:,a],P[:,i]-P[:,a])/H; V[i]=solve3(np.stack([P[:,i]-P[:,a],P[:,i]-P[:,b],Nn],1),np.stack([dot(P[:,i]-P[:,a],V[a]),dot(P[:,i]-P[:,b],V[b]),np.exp(l)],1))
        V[15]=solve3(np.stack([P[:,15]-P[:,k] for k in (5,11,12)],1),np.stack([dot(P[:,15]-P[:,k],V[k]) for k in (5,11,12)],1)); ok&=np.abs(nrm(P[:,15]-P[:,5])-1)<1e-6
        for f in ((5,8,11),(6,5,12),(5,11,15),(5,15,12)):
            Nn=np.cross(P[:,f[1]]-P[:,f[0]],P[:,f[2]]-P[:,f[0]])/H
            for i in f: ok&=dot(Nn,V[i])>=-1e-8*(1+nrm(V[i]))
        rr=ST[5]; sp=nrm(V[5]); D=V[5]/sp[:,None]; R=P[:,rr]-P[:,5:6]; t=dot(R,D[:,None]); h=dot(np.cross(R,np.roll(R,-1,1)),D[:,None]); ok&=(h>=-1e-7).all(1)&(np.abs(np.arctan2(np.maximum(h,0),.5-t*np.roll(t,-1,1)).sum(1)-2*np.pi)<1e-3); th=Tq(t,np.roll(t,-1,1))+Tq(t,np.roll(t,1,1)); v=np.full(m,5**.5-7)
        for j,x in enumerate(rr):
            g=nrm(V[x])/sp; v=v+(worst(t[:,j],th[:,j],g) if x!=6 else np.minimum(0,0*g))
        return np.where(ok&np.isfinite(v),v,1e3)
    y=ev(q)
    for k in range(rounds):
        o=np.argsort(y)[:40]; q,y=q[o],y[o]; Z=np.repeat(q,15,0); Z[:,:4]+=r.normal(size=(len(Z),4))*[.5,.5,2,2]*10**r.uniform(-2.5,0,(len(Z),1))*(r.random((len(Z),4))<.6); w=ev(Z); q=np.vstack([q,Z]); y=np.r_[y,w]
    return y.min()
PL=[(1,d[0,1]),(2,d[0,2]),(1,ZIG[0][0][1]),(2,ZIG[0][1][1])]   # the four neighbours of V_0 along the pleat
best=[]; slow=9.; t0=time.time(); n=0
for l in L:
    if time.time()-t0>secs: break
    Y=base.copy(); Y[[i5,i3,i4]]=l[3:6]*sg0; Y[[DIMN-nr+root.index(k) for k in (6,7,8)]]=np.array([X[k] for k in se])*l[6]; P=shape(Y[None])[0]; q=interval(P); E,G=setup(P); n+=1
    for z in lpsol(P,q[0],E,G,3):
        U5=z[[at(5,d[0,5],c) for c in range(3)]]; tau=np.array([(U5-q[1])@q[2]]); o=own(P,q[0],q[1],q[2],tau); gp=np.array([np.linalg.norm(z[[at(v,k,c) for c in range(3)]]) for v,k in PL]); slow=min(slow,gp.min()); o=(o[0]-4+(np.minimum(1,gp)**S).sum(),o[1]); b=b5(P,z,Y)
        if b<1e2: g=o[1][0]; best.append((o[0][0]+(min(1,g)**S if b>0 else g**S)*b/2,o[0][0],b,g,*np.degrees(l[3:6])))
best=np.array(sorted(best)); print('part %d: shapes %d of %d, motions %d, slowest neighbour along the pleat %.3f, %.0f s'%(pt,n,len(L),len(best),slow,time.time()-t0)); print(best[:4].round(3)); print('  poorest W5',best[best[:,2].argmin()].round(3))
