"""All shapes of the pleat for which V_0 can move while W3 and E6 stand still, and the least own balance of V_0 there. Writes scan_<part>.npy.
The shape is three flap angles and a side for each E. With both tips still, the velocity of V_0 is fixed by the shape, and that of the third tip W5 has one free number tau: a linear programme over the pleat and ring one (N turns) gives its legal interval.
    python still_scan.py <part> <parts> <grid step in degrees> <N> <folder of Codex's note> [box: six angles, low and high for each flap]"""
import sys; pt,ps,gs,NN,DIRC=sys.argv[1:6]; BX=[float(x) for x in sys.argv[6:12]] or [0,180]*3; sys.argv=['x',NN,'-',DIRC]; from still_extend import *; import itertools,time
N=int(NN); LAB=9; T9=[t for t in FACES if max(t)<9]; at=lambda v,s,c:((s%N)*LAB+v)*3+c; nv=N*LAB*3+1; i3,i4,i5=[free.index(k) for k in (3,4,5)]; se=[nf+root.index(k) for k in (6,7,8)]
def setup(P):
    E=[];G=[]; seen=set()
    for t in T9:
        for k in range(3):
            a,b=t[k],t[(k+1)%3]
            if (min(a,b),max(a,b)) in seen or (a<3 and b<3): continue
            seen.add((min(a,b),max(a,b))); r=P[b]-P[a]
            for s in range(N): l=np.zeros(nv); l[[at(b,s+d[a,b],c) for c in range(3)]]=r; l[[at(a,s,c) for c in range(3)]]-=r; E.append(l)
        n=np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]])/H
        for i in t:
            for s in range(N): l=np.zeros(nv); l[[at(i,s+(d[t[0],i] if i!=t[0] else 0),c) for c in range(3)]]=n; G.append(l)
    # planar rigid motion: V at (0,0) has u; spin om is the last variable
    for v in range(3):
        for s in range(N):
            q=P[v]; l=np.zeros(nv); l[at(v,s,0)]=1; l[at(0,0,0)]-=1; l[-1]=q[1]; E.append(l); l=np.zeros(nv); l[at(v,s,1)]=1; l[at(0,0,1)]-=1; l[-1]=-q[0]; E.append(l); l=np.zeros(nv); l[at(v,s,2)]=1; G.append(l)
    return np.array(E),np.array(G)
def interval(P):
    u=np.cross(P[6],P[3])/H; u=u*np.sign(u[2]); E,G=setup(P); X=np.zeros((9,nv)); b=np.zeros(9)
    for k,(v,s,q) in enumerate(((0,0,u),(3,d[0,3],0*u),(6,d[0,6],0*u))):
        for c in range(3): X[3*k+c,at(v,s,c)]=1; b[3*k+c]=q[c]
    A=np.vstack([E,X]); be=np.r_[np.zeros(len(E)),b]; r0,r6=P[5]-P[0],P[5]-P[6]; m=np.cross(r0,r6); m/=np.linalg.norm(m); out=[]
    for sg in (1,-1):
        c=np.zeros(nv); c[[at(5,d[0,5],k) for k in range(3)]]=sg*m; z=linprog(c,A_ub=-G,b_ub=np.zeros(len(G)),A_eq=A,b_eq=be,bounds=[(None,None)]*nv,method='highs')
        if z.status==2: return None
        out.append(sg*z.fun if z.status==0 else -sg*np.inf)
    U0=np.linalg.lstsq(np.stack([r0,r6,m]),np.array([r0@u,0,0]),rcond=None)[0]; return u,U0,m,out
def own(P,u,U0,m,tau):   # V_0's balance with its four pleat neighbours counted as fast as itself
    r=ST[0]; R=P[r]-P[0]; t=R@u; h=np.einsum('ij,j->i',np.cross(R,np.roll(R,-1,0)),u)
    if h.min()<-1e-9 or abs(np.arctan2(np.maximum(h,0),.5-t*np.roll(t,-1)).sum()-2*np.pi)>1e-3: return None
    th=Tq(t[None],np.roll(t,-1)[None])[0]+Tq(t[None],np.roll(t,1)[None])[0]; j=r.index(5); g=np.linalg.norm(U0[None]+tau[:,None]*m,axis=1); return 5**.5-7+4+worst(np.full(len(g),t[j]),np.full(len(g),th[j]),g),g
if __name__=='__main__':
    X=template()[0]; base=np.zeros(DIMN); base[-nr:]=X[nf:nS]; gr=[np.radians(np.arange(BX[2*k]+float(gs)/2,BX[2*k+1],float(gs))) for k in range(3)]; sg0=np.sign(X[[i5,i3,i4]]); L=[]; t0=time.time(); tried=0
    P=shape(np.r_[X[:nf],np.zeros(DIMN-nS),X[nf:nS]][None])[0]; q=interval(P); print('template: flaps',np.degrees(X[[i5,i3,i4]]).round(1),'legal numbers',np.round(q[3],4),'own',own(P,*q[:3],np.linspace(*q[3],5))[0].round(4)) if pt=='0' else 0
    J=[(a,b,c,e) for a,b,c in itertools.product(*gr) for e in (1,-1)][int(pt)::int(ps)]
    for a,b,c,e in J:
        Y=base.copy(); Y[[i5,i3,i4]]=np.array([a,b,c])*sg0; Y[[DIMN-nr+root.index(k) for k in (6,7,8)]]=np.array([X[k] for k in se])*e; P=shape(Y[None])[0]
        if not np.isfinite(P[:9]).all() or max(np.linalg.norm(P[6]-P[k])-1 for k in (0,3,5))>1e-6 or max(np.linalg.norm(P[7]-P[k])-1 for k in nb[7])>1e-6 or max(np.linalg.norm(P[8]-P[k])-1 for k in nb[8])>1e-6: continue
        tried+=1; q=interval(P)
        if q is None: continue
        lo,hi=np.clip(q[3],-30,30); o=own(P,*q[:3],np.linspace(lo,hi,25))
        if o is None: continue
        k=o[0].argmin(); L.append((o[0][k],o[1][k],o[1].min(),a,b,c,e))
    L=np.array(sorted(L)); np.save('scan_%s.npy'%pt,L); print('box of the legal shapes',np.degrees(L[:,3:6].min(0)).round(1),np.degrees(L[:,3:6].max(0)).round(1)) if len(L) else 0; print('part %s: shapes %d, legal %d, %.0f s; least own'%(pt,tried,len(L),time.time()-t0)); [print('  own %.3f at speed ratio %.3f (slowest %.3f) flaps %s side %d'%(*l[:3],np.degrees(l[3:6]).round(1),l[6])) for l in L[:5]]
