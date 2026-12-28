"""Run from the pinned pay/ directory. Pass the seven- and five-ray
executables, in that order. Read the actual checked-in rule tables."""
from pathlib import Path
from math import cos,sin,pi,sqrt,exp
from formula import term
import random,subprocess,tempfile,json,sys,os

B7,B5=map(os.path.abspath,sys.argv[1:])
rho=(3-sqrt(5))/2
c=json.loads(Path('rows.json').read_text())['c']
assert len(c)==533 and c[-2:]==[0,0]
print('nonzero transfers',sum(map(bool,c)))
# Active arc types, payer signs from V to W, V to E, W to E.
rule={'V':[(0,0,None),(1,1,0),(2,1-2*rho,1)],
      'W':[(0,1,None),(1,1-rho,2),(2,-1,0)],
      'E':[(0,1,None),(1,rho-1,2),(2,2*rho-1,1),(3,1-rho*rho,None)]}
def factor(k,e,i):return -1 if 108<=i<171 and (k=='E' or (k=='W' and e==0)) else 1
def get(k):
    f=Path('../../sheets/row_'+k+'.rule')
    raw=[line.split() for line in f.read_text().splitlines()]
    return f,{(int(d),int(i)):float(a) for t,d,i,a in (u for u in raw if u[0]=='M')}
mapping=list(range(74))+list(range(108,150))+list(range(74,86))+list(range(150,177))
rng=random.Random(72913)
samples=[]
for j in range(2400):
    g=exp(rng.uniform(-36,36))
    a=rng.uniform(-1,1)
    samples.append((min(g,1)*a,rng.uniform(-pi,pi),g))
data={k:get(k) for k in rule}
for k,entries in rule.items():
    src,D=data[k]
    diff=0
    for d,p,e in entries:
        if e is None:continue
        bound=sum(abs(D.get((d,j),0)-factor(k,e,i)*c[177*e+i]) for j,i in enumerate(mapping))
        diff=max(diff,bound)
    print(k,'largest per-ray L1 coefficient difference vs JSON',format(diff,'.4g'))
    assert diff<1e-9
    cases=[]
    for n,(t,theta,g) in enumerate(samples):
        d,p,e=entries[n%len(entries)]
        K,f=term(t,theta,g)
        score=K-1+p+sum(D.get((d,j),0)*f[i] for j,i in enumerate(mapping))
        if k=='V' and d==0:score=0
        cases.append((d,t,theta,g,min(score,score*min(1,g)**.25)))
    with tempfile.TemporaryDirectory() as folder:
        name=Path(folder)/'q'
        name.write_text(''.join('%d %.17g %.17g %.17g\n'%row[:4] for row in cases))
        out=subprocess.check_output([B5 if k=='V' else B7,'rule','.25','0','0',str(name)],
                                    env=dict(os.environ,RULE=str(src)),text=True)
    res=list(map(float,out.split()))
    assert len(res)==len(cases)
    errors=[r-v[-1] for r,v in zip(res,cases)]
    print(k,len(errors),'direct evaluation errors',min(errors),max(errors))
    assert min(errors)>-1e-8 and max(errors)<=1e-12
for (a,i),(b,j) in [(('V',1),('W',2)),(('V',2),('E',2)),(('W',1),('E',1))]:
    D,E=data[a][1],data[b][1]
    for l,idx in enumerate(mapping):
        assert D.get((i,l),0)==(1 if idx<108 or idx>=171 else -1)*E.get((j,l),0)
    error=0
    for t,theta,g in samples:
        K,f=term(t,theta,g)
        L,u=term(-t/g,theta,1/g)
        error=max(error,abs(K+L-2)+abs(sum(D.get((i,l),0)*f[m]+E.get((j,l),0)*u[m]
                                         for l,m in enumerate(mapping))))
    assert error<1e-12
    print(a+b,'max reversal error',error)

# Check the fold sign and the cosine product at both ends on generated shapes.
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def cross(x,y):return [x[(i+1)%3]*y[(i+2)%3]-x[(i+2)%3]*y[(i+1)%3] for i in range(3)]
def add(x,y,a=1,b=1):return [a*v+b*w for v,w in zip(x,y)]
h=sqrt(.75)
count=0
for _ in range(10000):
    p,q=rng.random()*pi/2,rng.random()*pi/2
    w=[.5,h*cos(p),h*sin(p)]
    t=[.25-.75*cos(q),-h*(1+cos(q))/2,h*sin(q)]
    z=dot(w,t)
    if z<=-.5:continue
    e=add(add(w,t),cross(w,t),.5/(1+z),-sqrt((z+.5)/(1-z))/(1+z))
    R=[[1,0,0],w,e,t,[.5,-h,0]]
    N=[cross(R[j],R[(j+1)%5]) for j in range(5)]
    if min(n[2] for n in N)<0:continue
    c=[dot(N[j-1],N[j])/.75 for j in range(5)]
    s=[dot(R[j],cross(N[j-1],N[j]))/.75 for j in range(5)]
    assert min(s[0],s[2],s[4])>=0
    assert max(abs(c[i]*c[j]-.5*s[i]*s[j]-N[k][2]/h)
               for i,j,k in [(0,1,1),(4,3,2)])<1e-12
    count+=1
assert count>500
print('admissible five-ray shape checks',count)
