"""Independent potentials via synchronous shortest paths. No owner imports."""
from itertools import product
from fractions import Fraction as F

# Spelling is (spine, private, incoming W, outgoing W).
def alphabet():
    for v,e,l,r in product((0,1), repeat=4):
        if v<=l+r: yield v,e,l,r
def force(x,k):
    return x[0] and x[1]*x[k]==0
def compatible(x,y,d):
    # toward +1: outgoing W is on that ray. Toward +2: incoming W.
    return force(x,4-d)+force(y,1+d)<=x[0]*y[0]
def potential(states,trans):
    assert len(set(states))==len(states)
    h=dict.fromkeys(states,0)
    for i in range(len(h)):
        prev=h.copy()
        for x,y,t in trans:h[y]=min(h[y],prev[x]+t)
        if h==prev:break
    assert all(h[y]-h[x]<=t for x,y,t in trans)
    print(len(h),'vertices',len(trans),'edges, synchronous rounds',i+1,'range',min(h.values()),max(h.values()))
    return h

letters=list(alphabet())
def append(r,b):
    return min(7,r+1)*b
def move(pair,z):
    (x,r),(y,s),m=pair
    if x[3]!=z[2] or not compatible(y,z,1) or not compatible(x,z,2):return
    v,e,l,w=z
    after_e=append(r,e)
    fee=(1-e)*(r>=3)+(1-w)*(after_e==4 or (after_e==6 and m!=0))
    assert fee in (0,1)
    return ((y,s),(z,append(after_e,w)),(m+1)%3), 9*(e+w+fee)-14*v
suffix=[(q,r) for q in letters for r in range(8) if int(bool(r))==q[3]]
states=[(p,q,m) for p,q in product(suffix,repeat=2) if compatible(p[0],q[0],1) for m in range(3)]
edges=[]
for s,x in product(states,letters):
    v=move(s,x)
    if v:edges.append((s,*v))
assert (len(states),len(edges))==(6828,27261)
h=potential(states,edges)
assert len({h[((0,0,0,0),0),((0,0,0,0),0),m] for m in range(3)})==1
pairs=[(x,y) for x,y in product(letters,repeat=2) if x[3]==y[2] and compatible(x,y,2)]
def mark(x,y):return int(all(x[1:]) and not all(y[1:]))
assert (len(letters),len(pairs))==(14,58)
for a,b,c in [(3,3,5),(1,2,2)]:
    p=potential(letters,[(x,y,a*(y[1]+y[3])+b*mark(x,y)-c*y[0]) for x,y in pairs])
    assert all(p[x]==0 for x in letters if not x[0])

for E,W in [('110111101','110110110'),('011','101')]:
    n=len(E)
    x=[(1,int(E[i]),int(W[i-2]),int(W[i])) for i in range(n)]
    assert all((x[i-2],x[i]) in pairs and compatible(x[i-1],x[i],1) for i in range(n))
    s=((x[-2],0),(x[-1],0),0)
    for letter in x*6:s=move(s,letter)[0]
    start=s
    charged=[]
    for i,letter in enumerate(x):
        s,t=move(s,letter)
        if t>9*(letter[1]+letter[3])-14:charged.append(i)
    assert s==start
    cnt=sum(e+w for v,e,l,w in x)
    k=sum(mark(x[i-2],x[i]) for i in range(n))
    print('period',n,'first rim',cnt,'suffix marks',charged,'one per run',cnt+k,'two per run',cnt+2*k)
    if n==9: assert charged==[2] and cnt+k==16 and cnt+2*k==19

# Scalar bounds in five §3, maximum delta controls each normalized error.
for d in (F(1,40),F(1,100)):
    b=d*d
    diff=F(3,2)*b/(1-b)
    assert 1-(F(1,2)+diff)**2>F(86,100)**2
    assert diff/F(86,100)<2*b
    assert 8*b<F(1,10) # less than pi/3 at m=4
    assert 4+49*b<F(21,10)**2
    assert F(512,1000)*13-121*b>4
    print('step, transverse, opposite, sign cutoffs pass at',d)
