"""From the screw directory, run python3 -B /path/to/independent.py.
Only the JSON seeds are used. High precision numerical cross-check, not intervals."""
import json
from itertools import combinations
from pathlib import Path
import mpmath as m

m.mp.dps=85
def dot(a,b):return m.fdot(a,b)
def cross(a,b):return m.matrix([a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3] for i in range(3)])
def unit(x):return x/m.norm(x)
def triple(x):return m.matrix(x)/10**15
def fmt(x):return m.nstr(x,12)
def seq(x):return ' '.join(map(fmt,x))
def solve(rows,b):return m.lu_solve(m.matrix([list(x) for x in rows]),m.matrix(b))
h=m.sqrt(3)/2
rho=(3-m.sqrt(5))/2
base=m.sqrt(5)-7
tol=m.mpf('1e-58')
V,W,E,A,B,X,Y,Z=[(lambda i,a=a:a+i%3) for a in [0,3,6,9,12,21,18,15]]
W=lambda i:(5,3,4)[i%3]
# Derive the triangles from the integer-index strip. Orient by edge propagation.
faces=set()
for i in range(3):
    for tri in [(V(i),V(i+1),V(i+2)),(V(i),V(i+2),W(i)),(V(i),W(i),E(i)),
                (V(i),E(i),W(i-2)),(E(i),W(i-2),A(i)),(E(i),A(i),X(i)),
                (E(i),X(i),Y(i)),(E(i),Y(i),B(i)),(E(i),B(i),W(i)),
                (W(i),B(i),Z(i)),(W(i),Z(i),A(i+2))]:
        faces.add(tuple(sorted(tri)))
edges=sorted({e for t in faces for e in combinations(t,2)})
old=[[a for a,b in edges if b==i] for i in range(24)]
assert (len(faces),len(edges))==(31,54)
rays=[{} for _ in old]
directed=set()
while faces:
    i,j,k=next(t for t in sorted(faces) if not directed or any(
        (a,b) in directed or (b,a) in directed for a,b in combinations(t,2)))
    faces.remove((i,j,k))
    if any(e in directed for e in [(i,j),(j,k),(k,i)]):j,k=k,j
    for a,b,c in [(i,j,k),(j,k,i),(k,i,j)]:
        assert (a,b) not in directed
        directed.add((a,b))
        rays[a][b]=c
for i in range(9):
    q=set()
    j=min(rays[i])
    while j not in q:q.add(j);j=rays[i][j]
    assert j==min(q) and q==set(rays[i]) and len(q)==(5 if i<3 else 7)

def points(data):
    p=[m.zeros(3,1),m.matrix([1,0,0]),m.matrix([m.mpf('.5'),h,0])]
    for i,hint in enumerate(data['points'],3):
        a=p[old[i][0]]
        cols=[p[j]-a for j in old[i][1:]]
        # Gram system for the minimum-norm point in the radical planes.
        G=m.matrix([[dot(x,y) for x in cols] for y in cols])
        c=m.lu_solve(G,m.matrix([dot(x,x)/2 for x in cols]))
        foot=sum((x*r for x,r in zip(cols,c)),m.zeros(3,1))
        if len(cols)==2:n=unit(cross(*cols))*hint
        else:
            y=triple(hint)-a
            n=unit(y-cols[0]*(dot(y,cols[0])/G[0,0]))
        p.append(a+foot+n*m.sqrt(1-dot(foot,foot)))
    assert max(abs(m.norm(p[i]-p[j])-1) for i,j in edges)<tol
    return p

def field(p,rates,kind):
    guesses=list(map(triple,rates))
    x,y=guesses[0][:2]
    if kind=='still':x,y,z=cross(p[6],p[3])/h
    w=guesses[1][1]-y
    if kind=='lift':x=y=w=m.mpf(0)
    v=[m.matrix([x-w*p[j][1],y+w*p[j][0],guesses[j][2]]) for j in range(3)]+[None]*21
    if kind=='still':
        v[0][2]=z
        v[3]=v[6]=m.zeros(3,1)
        a=p[1]-p[3]
        v[1][2]=-(v[1][0]*a[0]+v[1][1]*a[1])/a[2]
    for i in range(3,24):
        if v[i] is not None:continue
        prev=[0,2,6] if i==5 and kind=='still' else old[i]
        rows=[p[i]-p[j] for j in prev]
        rhs=[dot(a,v[j]) for a,j in zip(rows,prev)]
        if len(prev)==2:
            rows.append(unit(cross(*rows)))
            rhs.append(dot(rows[2],guesses[i]))
        v[i]=solve(rows,rhs)
    assert max(abs(dot(p[i]-p[j],v[i]-v[j])) for i,j in edges)<tol
    return v

def support(p,v):
    products=[dot(v[i],cross(p[j]-p[i],p[k]-p[i])) for i in range(24)
              for j,k in rays[i].items()]
    assert len(products)==93 and min(products)>0
    return min(products)

def kernel(t,g,theta):
    a=abs(t)/min(1,g)
    w=abs(t)/m.sqrt(g)
    l=m.log(g)
    P=9182*m.tanh(l/2)-482*m.tanh(l)+313*m.tanh(3*l)
    P+=a*(4732*m.tanh(l/4)-643*m.tanh(l))-4292*a**2*m.tanh(3*l)
    R=-10686*w**(m.mpf(19)/12)+1436*w**4+1648*a+520*a**3
    R-=(14783*m.sech(l)*a+(11094+4933*m.sech(l/4))*a*a)/m.pi
    return 1+(P+m.sign(t)*theta*R)/10000

def analyze(label,p,v):
    a=[m.norm(y)**m.mpf('.25') for y in v]
    K={}
    for i in range(9):
        u=unit(v[i])
        turn=0
        for j,k in rays[i].items():
            x,y=p[j]-p[i],p[k]-p[i]
            turn+=m.atan2(dot(cross(x,y),u),dot(cross(x,u),cross(y,u)))
            if i<3 and j<3:continue
            prev=next(r for r,s in rays[i].items() if s==j)
            # Measure the fold directly from the two transverse rays.
            b,c=[unit(p[r]-p[i]-x*dot(x,p[r]-p[i])) for r in [prev,k]]
            theta=m.atan2(-dot(x,cross(b,c)),-dot(b,c))
            t=dot(x,u)
            g=m.norm(v[j])/m.norm(v[i])
            K[i,j]=kernel(t,g,theta)
        assert abs(turn-2*m.pi)<tol
    err=max(abs(t+K[j,i]-2) for (i,j),t in K.items() if (j,i) in K)
    assert err<m.mpf('1e-31')
    def z(i,j,b=a):return min(1,b[j]/b[i])
    def row(i):
        lo=raw=sat=hi=base
        for j in rays[i]:
            k=K[i,j] if (i,j) in K else m.mpf(2)
            t=k*z(i,j)
            lo+=min(t,k);raw+=t;sat+=k;hi+=max(t,k)
        return lo,raw,sat,hi
    R=list(map(row,range(9)))
    assert min(q[0] for q in R[3:])>0
    def total(i,cap):
        b=[min(x,cap) for x in a]
        spine=don=m.mpf(0)
        for j in [W(i),W(i-2),E(i)]:
            tip=base+sum(z(j,k,b)*K[j,k] for k in rays[j])
            don+=z(i,j,b)*tip/(2 if j<6 else 1)
            spine+=z(i,j,b)*(K[i,j]+(rho*(1-z(j,E(i),b)) if j<6 else -2*rho))
        return spine,spine+don
    classic=[R[i][0]+sum(z(i,j)*R[j][0]/(2 if j<6 else 1) for j in rays[i] if j>=3)
             for i in range(3)]
    print(label,'min support',fmt(support(p,v)),'reversal error',fmt(err))
    targets={'A':[3,4,5],'W':[3],'E':[1,7],'X':[6],'S':[0,3,5,6]}
    for j in targets[label]:print(j,seq(R[j]))
    print('old combined',seq(classic))
    # Include three interior points of each cap interval in addition to all endpoints.
    caps=sorted(a)
    extra=[(i*x+(4-i)*y)/4 for x,y in zip(caps,caps[1:]) for i in (1,2,3)]
    lower=[]
    for i in range(3):
        u=min(total(i,r)[1] for r in caps)
        assert all(total(i,r)[1]>=u-tol for r in extra)
        lower.append(u)
    print('revised all-cap minima',seq(lower))
    if label=='S':
        print('revised V0 raw',seq(total(0,max(caps))),'saturated',seq(total(0,min(caps))))
        print('ratios W3 E6 W5',seq(m.norm(v[j])/m.norm(v[0]) for j in [3,6,5]))
    return classic[0]

for label,data in json.loads(Path('thin_tips.json').read_text()).items():
    p=points(data)
    v=field(p,data['rates'],'general' if 'vertical' in data else 'lift')
    assert analyze(label,p,v)>3.4
    if 'vertical' in data:print(label,'extra lift support',fmt(support(p,field(p,data['vertical'],'lift'))))
data=json.loads(Path('two_still.json').read_text())
p=points(data)
y=field(p,data['rates'],'still')
q=field(p,data['vertical'],'lift')
assert support(p,q)>0
for k in [16,40]:
    print('epsilon 1e-'+str(k))
    val=analyze('S',p,[u+v*m.mpf(10)**(-k) for u,v in zip(y,q)])
    assert int(1e6*val)==(437324 if k==16 else 436167)
