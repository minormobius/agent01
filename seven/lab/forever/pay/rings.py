"""On real sheets with a one-sided motion: the growth inequality ring by ring round the pleat. Deficit at the pleat, surplus outside?"""
from pc import *
import os
import sys
HERE=os.path.dirname(os.path.abspath(__file__)); ALL={}
for l in open(os.path.join(HERE,'sheets.txt')):
    if l.startswith('sheet'): ALL[l.split()[1]]=cur=[]
    else: cur.append(l)
def rd(f):
    V={};U={};T=[]
    for l in ALL[f]:
        w=l.split()
        if w[0]=='f':T.append(tuple(map(int,w[1:])))
        else:(V if w[0]=='v' else U)[int(w[1])]=np.array(w[2:],float)
    return V,U,T
Tq=lambda a,b:np.arcsin(np.clip((b-a/2)/H/np.sqrt(np.maximum(1-a*a,1e-300)),-1,1))
def one(f,show=True):
    V,U,T=rd(f); at={v:{} for v in V}
    for t in T:
        for k in range(3): at[t[k]][t[(k+1)%3]]=t[(k+2)%3]
    dist={0:0,1:0,2:0}; fr=[0,1,2]
    while fr:
        nx=[]
        for v in fr:
            for t in T:
                if v in t:
                    for x in t:
                        if x not in dist: dist[x]=dist[v]+1; nx.append(x)
        fr=nx
    S_={}; 
    for v in V:
        d=at[v]; s=next(iter(d)); r=[s]
        while d.get(r[-1]) is not None and d[r[-1]]!=s and len(r)<9: r.append(d[r[-1]])
        if d.get(r[-1])!=s: continue
        if v<3: assert len(r)==5
        else: assert len(r)==7
        R=np.array([V[x]-V[v] for x in r]); sp=np.linalg.norm(U[v]); D=U[v]/sp; t=R@D; th=Tq(t,np.roll(t,-1))+Tq(t,np.roll(t,1)); g=np.array([np.linalg.norm(U[x]) for x in r])/sp; w=worst(t,th,g)
        if v<3: val=5**.5-7+sum(w[j] for j in range(5) if r[j]>2)+2*sum(min(1,g[j])**S for j in range(5) if r[j]<3)
        else: val=5**.5-7+w.sum()
        S_.setdefault(dist[v],[]).append((sp**S,val))
    out=[]; A=B=0
    for d in sorted(S_): a=np.array(S_[d]); A+=(a[:,0]*a[:,1]).sum(); B+=a[:,0].sum(); out.append((d,len(a),(a[:,0]*a[:,1]).sum()/a[:,0].sum(),a[:,1].min(),A/B))
    if show: print(f.split('/')[-1],' | '.join('ring %d: mean %.2f least %.2f, all so far %.2f'%(d,m,l,t) for d,n,m,l,t in out))
    return out
if __name__=='__main__':
    for f in ALL: one(f)
