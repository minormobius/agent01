"""Checks Codex's removal of the triple-fold assumption (its screw/triples.md), with layers.py, which shares no code with its replay.
1. Every drawing of two disjoint copies along the walk A B A B A C D, with the strands of each copy in monotone order: which edges can change?
2. Metric facts, on random thin fans: are the strands of an embedded thin fan always monotone, and can four folds in a row be shut in a closed link of seven?
   python triple_test.py [seconds]"""
import sys,time,itertools,numpy as np
from layers import graphs,pairs
ends=set()
for name,n,rot in graphs():
    if n!=3 or name not in ('3-loop, arm in','3-loop, arm out'): continue
    w=(0,'x',0,'x',0,1,2); e=frozenset((0,'x')); allp=set(); mono=set()
    for left,a in pairs(w,rot):
        ch=tuple(i for i in range(7) if left[i-1]!=left[i]); allp.add(ch); q=[i for _,i in a[e]]
        if q in ([0,1,2,3],[3,2,1,0]): mono.add(ch)
    print(name,'| changes at folds (1,2,3 = the triple), any drawing:',sorted(allp),'| copy A monotone:',sorted(mono)); assert all(not c or 2 in c for c in mono); ends|=mono
# geometry. Unit vectors p_0..p_k, neighbours 60 degrees apart, folding back on each other: turn angles small, of either sign.
r=np.random.default_rng(1); T=float(sys.argv[1]) if len(sys.argv)>1 else 20; c,s=.5,.75**.5
def fan(turns):   # start on the equator; each turn is the signed angle between the arc back and the arc on
    P=[np.array([1.,0,0]),np.array([c,s,0])]
    for t in turns: b,a=P[-1],P[-2]; x=a-b*(a@b); x/=np.linalg.norm(x); y=np.cross(b,x); P.append(c*b+s*(np.cos(t)*x+np.sin(t)*y))
    return np.array(P)
def cross(a,b,u,v):
    f=np.cross(a,b); g=np.cross(u,v); return (f@u)*(f@v)<0 and (g@a)*(g@b)<0 and (a+b)@(u+v)>0
def simple(P,closed=False):
    k=len(P)-(0 if closed else 1); n=len(P); A=[(P[i],P[(i+1)%n]) for i in range(k)]
    return not any(cross(*A[i],*A[j]) for i in range(k) for j in range(i+2,k) if not(closed and i==0 and j==k-1))
def monotone(P):  # where the arcs cross the middle meridian of the first arc
    m=P[0]+P[1]; z=[]
    for a,b in zip(P,P[1:]): u=b-a; t=-(a@(P[1]-P[0]))/(u@(P[1]-P[0])); q=a+t*u; z.append(q[2]/(q@m))
    d=np.diff(z); return (d>0).all() or (d<0).all()
cnt={3:[0,0],4:[0,0]}; close=[0,0]; t0=time.time()
while time.time()-t0<T:
    for k in (3,4):
        P=fan(r.choice([-1,1],k-1)*np.exp(r.uniform(-7,-2,k-1)))
        if simple(P): cnt[k][0]+=1; cnt[k][1]+=not monotone(P)
    P=fan(r.choice([-1,1])*np.array([(-1)**i for i in range(4)])*np.exp(r.uniform(-7,-2,4))); a,b=P[-1],P[0]   # five arcs, then close with one more vertex: only seven arcs in all
    if simple(P):
        m=(a+b)*.5/(1+a@b); q=1-m@m; nn=np.cross(a,b); nn/=np.linalg.norm(nn)
        for g in (1,-1): close[0]+=1; close[1]+=simple(np.vstack([P,m+g*np.sqrt(q)*nn]),True)
print('thin fans without crossing, and how many are not monotone: three arcs',cnt[3],' four arcs',cnt[4]); print('five arcs on one, closed to a link of seven: tried',close[0],'without crossing',close[1]); assert cnt[3][1]==cnt[4][1]==close[1]==0
