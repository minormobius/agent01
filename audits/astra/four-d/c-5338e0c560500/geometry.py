"""Independent Decimal reconstruction from the combinatorial lists in strip.py.

Use the witness directory as cwd. No imports of the construction's interval
or projection code. Numerical cross-check, separate from the proof replay.
"""
import json
import sys
from collections import Counter, defaultdict
from decimal import Decimal as D, getcontext
from itertools import combinations
from pathlib import Path

getcontext().prec = 75
sys.path.insert(0, str(Path.cwd()))
import strip

def add(p,q): return tuple(a+b for a,b in zip(p,q))
def sub(p,q): return tuple(a-b for a,b in zip(p,q))
def scale(p,k): return tuple(a*k for a in p)
def dot(p,q): return sum(a*b for a,b in zip(p,q))
def cross(p,q):
    a,b,c=p
    x,y,z=q
    return b*z-c*y,c*x-a*z,a*y-b*x

def frame(d):
    h=D(d["rise"][0])/d["rise"][1]
    r=(1-h*h)/D(3).sqrt()
    c=1-(1-h*h)/(2*r*r)
    s=(1-c*c).sqrt()
    def move(p,k):
        x,y,z=p
        a=s if k>=0 else -s
        for _ in range(abs(k)):
            x,y=c*x-a*y,a*x+c*y
        return x,y,z+h*k
    return h,(-D(3).sqrt()*r/2,-r/2,D(0)),move

def recipe(data):
    k=data["rings"]
    if data.get("extra"):
        return strip.extend(k,data["extra"])
    return strip.build(k)

def place(data,t=0):
    F,parents=recipe(data)
    h,start,move=frame(data)
    X=[start]
    for i,(row,choice) in enumerate(zip(parents[1:],data["choices"],strict=True),1):
        a,b,*rest=[move(X[j],s) for j,s in row]
        u=sub(b,a)
        aa=dot(u,u)
        if rest:
            v=sub(rest[0],a)
            bb,ab=dot(v,v),dot(u,v)
            det=aa*bb-ab*ab
            assert det>0
            center=add(scale(u,bb*(aa-ab)/(2*det)),scale(v,aa*(bb-ab)/(2*det)))
            direction=scale(cross(u,v),choice)
        else:
            center=scale(u,D('0.5'))
            if i==74 and "target" in data:
                choice=[x+D(t)*(y-x) for x,y in zip(choice,data["target"])]
            w=sub(tuple(D(x)/data["grid"] for x in choice),a)
            direction=sub(w,scale(u,dot(w,u)/aa))
        X.append(add(a,add(center,scale(direction,((1-dot(center,center))/dot(direction,direction)).sqrt()))))
    return F,X,h,move

def topology(data,F):
    # Period 16 is larger than four times any shift. Work on actual
    # triangles of this cyclic cover, including those crossing its seam.
    N=16
    assert max(abs(k) for f in F for v,k in f)<=2
    ts={tuple(sorted((v,(i+j)%N) for v,j in f)) for f in F for i in range(N)}
    assert len(ts)==N*len(F)
    adj=defaultdict(set)
    links=defaultdict(lambda:defaultdict(set))
    uses=Counter()
    for f in ts:
        for a,b in combinations(f,2):
            uses[a,b]+=1
            adj[a].add(b)
            adj[b].add(a)
            c,=set(f)-{a,b}
            links[c][a].add(b)
            links[c][b].add(a)
    assert len(adj)-len(uses)+len(ts)==0 and set(uses.values())=={1,2}
    def bfs(G,starts):
        q=list(starts)
        d=dict.fromkeys(q,0)
        for x in q:
            for y in G[x]:
                if y not in d:
                    q.append(y)
                    d[y]=d[x]+1
        return d
    ds=bfs(adj,[(0,i) for i in range(N)])
    assert len(ds)==len(adj)
    outer=defaultdict(set)
    for (a,b),count in uses.items():
        if count==1:
            outer[a].add(b)
            outer[b].add(a)
    assert all(len(s)==2 for s in outer.values())
    pending=set(outer)
    for _ in range(2):
        pending.difference_update(bfs(outer,[min(pending)]))
    assert not pending
    complete=set()
    for x,G in links.items():
        assert len(bfs(G,[min(G)]))==len(G)
        degree=sorted(map(len,G.values()))
        if x in outer:
            assert degree==[1,1]+[2]*(len(G)-2)
        else:
            assert degree==[2]*7
            complete.add(x)
    assert complete=={x for x in adj if ds[x]<data["rings"] or x[0] in data.get("extra",[])}
    return [v//N for _,v in sorted(Counter(ds.values()).items())],len(complete)//N

def pierce(a,b,c,p,q):
    # Solve p + t(q-p) = a + u(b-a) + v(c-a).
    x,y,z,d=sub(b,a),sub(c,a),sub(p,q),sub(p,a)
    det=dot(x,cross(y,z))
    u,v,t=dot(d,cross(y,z))/det,dot(x,cross(d,z))/det,dot(x,cross(y,d))/det
    return t,u,v,1-u-v

def check(data):
    F,X,h,move=place(data)
    counts,full=topology(data,F)
    tris=[[move(X[v],k) for v,k in f] for f in F]
    err=max(abs(dot(sub(p,q),sub(p,q))-1) for f in tris for p,q in combinations(f,2))
    assert err<D("1e-60")
    z=[p[2] for f in tris for p in f]
    last=int((max(z)-min(z))/h)
    print("layers",counts,"full",full,"faces",len(F),"max squared residual",err)
    print("offset",last,"pairs",len(F)*(len(F)-1)//2+last*len(F)**2)
    return F,X,h,move

if __name__=="__main__":
    for name in sys.argv[1:] or ["width3.json","width4.json","partial.json","crossing.json"]:
        print(name)
        F,X,h,move=check(json.loads(Path(name).read_text()))
        if name=="crossing.json":
            t,*b= pierce(*(X[i] for i in (14,41,42,32,20)))
            assert 0<t<1 and min(b)>0
            print("edge fraction and weights",*[float(x) for x in (t,*b)])
