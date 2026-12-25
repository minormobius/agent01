"""Check the transfers on actual cyclic layers. See the paper for the infinite word argument."""
from collections import Counter,defaultdict
from fractions import Fraction as F
from pathlib import Path
import sys
if not __debug__:
    raise RuntimeError("Enable assertions")
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'p3'))
from disk import disk

n,faces,r=disk(10)
nb=[set() for _ in range(n)]
for i,j,k in faces:
    for a,b in ((i,j),(j,k),(k,i)):
        nb[a].add(b)
        nb[b].add(a)
pa=[{j for j in row if r[j]<r[i]} for i,row in enumerate(nb)]
kind=['PQRS'[2*(len(p)-1)+int(any(len(pa[j])==2 for j in p))] for p in pa]
def peers(i):
    return set.union(*(nb[j] for j in nb[i]))-nb[i]-{i}
def check(height):
    lower={i for i in range(n) if r[i]==height-1}
    upper={i for i in range(n) if r[i]==height}
    p=[min(lower)]
    while len(p)<len(lower):
        p.append(min((nb[p[-1]]&lower)-set(p[-2:])))
    assert set(p)==lower and p[-1] in nb[p[0]]
    def P(k):
        return p[k%len(p)]
    b=[(nb[a]&nb[c]&upper).pop() for a,c in zip(p,p[1:]+p[:1])]
    assert set(b)=={i for i in upper if kind[i] in 'RS'}
    def B(k):
        return b[k%len(b)]
    start=[k for k,i in enumerate(b) if kind[i]=='R']
    runs=[j-i-1 for i,j in zip(start,start[1:]+[len(b)+start[0]])]
    assert set(runs)=={2,4}
    m=len(runs)
    # On a finite cycle use its own long frequency to close the recurrence.
    f=F(runs.count(4),m)
    x=(1+3*f)/(5+3*f)
    V,T,h=1-x,1+x,(3*x-1)/2
    Y=[2-4*x if j==2 else 5-7*x for j in runs]
    L=[0]
    for y in Y:
        L.append(L[-1]+T-y)
    assert L.pop()==0
    q=[y for y,k in zip(L,runs) if k==2]
    shift=(2-4*x-min(q)-max(q))/2
    L=[y+shift for y in L]
    R=[y-a for a,y in zip(L,Y)]
    total={}
    flow=defaultdict(int)
    def send(i,j,c):
        assert j in peers(i)
        flow[i,j]+=c
        flow[j,i]-=c
        total[i]-=c
        total[j]+=c
    for i in upper|lower:
        z=peers(i)
        counts=Counter(r[j]-r[i] for j in z)
        assert tuple(counts[k] for k in (-2,-1,0))==dict(P=(1,2,2),Q=(2,2,2),R=(1,2,4),S=(2,2,3))[kind[i]]
        total[i]=2*(counts[-2]+counts[-1])+counts[0]
    for layer in [upper,lower]:
        for i in layer:
            if kind[i]=='P':
                continue
            targets=[j for j in peers(i)&layer if kind[j]=='P']
            assert len(targets)==(1 if kind[i]=='S' else 2)
            for j in targets:
                send(i,j,V/2 if kind[i]=='Q' else 1)
    for i,(k,num) in enumerate(zip(start,runs)):
        if num==2:
            assert runs[i-1]==runs[(i+1)%m]==4
            a,c=P(k+1),P(k+3)
            assert kind[a]==kind[c]=='P'
            d,e=V-L[i],V-R[i]
            assert 0<=d<=1 and 0<=e<=1 and d+e==2*x
            send(B(k-1),a,d)
            send(B(k+4),c,e)
            send(a,c,d-x)
            R[i-1]-=d
            L[(i+1)%m]-=e
            L[i]=R[i]=V
        else:
            send(B(k+2),P(k+1),h)
            send(B(k+3),P(k+5),h)
    for i,(k,num) in enumerate(zip(start,runs)):
        assert L[i]+R[i-1]==T
        send(B(k+1),B(k),L[i])
        send(B(k+num),B(k+num+1),R[i])
        for j in range(1,num):
            send(B(k+j),B(k+j+1),total[B(k+j)]-(9+x))
    assert all(0<=1+((r[i]>r[j])-(r[i]<r[j]))-c<=2 for (i,j),c in flow.items())
    assert all(total[i]==9+x for i in b)
    assert all(total[i]==9+x for i in lower if kind[i] in 'PQ')
    print('layers',height-1,height,'short',runs.count(2),'long',runs.count(4),'cyclic charge',9+x)
    inside={i for i in range(n) if r[i]<height}|set(b)
    twice=sum(len(peers(i)&inside) for i in inside)
    print('vertices',len(inside),'twice internal pairs',twice,'mean',F(twice,len(inside)))
for height in range(5,9):
    check(height)
