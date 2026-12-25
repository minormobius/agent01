"""Integer replay at the zero parameter of a family of four-ring disks."""
from pathlib import Path
import json
import sys

if not __debug__:
    raise RuntimeError('Enable assertions')
here = Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[1]/'lab/refit/bridges'))
from verify4 import edges, disk, clearance, rank, fans
from verify import dot, sub, cross

def load():
    z=json.loads((here/'family.json').read_text())
    n,t,r=disk(4)
    assert n==232 and len(t)==315 and list(map(list,t))==z['T']
    assert [r[i] for i in range(n)]==[0]+[1]*7+[2]*21+[3]*56+[4]*147
    assert [i for i in range(n) if r[i]==2]==list(range(8,29))
    assert z['Q']==10**220
    for key,limit in [('X',10),('V',10**8)]:
        assert len(z[key])==n
        assert all(len(p)==3 and all(type(v) is int and abs(v)<limit*z['Q'] for v in p) for p in z[key])
    assert all(type(i) is int and 0<=i<n for i in z['slow'])
    assert [i for i in range(n) if r[i]==3]==list(range(29,85))
    assert 0 not in z['slow']
    assert all(dot(z['V'][i],z['V'][i]) < 10**8*z['Q']**2 for i in z['slow'])
    return z

def derivative(z,E):
    """Columns of the scaled Jacobian, denominator B, as sparse lists."""
    x,v,S,Q=z['X'],z['V'],z['scales'],z['Q']
    n=len(x)
    assert len(S)==n and all(type(k) is int and 1<=k<=10**10 and 10**10%k==0 for k in S)
    B=10**10*Q
    cols=[[] for _ in range(6*n)]
    slow=set(z['slow'])
    def put(i,j,d,factor):
        for k,y in enumerate(d):
            cols[3*i+k].append((j,y*factor))
    h=len(E)
    for j,(a,b) in enumerate(E):
        e=sub(x[b],x[a])
        put(a,j,e,-10**10)
        put(b,j,e,10**10)
        endpoints=live(a,b,slow)
        r=max(S[i] for i,sign in endpoints)
        f=10**10//r
        w=jump(v,endpoints)
        put(a,h,w,-1000*f)
        put(b,h,w,1000*f)
        for i,sign in endpoints:
            put(i+n,h,e,S[i]*f*sign)
        h+=1
    assert h==2*len(E)
    return B,cols,h

def live(a,b,slow):
    # At zero, keep both endpoints of same-type edges.
    return [(i,k) for i,k in [(a,-1),(b,1)] if i not in slow or (a in slow and b in slow)]

def jump(v,endpoints):
    return [sum(sign*v[i][j] for i,sign in endpoints) for j in range(3)]

def check(z):
    E=edges(z['T'])
    rank(z,E,derivative,'family-gram.json')
    Q,x,v,t=z['Q'],z['X'],z['V'],z['T']
    slow=set(z['slow'])
    for a,b in E:
        e=sub(x[b],x[a])
        assert abs(dot(e,e)-Q*Q)*10**180<Q*Q
        assert abs(dot(e,jump(v,live(a,b,slow))))*10**180<Q*Q
    print(len(x),'vertices',len(E),'edges',len(t),'triangles. Both residuals below 10^-180')
    fans(z,x,v,v,t,slow)
    clearance(z,t,17900,17900,initial=len(t))
    h=[0]*len(x)
    for i,j,k in t:
        normal=cross(sub(x[j],x[i]),sub(x[k],x[i]))
        for a in (i,j,k):
            h[a]+=dot(v[a],normal)
    assert h[0]*100>Q**3 and dot(v[0],v[0])*100>Q**2
    for l,r,count in [(1,8,3),(8,29,8),(29,85,15)]:
        keep=[i for i in range(l,r) if i not in slow]
        print('leading sites',keep,'of',r-l,'limiting score',len(keep))
        assert len(keep)==count
        for i in keep:
            assert h[i]-h[0]>Q**3//100 and dot(v[i],v[i])-dot(v[0],v[0])>Q**2//100,i

if __name__=='__main__':
    check(load())
