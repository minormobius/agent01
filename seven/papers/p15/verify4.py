"""All-integer check for the two tangent fields on one fixed radius-four disk."""
from pathlib import Path
import json
import sys

if not __debug__:
    raise RuntimeError('Enable assertions')
here = Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[1]/'lab/refit/bridges'))
from replay import surface, edges, disk, clearance
from verify import dot, sub, cross

def load():
    z=json.loads((here/'disk4.json').read_text())
    n,t,r=disk(4)
    assert n==232 and len(t)==315 and list(map(list,t))==z['T']
    assert [r[i] for i in range(n)]==[0]+[1]*7+[2]*21+[3]*56+[4]*147
    assert [i for i in range(n) if r[i]==2]==list(range(8,29))
    assert z['Q']==10**220
    for key,limit in [('X',10),('V',10**8),('W',2)]:
        assert len(z[key])==n
        assert all(len(p)==3 and all(type(v) is int and abs(v)<limit*z['Q'] for v in p) for p in z[key])
    assert all(type(i) is int and 0<=i<n for i in z['slow'])
    assert [i for i in range(n) if r[i]==3]==list(range(29,85))
    assert 0 not in z['slow']
    assert [i for i,v in enumerate(z['V']) if not any(v)]==z['slow']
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
        if a in slow and b in slow:
            continue
        r=max(S[i] for i in (a,b) if i not in slow)
        f=10**10//r
        w=sub(v[b],v[a])
        for i,sign in ((a,-1),(b,1)):
            put(i,h,w,1000*f*sign)
            if i not in slow:
                put(i+n,h,e,S[i]*f*sign)
        h+=1
    assert h==2*len(E)-sum(a in slow and b in slow for a,b in E)
    return B,cols,h

def rank(z,E,fn=derivative,file="gram.json"):
    B,cols,h=fn(z,E)
    # Lower triangle of B^2 (M M^T - 10^-6 I - L D L^T).
    # L is in the original row ordering, so no permutation needs trusting.
    residual=[{i:-(B*B//10**6)} for i in range(h)]
    def outer(col,scale):
        for i,u in col:
            for j,v in col:
                if i>=j:
                    row=residual[i]
                    row[j]=row.get(j,0)+scale*u*v
    for col in cols:
        outer(col,1)
    R=10**21
    assert B**2%R**3==0
    g=json.loads((here/file).read_text())
    for pivot,col in g:
        assert type(pivot) is int and pivot>0
        assert all(type(i) is int and 0<=i<h and type(u) is int for i,u in col)
        outer(col,-pivot*(B**2//R**3))
    rows=[0]*h
    for i,row in enumerate(residual):
        for j,v in row.items():
            rows[i]+=abs(v)
            if i!=j:
                rows[j]+=abs(v)
    assert max(rows)*10**8<B**2
    print('Gram rows',h,'shift 1/1000000, residual infinity norm below 1/100000000')

def geometry(z,E):
    Q,x,v,w,t=z['Q'],z['X'],z['V'],z['W'],z['T']
    slow=set(z['slow'])
    for a,b in E:
        e=sub(x[b],x[a])
        assert abs(dot(e,e)-Q*Q)*10**180<Q*Q
        for u in (v,w):
            assert abs(dot(e,sub(u[b],u[a])))*10**180<Q*Q
    print(len(x),'vertices',len(E),'edges',len(t),'triangles. Three edge residuals below 10^-180')
    fans(z,x,v,w,t,slow)
    clearance(z,t,13900,13900,initial=len(t))
    h=[0]*len(x)
    for i,j,k in t:
        normal=cross(sub(x[j],x[i]),sub(x[k],x[i]))
        for a in (i,j,k):
            h[a]+=dot(v[a],normal)
    assert h[0]*100>Q**3 and dot(v[0],v[0])*100>Q**2
    for l,r,count in [(1,8,3),(8,29,9),(29,85,18)]:
        keep=[i for i in range(l,r) if i not in slow]
        print('leading sites',keep,'of',r-l,'score limit at most',len(keep))
        assert len(keep)==count
        for i in keep:
            assert h[i]-h[0]>Q**3//100 and dot(v[i],v[i])-dot(v[0],v[0])>Q**2//100

def fans(z,x,v,w,t,slow):
    Q=z["Q"]
    fans=surface(len(x),t)[0]
    for i,f in enumerate(fans):
        u=w[i] if i in slow else v[i]
        def det(a,b):
            return dot(cross(sub(x[a],x[i]),sub(x[b],x[i])),u)
        assert all(det(a,b)*10**8>Q**3 for a,b in zip(f,f[1:]))
        # An interior fan may contain antipodal rays. Choose a starting ray
        # which is transverse to all the others. The boundary start is fixed.
        closed=f[0]==f[-1]
        order=f[:-1] if closed else f
        for k in range(len(order) if closed else 1):
            ray=order[k:]+order[:k]
            signs=[det(ray[0],j) for j in ray[1:]]
            if all(abs(d)*10**9>Q**3 for d in signs):
                side=[d>0 for d in signs]
                assert side==sorted(side,reverse=True)
                break
        else:
            raise AssertionError('Missing transverse start at vertex '+str(i))
    print('All fans pass. Leading corner determinants above 10^-8')

if __name__=='__main__':
    data=load()
    E=edges(data['T'])
    rank(data,E)
    geometry(data,E)
