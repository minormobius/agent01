import numpy as np
from itertools import combinations
def pairs(FA):
    out=[]
    for a,b in combinations(range(len(FA)),2):
        sh=set(FA[a])&set(FA[b])
        if len(sh)==2: continue
        for s,t in((a,b),(b,a)):
            for e in((0,1),(1,2),(2,0)):
                u,v=FA[s][e[0]],FA[s][e[1]]
                if u in sh or v in sh: continue
                out.append((u,v,*FA[t]))
    return np.array(out)
def crossings(P,Q,eps=1e-7):
    """number of (edge, triangle) pairs, not touching each other in the sheet, that meet in space. P (n,29,3)"""
    a,b,p,q,r=[P[:,Q[:,i]] for i in range(5)]; d=b-a; e1=q-p; e2=r-p; h=np.cross(d,e2); det=(e1*h).sum(-1); ok=abs(det)>1e-12; f=1/np.where(ok,det,1); s=a-p; u=f*(s*h).sum(-1); k=np.cross(s,e1); v=f*(d*k).sum(-1); t=f*(e2*k).sum(-1)
    return (ok&(u>eps)&(v>eps)&(u+v<1-eps)&(t>eps)&(t<1-eps)).sum(1)

class Planes:
    """fixed separating planes for face pairs that do not share an edge; linear constraints that keep them apart"""
    def __init__(self,FA,N=29):
        self.N=N; two=[];one=[]
        for a,b in combinations(range(len(FA)),2):
            sh=set(FA[a])&set(FA[b])
            if len(sh)==0: two.append((*FA[a],*FA[b]))
            elif len(sh)==1:
                v=sh.pop(); one.append((v,*[u for u in FA[a] if u!=v],*[u for u in FA[b] if u!=v]))
        self.two=np.array(two); self.one=np.array(one)
    def rows(self,P,near=.35):
        """list of (n,i,k,off): n.(P_i - P_k) >= off with k=-1 for no second point"""
        A=[];B=[]
        T=P[self.two]; e=lambda T,i:np.stack([T[:,i+1]-T[:,i],T[:,i+2]-T[:,i+1],T[:,i]-T[:,i+2]],1); E=e(T,0); G=e(T,3)
        ax=[np.cross(E[:,0],E[:,1]),np.cross(G[:,0],G[:,1])]+[np.cross(E[:,i],G[:,j]) for i in range(3) for j in range(3)]+[np.cross(ax_,E[:,i]) for ax_ in [np.cross(E[:,0],E[:,1])] for i in range(3)]+[np.cross(ax_,G[:,i]) for ax_ in [np.cross(G[:,0],G[:,1])] for i in range(3)]+[T[:,3:].mean(1)-T[:,:3].mean(1)]
        ax=np.stack(ax,1); l=np.linalg.norm(ax,axis=2); ax=ax/np.maximum(l,1e-9)[...,None]; pr=np.einsum('mak,mik->mai',ax,T); g1=pr[:,:,3:].min(2)-pr[:,:,:3].max(2); g2=pr[:,:,:3].min(2)-pr[:,:,3:].max(2); g=np.where(l>1e-6,np.maximum(g1,g2),-9); j=g.argmax(1); m=np.arange(len(T)); gp=g[m,j]; bad=gp.min()<-1e-7
        n=ax[m,j]*np.where(g1[m,j]>=g2[m,j],1,-1)[:,None]; q=np.einsum('mk,mik->mi',n,T); c=(q[:,:3].max(1)+q[:,3:].min(1))/2
        for r in np.where(gp<near)[0]:
            for i in range(6): A.append((n[r]*(1 if i>2 else -1),self.two[r,i],-1)); B.append(c[r]*(1 if i>2 else -1))
        T=P[self.one]; D=T[:,1:]-T[:,:1]; ax=[np.cross(D[:,0],D[:,1]),np.cross(D[:,2],D[:,3])]+[np.cross(D[:,i],D[:,j]) for i in(0,1) for j in(2,3)]+[D[:,2]+D[:,3]-D[:,0]-D[:,1]]; f=lambda a:a/np.maximum(np.linalg.norm(a,axis=1),1e-9)[:,None]
        ax=[f(a) for a in ax]; ax+=[f(ax[i]+s*ax[j]) for i in range(7) for j in range(i) for s in(1,-1)]; ax=np.stack(ax,1); pr=np.einsum('mak,mik->mai',ax,D); g1=np.minimum(pr[:,:,2:].min(2),-pr[:,:,:2].max(2)); g2=np.minimum(pr[:,:,:2].min(2),-pr[:,:,2:].max(2)); g=np.maximum(g1,g2); j=g.argmax(1); m=np.arange(len(T)); gp=g[m,j]; bad|=gp.min()<-1e-7
        n=ax[m,j]*np.where(g1[m,j]>=g2[m,j],1,-1)[:,None]
        for r in np.where(gp<near)[0]:
            for i in range(4): A.append((n[r]*(1 if i>1 else -1),self.one[r,1+i],self.one[r,0])); B.append(0.)
        M=np.zeros((len(A),6*self.N))
        for r,(n,i,k) in enumerate(A):
            M[r,3*i:3*i+3]+=n
            if k>=0: M[r,3*k:3*k+3]-=n
        return M,np.array(B),bad
