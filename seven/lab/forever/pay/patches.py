"""Touching pleats: patches of the capped sheet. A pleat is a cap (one triangle, three corners with five faces); every other corner has seven faces.
Which caps can stand next to the middle cap, and does the patch have a one-sided motion?"""
import numpy as np,itertools,sys,time
H=.75**.5
def patch(cfg):
    """cfg: dict ring-one slot -> kind. Ring one in cyclic order is w0 e0 w1 e1 w2 e2 (slots 0..5). ('E',s): a cap touching only through the e in slot s. ('T',s): a cap holding slots s and s+1."""
    A={0:{},1:{},2:{}}; F=[]
    def face(a,b,c):
        F.append((a,b,c))
        for x,y,z in ((a,b,c),(b,c,a),(c,a,b)): A.setdefault(x,{}); assert y not in A[x]; A[x][y]=z
    face(0,1,2)
    def ends(v):
        m=A[v]; vals=set(m.values()); st=[a for a in m if a not in vals]
        if not st: return None
        s=e=st[0]; k=0
        while e in m: e=m[e]; k+=1
        return s,e,k
    def fill(v,d):
        while True:
            q=ends(v)
            if q is None: return
            s,e,k=q
            if k==d-1: face(v,e,s)
            else: assert k<d-1; face(v,e,len(A))
    for v in range(3): fill(v,5)
    r1=[v for v in A if v>2]; W=[v for v in r1 if sum(x in (0,1,2) for x in set(A[v])|set(A[v].values()))==2]; nx=lambda v:next(a for a in A[v] if a in r1 and v in A[a] or a in r1)
    ring=[W[0]]
    while len(ring)<6: ring.append(next(x for x in r1 if x not in ring and (x in A[ring[-1]] or x in A[ring[-1]].values()) and (len(ring)>1 or ring[-1] in A[x])))
    deg={v:7 for v in ring}; cap={0:(1,2),1:(2,0),2:(0,1)}
    for k,s in cfg: deg[ring[s]]=5; (deg.__setitem__(ring[(s+1)%6],5) if k=='T' else None)
    for v in ring: fill(v,deg[v])
    for k,s in cfg:
        v=ring[s]
        if k=='E': m=A[v]; o=[x for x in m if x not in ring and x>2 and m[x] not in ring and m[x]>2]; assert len(o)==1; cap[v]=(o[0],m[o[0]])
        else:
            u=ring[(s+1)%6]; x=[c for c in (A[v].get(u),A[u].get(v)) if c is not None and c>2]; assert len(x)==1; cap[v]=(u,x[0]); cap[u]=(v,x[0])
    st={}
    for v in list(range(3))+ring:
        s=next(iter(A[v])); q=[s]
        while A[v][q[-1]]!=s: q.append(A[v][q[-1]])
        st[v]=q
    nb={v:set(A[v])|set(A[v].values()) for v in A}; order=[0,1,2]; rule={}
    while len(order)<len(A):
        c={v:[x for x in order if x in nb[v]] for v in A if v not in order}; v=max(c,key=lambda v:(min(len(c[v]),3),-v)); assert len(c[v])>=2; k=c[v]
        if len(k)==2: a,b=k; t=next(z for f in F if a in f and b in f for z in f if z not in (a,b) and z!=v and z in order); rule[v]=('free',a,b,t)
        else: rule[v]=('fix',)+tuple(k[:3])
        order.append(v)
    placed=set(range(3)); done={(0,1),(0,2),(1,2)}
    for v in order[3:]: done|={tuple(sorted((v,x))) for x in rule[v][1:3 if rule[v][0]=='free' else 4]}
    E=sorted({tuple(sorted((a,b))) for a in nb for b in nb[a]}); extra=[e for e in E if e not in done]
    return dict(F=np.array(F),E=E,extra=extra,st=st,cap=cap,order=order,rule=rule,ring=ring,n=len(A),deg=deg)
def place(K,ang,sg):   # many shapes at once
    n=len(ang); P=np.zeros((n,K['n'],3)); P[:,1]=[1,0,0]; P[:,2]=[.5,H,0]; ok=np.ones(n,bool); i=j=0
    for v in K['order'][3:]:
        r=K['rule'][v]
        if r[0]=='free':
            a,b,t=(P[:,x] for x in r[1:]); k=b-a; c=t-a; c=c-k*(c*k).sum(1)[:,None]; y=np.cross(k,c); P[:,v]=a+k/2+np.cos(ang[:,i:i+1])*c+np.sin(ang[:,i:i+1])*y; i+=1
        else:
            a,b,c=(P[:,x] for x in r[1:]); u,w=b-a,c-a; nn=np.cross(u,w); n2=np.maximum((nn*nn).sum(1),1e-12)[:,None]; m=((u*u).sum(1)[:,None]*np.cross(w,nn)+(w*w).sum(1)[:,None]*np.cross(nn,u))/(2*n2); q=1-np.minimum((m*m).sum(1),1e6); ok&=(q>1e-6)&(n2[:,0]>1e-6); P[:,v]=a+m+(sg[:,j]*np.sqrt(np.maximum(q,0)/n2[:,0]))[:,None]*nn; j+=1
    return P,ok
def nfree(K): r=[x[0] for x in K['rule'].values()]; return r.count('free'),r.count('fix')
def stars_ok(K,P,tol=.02):   # every complete star without crossing or touching
    ok=np.ones(len(P),bool)
    for v,q in K['st'].items():
        R=P[:,q]-P[:,v:v+1]; k=len(q); S=np.roll(R,-1,1); N=np.cross(R,S)
        for a in range(k):
            for b in range(a+2,k):
                if a==0 and b==k-1: continue
                s1=(N[:,a]*R[:,b]).sum(1)*(N[:,a]*S[:,b]).sum(1); s2=(N[:,b]*R[:,a]).sum(1)*(N[:,b]*S[:,a]).sum(1); ok&=~((s1<0)&(s2<0)&(((R[:,a]+S[:,a])*(R[:,b]+S[:,b])).sum(1)>0))
    return ok
def crossings(K,P):   # faces of one patch, pairs without a common corner; P one shape
    F=K['F']; T=P[F]; n=len(F); bad=0
    for a in range(n):
        for b in range(n):
            if a==b or set(F[a])&set(F[b]): continue
            N=np.cross(T[b,1]-T[b,0],T[b,2]-T[b,0]); d=(T[a]-T[b,0])@N
            for i in range(3):
                j=(i+1)%3
                if d[i]*d[j]<0:
                    x=T[a,i]+(T[a,j]-T[a,i])*d[i]/(d[i]-d[j]); bad+=all(np.cross(T[b,(k+1)%3]-T[b,k],x-T[b,k])@N>1e-9 for k in range(3))
    return bad
from scipy.optimize import linprog
def motion(K,P):   # largest t with U.N >= t at all corners of all faces, |U|<=1 in each coordinate, edges rigid
    F=K['F']; n=K['n']; N=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])/H; A=np.zeros((len(F)*3,3*n+1)); r=0
    for f in range(len(F)):
        for v in F[f]: A[r,3*v:3*v+3]=-N[f]; A[r,-1]=1; r+=1
    B=np.zeros((len(K['E']),3*n+1))
    for r,(a,b) in enumerate(K['E']): d=P[b]-P[a]; B[r,3*a:3*a+3]=-d; B[r,3*b:3*b+3]=d
    c=np.zeros(3*n+1); c[-1]=-1; z=linprog(c,A_ub=A,b_ub=np.zeros(len(A)),A_eq=B,b_eq=np.zeros(len(B)),bounds=[(-1,1)]*(3*n)+[(-1,1)],method='highs'); return (-z.fun,z.x[:-1].reshape(n,3)) if z.status==0 else (-9,None)
CFG=[()]   # all ways to put caps next to the middle one, up to the turn by two slots
_seen=set()
for k in range(1,4):
    for c in itertools.combinations([('E',s) for s in (1,3,5)]+[('T',s) for s in range(6)],k):
        used=[x for a,s in c for x in ([s] if a=='E' else [s,(s+1)%6])]
        if len(set(used))<len(used): continue
        o=min(tuple(sorted((a,(s+2*r)%6) for a,s in c)) for r in range(3)); m=min(tuple(sorted(((a,(-s-2*r)%6) if a=='E' else (a,(-s-1-2*r)%6)) for a,s in c)) for r in range(3)); key=min(o,m)
        if key not in _seen: _seen.add(key); CFG.append(key)
if __name__=='__main__':
    for c in CFG:
        try: K=patch(c); print(c,'corners',K['n'],'free angles',nfree(K),'extra edges',len(K['extra']),'caps',len(set(map(lambda q:tuple(sorted((q[0],)+q[1])),K['cap'].items()))))
        except AssertionError as e: print(c,'FAILED',repr(e))
