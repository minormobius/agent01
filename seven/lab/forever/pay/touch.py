"""How crowded can pleats be on {3,7}? Greedy/random packing of zigzag lines on a ball: share of corners on lines, corners off the lines and how many lines each borders, pleat corners all of whose outer neighbours are on lines."""
import random,sys
from collections import Counter,defaultdict
def ball(R):
    nb=[[]]; # ordered neighbour cycles, grown corner by corner
    adj=defaultdict(dict) # adj[v][a]=b : face (v,a,b)
    def face(a,b,c):
        for x,y,z in ((a,b,c),(b,c,a),(c,a,b)): assert y not in adj[x]; adj[x][y]=z
    face(0,1,2); n=3; q=[0,1,2]; d={0:0,1:0,2:0}; i=0
    while i<len(q):
        v=q[i]; i+=1
        if d[v]>=R: continue
        while True:
            m=adj[v]; vals=set(m.values()); st=[a for a in m if a not in vals]
            if not st: break
            s=st[0]; e=s
            while e in m: e=m[e]
            if len(m)==6: face(v,e,s)
            else:
                face(v,e,n); d[n]=d[v]+1; q.append(n); n+=1
    return {v:dict(adj[v]) for v in d},d
A,d=ball(int(sys.argv[1])); full={v for v in A if len(A[v])==7 and len(set(A[v].values()))==7}
def nxt(p,v,side):  # zigzag: from edge p->v, turn to the neighbour next after p on the given side
    m=A[v]
    if side: return m.get(p)
    return next((a for a in m if m[a]==p),None)
def line(u,v,side):
    out=[u,v]
    for rev in (0,1):
        p,q=(u,v) if not rev else (v,u); s=side
        while True:
            x=nxt(p,q,s); 
            if x is None or x in out: break
            out.append(x) if not rev else out.insert(0,x); p,q=q,x; s=not s
    return out
E0=[(u,v) for u in A for v in A[u] if u<v]; best={}
for seed in range(int(sys.argv[2])):
    random.seed(seed); es=E0[:]; random.shuffle(es); es.sort(key=lambda e:d[e[0]]+d[e[1]]+random.random()*(seed%4)); L={}; k=0
    for u,v in es:
        if u in L or v in L: continue
        for s in random.sample((True,False),2):
            l=line(u,v,s)
            if not any(x in L for x in l):
                for x in l: L[x]=k
                k+=1; break
    I=[v for v in full if d[v]<=int(sys.argv[1])-2]; on=[v for v in I if v in L]; off=[v for v in I if v not in L]; c=Counter(len({L[x] for x in A[v] if x in L}) for v in off); o=Counter(sum(1 for x in A[v] if x in L and L[x]!=L[v]) for v in on)
    r=len(on)/len(I); best[r]=(len(I),c,o,k)
for r in (max(best),min(best)): n,c,o,k=best[r]; print('inner corners',n,'share on lines %.3f'%r,'lines',k,'| corners off the lines by number of lines they border',sorted(c.items()),'| line corners by outer neighbours on other lines',sorted(o.items()))
