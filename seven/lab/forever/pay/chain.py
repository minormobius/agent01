"""Cheapest pleat with flaps free to change all along the line. Corner i shares flap W[i] with corner i+1, so the least mean is a cheapest cycle over flap states (turn, lift).
   python chain.py <seed> <secs>"""
from pc import *
import time
C=np.array([[0,0,0],[1.,0,0],[.5,H,0]]); CEN=C.mean(0)
Tq=lambda a,b:np.arcsin(np.clip((b-a/2)/H/np.sqrt(np.maximum(1-a*a,1e-300)),-1,1))
def costs(pm,ht,A,L):   # planar motion, heights, flap turns, flap lifts -> cost[i][state W[k], state W[i]]
    U0=np.array([[pm[0]-pm[2]*(C[i,1]-CEN[1]),pm[1]+pm[2]*(C[i,0]-CEN[0]),ht[i]] for i in range(3)]); aa,ll=[z.ravel() for z in np.meshgrid(A,L,indexing='ij')]; m=len(aa); W=[];UW=[];NW=[];good=[]
    for i in range(3):
        j,k=(i+1)%3,(i+2)%3; ax=np.repeat((C[j]-C[i])[None],m,0); w=C[i]+rot(ax,np.repeat((C[k]-C[i])[None],m,0),aa); N=np.cross(w-C[i],ax)/H
        UW.append(solve3(np.stack([w-C[i],w-C[j],N],1),np.stack([(w-C[i])@U0[i],(w-C[j])@U0[j],ll],1))); W.append(w); good.append((N@U0[i]>=-1e-9)&(N@U0[j]>=-1e-9))
    M=[]; f=np.linalg.norm(U0,axis=1)**S
    for i in range(3):
        j,k=(i+1)%3,(i+2)%3; o=C[i]; g1=np.where(good[k])[0]; g3=np.where(good[i])[0]; out=np.full((m,m),1e6)
        if len(g1) and len(g3):
            a,b=[z.ravel() for z in np.meshgrid(g1,g3,indexing='ij')]; n=len(a); r1=W[k][a]-o; r3=W[i][b]-o; s=r1+r3; cc=dot(r1,r3); kk=.5/(1+cc+1e-12); mid=kk[:,None]*s; q=1-dot(mid,mid); ok0=(q>=0)&(cc<1-1e-6)&(cc>-.5+1e-6); nn=np.cross(r1,r3); sp=np.linalg.norm(U0[i]); D=U0[i]/sp; best=np.full(n,1e6)
            for sg in (1,-1):
                e=mid+(sg*np.sqrt(np.maximum(q,0))/nrm(nn))[:,None]*nn; Ue=solve3(np.stack([e,e-r1,e-r3],1),np.stack([e@U0[i],dot(e-r1,UW[k][a]),dot(e-r3,UW[i][b])],1))
                R=np.stack([np.repeat((C[k]-o)[None],n,0),r1,e,r3,np.repeat((C[j]-o)[None],n,0)],1); N=np.cross(R,np.roll(R,-1,1))/H; t=R@D; h=N@D; tn=np.roll(t,-1,1); ok=ok0&(h>=-1e-9).all(1); ok&=np.abs(np.arctan2(np.maximum(h,0)*H,.5-t*tn).sum(1)-2*np.pi)<1e-4
                for U,z in ((UW[k][a],1),(Ue,1),(Ue,2),(UW[i][b],2)): ok&=dot(U,N[:,z])>=-1e-9*(1+nrm(U))
                th=Tq(t,tn)+Tq(t,np.roll(t,1,1)); g=np.stack([nrm(UW[k][a]),nrm(Ue),nrm(UW[i][b])],1)/sp; v=5**.5-7+worst(t[:,1:4],th[:,1:4],g).sum(1); best=np.minimum(best,np.where(ok&np.isfinite(v),v,1e6))
            out[a,b]=best
        M.append(out*f[i])
    line=4*sum(min(f[i],f[(i+1)%3]) for i in range(3)); return M,line,f.sum()
def mp(A,B): return np.stack([(A[i:i+1].T+B).min(0) for i in range(len(A))])
def least(M,line,F):   # cheapest cycle; also the best cycle that repeats every three steps
    P=mp(mp(M[1],M[2]),M[0]); one=P.diagonal().min(); keep=np.where(P.min(1)<9e5)[0]
    if one>9e5 and len(keep)==0: return 1e3,1e3
    P=P[np.ix_(keep,keep)]; lo=one; Q=P
    for k in (2,3,4): Q=mp(Q,P); lo=min(lo,Q.diagonal().min()/k)
    return min(1e3,(lo+line)/F),min(1e3,(one+line)/F)
if __name__=='__main__':
    r=np.random.default_rng(int(sys.argv[1])); secs=float(sys.argv[2]); t0=time.time(); np.set_printoptions(precision=3,suppress=True,linewidth=200)
    A=np.linspace(0,2*np.pi,41)[:-1]+.05; L=np.r_[0,np.exp(np.linspace(-4,1.5,7))]; best=[]; n=0
    def ev(p): 
        with np.errstate(all='ignore'): return least(*costs(p[:3],np.exp(p[3:]),A+r.uniform(-.07,.07),L))
    while time.time()-t0<secs:
        if n<60 or r.random()<.25: p=np.r_[r.normal(size=2),r.normal()*np.exp(r.uniform(-4,1)),r.uniform(-5,1.5,3)]; p[3:]=p[3:] if r.random()<.6 else p[3]
        else: p=best[r.integers(min(6,len(best)))][2]+r.normal(size=6)*[.2,.2,.2,.5,.5,.5]*np.exp(r.uniform(-3,.5))
        a,b=ev(p); n+=1; best.append((a,b,p)); best.sort(key=lambda z:z[0]); best=best[:30]
    print('motions tried',n); [print('  free flaps %.3f  repeating %.3f  sideways %s heights %s'%(a,b,p[:3],np.exp(p[3:]))) for a,b,p in best[:3]]
