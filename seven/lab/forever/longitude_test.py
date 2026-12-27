"""Try to break longitude.md at shut folds.

    python longitude_test.py SEED SECONDS fin

Stars near a limit star with one shut fold p, x, p, slid in any direction in the plane of that fold. For the pairs that come out disjoint:
the seven unsigned longitudes of the limit star about the slide should add to 360 degrees, and the side of the thin wedge
(sign of det(before, x, after) in both stars) should be the sign of D . (p - x/2). Prints counts [cases, cases against], for
disjoint pairs and, for comparison, for all pairs tried. Floating point. A search for counterexamples and not a proof.
"""
import numpy as np, sys
rng=np.random.default_rng(int(sys.argv[1])); SECS=float(sys.argv[2]); FIN=sys.argv[3]=='fin'
import time; t0=time.time()
def close(R,it=12):
    # Newton: unit rays, consecutive dot 1/2 (R: n,7,3)
    for _ in range(it):
        n=len(R); J=np.zeros((n,14,21)); f=np.zeros((n,14))
        for i in range(7):
            j=(i+1)%7; f[:,i]=(1-(R[:,i]**2).sum(1))/2; J[:,i,3*i:3*i+3]=R[:,i]
            f[:,7+i]=.5-(R[:,i]*R[:,j]).sum(1); J[:,7+i,3*i:3*i+3]=R[:,j]; J[:,7+i,3*j:3*j+3]+=R[:,i]
        R=R+np.einsum('nij,nj->ni',np.linalg.pinv(J,rcond=1e-9),f).reshape(n,7,3)
    bad=np.abs((R*np.roll(R,-1,1)).sum(2)-.5).max(1)+np.abs((R**2).sum(2)-1).max(1); return R,bad<1e-10
def at60(a,n):
    e=np.cross(a,rng.normal(size=a.shape)); e/=np.linalg.norm(e,axis=1)[:,None]; return a/2+np.sqrt(3)/2*e
def loop5(n):
    out=[]
    while sum(map(len,out))<n:
        R=rng.normal(size=(4*n,5,3)); R/=np.linalg.norm(R,axis=2)[:,:,None]
        for _ in range(40):
            J=np.zeros((len(R),10,15)); f=np.zeros((len(R),10))
            for i in range(5):
                j=(i+1)%5; f[:,i]=(1-(R[:,i]**2).sum(1))/2; J[:,i,3*i:3*i+3]=R[:,i]; f[:,5+i]=.5-(R[:,i]*R[:,j]).sum(1); J[:,5+i,3*i:3*i+3]=R[:,j]; J[:,5+i,3*j:3*j+3]+=R[:,i]
            R=R+np.einsum('nij,nj->ni',np.linalg.pinv(J,rcond=1e-6),f).reshape(-1,5,3)
        ok=np.abs((R*np.roll(R,-1,1)).sum(2)-.5).max(1)+np.abs((R**2).sum(2)-1).max(1)<1e-9; out.append(R[ok])
    return np.concatenate(out)[:n]
def loop3(n):
    a=rng.normal(size=(n,3)); a/=np.linalg.norm(a,axis=1)[:,None]; b=at60(a,n); m=(a+b)/np.sqrt(3); k=np.cross(a,b); k/=np.linalg.norm(k,axis=1)[:,None]; s=rng.choice([-1,1],n)[:,None]
    return np.stack([a,b,m/np.sqrt(3)+s*k*np.sqrt(2/3)],1)
def spike(L,mode):
    n,k,_=L.shape; i=rng.integers(k); a=L[:,i]; q=at60(a,n) if mode==0 else L[:,(i+rng.choice([-1,1]))%k]
    return np.concatenate([L[:,:i+1],q[:,None],L[:,i:]],1)
def uses(S):  # most times one arc is walked, either way
    A=S; B=np.roll(S,-1,1); m=0
    for i in range(7):
        c=0
        for j in range(7):
            s=(np.abs(A[:,i]-A[:,j]).max(1)<1e-6)&(np.abs(B[:,i]-B[:,j]).max(1)<1e-6); r=(np.abs(A[:,i]-B[:,j]).max(1)<1e-6)&(np.abs(B[:,i]-A[:,j]).max(1)<1e-6); c=c+(s|r)
        m=np.maximum(m,c)
    return m
def hits(P,E,Q,F): # any edge of (P,E) through any face of (Q,F); P: n,8,3
    h=np.zeros(len(P),bool)
    for a,b in E:
        p,q=P[:,a],P[:,b]
        for f in F:
            x,y,z=(Q[:,v] for v in f); n=np.cross(y-x,z-x); u=((p-x)*n).sum(1); v=((q-x)*n).sum(1); c=u*v<0
            w=p+(u/np.where(u==v,1,u-v))[:,None]*(q-p)
            for s,t in((x,y),(y,z),(z,x)): c&=(np.cross(t-s,w-s)*n).sum(1)>0
            h|=c
    return h
F=[(0,1+i,1+(i+1)%7) for i in range(7)]; E=[(0,1+i) for i in range(7)]+[(1+i,1+(i+1)%7) for i in range(7)]
def selfhit(P):
    h=np.zeros(len(P),bool)
    for i in range(7):
        for k in range(7):
            e=(1+k,1+(k+1)%7); f=F[i]
            if set(e)&set(f): 
                continue
            h|=hits(P,[e],P,[f])
        for k in range(7):
            if 1+k in F[i]: continue
            # a ray through a face of the same cone would have to lie in it; covered by the outer edges
    return h
tot={}
n=5000
while time.time()-t0<SECS:
    core=1
    if core==0: S,_=close(np.concatenate([loop5(n),loop5(n)[:,:2]],1),30); S=S[_]
    elif core==1: S=spike(loop5(n),0 if FIN else rng.integers(2))
    else: S=spike(spike(loop3(n),0 if FIN else rng.integers(2)),0 if FIN else rng.integers(2))
    m=len(S); u=uses(S); de=10**rng.uniform(-3,-1.3,(m,1,1)); op=de*10**rng.uniform(-2,.5,(m,1,1))
    A,a=close(S+op*rng.normal(size=S.shape)); dif=de*10**rng.uniform(-2.5,0,(m,1,1)); B,b=close(A+dif*rng.normal(size=S.shape))
    N=np.cross(S,np.roll(S,-1,1)); nxt=np.roll(S,-1,1); prv=np.roll(S,1,1); shut=np.abs(nxt-prv).max(2)<1e-6; k=shut.argmax(1); ar=np.arange(m); p=prv[ar,k]; x=S[ar,k]
    e2=x-p/2; e2/=np.linalg.norm(e2,axis=1)[:,None]; ang=rng.uniform(0,360,m); g=np.radians(ang)[:,None]; D=(np.cos(g)*p+np.sin(g)*e2)
    good=shut.sum(1)==1; w0=np.einsum('ni,nfi->nf',D,N); D*=np.where((w0<-1e-6).any(1),-1,1)[:,None]; ang=np.where((w0<-1e-6).any(1),(ang+180)%360,ang); w0=np.einsum('ni,nfi->nf',D,N); good&=(w0>-1e-6).all(1); D=D*de[:,0]
    PA=np.concatenate([np.zeros((m,1,3)),A],1); PB=np.concatenate([np.zeros((m,1,3)),B],1)+D[:,None]
    ok=a&b; ok&=~selfhit(PA); ok&=~selfhit(PB); ok&=~hits(PA,E,PB,F); ok&=~hits(PB,E,PA,F)
    s=np.stack([((PB[:,list(f)].mean(1)-PA[:,list(f)].mean(1))*np.cross(PA[:,f[1]],PA[:,f[2]])).sum(1) for f in F],1)
    U=D/np.linalg.norm(D,axis=1)[:,None]; hgt=np.einsum('nij,nj->ni',S,U); flat=S-hgt[:,:,None]*U[:,None]; fn=np.roll(flat,-1,1)
    lon=np.arctan2(np.linalg.norm(np.cross(flat,fn),axis=2),(flat*fn).sum(2)); total=lon.sum(1); up=(U*(p-x/2)).sum(1)
    side=lambda R:np.einsum('ni,ni->n',np.cross(R[ar,(k-1)%7],R[ar,k]),R[ar,(k+1)%7]); wrong=(side(A)*up<0)|(side(B)*up<0)
    clear=np.abs(hgt).max(1)<np.cos(np.radians(1)) # no ray within 1 degree of a pole: there the longitudes of S say nothing
    for nm,z in (('disjoint',ok&good&clear),('tried',a&b&good&clear)):
        for q,bad in (('sum is not 360',np.abs(total-2*np.pi)>1e-3),('wedge on the other side',wrong)): t=tot.setdefault(nm+': '+q,[0,0]); t[0]+=int(z.sum()); t[1]+=int((z&bad).sum())
print(tot)
