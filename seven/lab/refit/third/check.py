"""Check the 56 independent lower bounds at the center of Paper 14's disk."""
from pathlib import Path
import sys
import json
if not __debug__:
    raise RuntimeError('Enable assertions')
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[2]/'papers/p14'))
from verify5 import load,rank,geometry,edges,dot,cross,sub
G,D=10**30,10**12

def check(data):
    rows=json.loads((here/'duals.json').read_text())
    assert len(rows)==56
    x=[[p*G//data['Q'] for p in v] for v in data['X']]
    stars=[[] for _ in x]
    for i,j,k in data['T']:
        normal=cross(sub(x[j],x[i]),sub(x[k],x[i]))
        for v in (i,j,k):
            stars[v].append(normal)
    E=edges(data['T'])
    for i in range(232):
        assert len(stars[i])==7
        cols=list(zip(*stars[i]))
        m=[[dot(a,b)-(j==k)*9*G**4//100 for j,a in enumerate(cols)]
           for k,b in enumerate(cols)]
        assert m[0][0]>0 and m[0][0]*m[1][1]>m[0][1]**2
        assert dot(m[0],cross(m[1],m[2]))>0
    count=0
    worst=0
    good=[]
    for j,row in enumerate(rows,29):
        if row==[0]:
            continue
        q,ids,eps,coeff=row
        assert type(q) is int and q==10**6
        assert type(eps) is int and eps in (10**5,10**6)
        assert ids==sorted(set(ids)) and all(type(i) is int and 0<=i<232 for i in ids)
        assert 0 in ids and j in ids and all(type(a) is int and abs(a)<=D*10**6 for a in coeff)
        r={a:[0,0,0] for a in ids}
        it=iter(coeff)
        for a,b in E:
            if a in r and b in r:
                y=next(it)*G
                for h,e in enumerate(sub(x[b],x[a])):
                    r[a][h]-=y*e
                    r[b][h]+=y*e
        for a in ids:
            target=D*((a==j)-(a==0))-eps
            for n in stars[a]:
                beta=next(it)
                assert beta>=0
                for h in range(3):
                    r[a][h]+=(beta-target)*n[h]
            error=max(map(abs,r[a]))
            assert error*10**9<2*D*G**2,(j,a,error)
            worst=max(worst,(error+G**2-1)//G**2)
        assert next(it,None) is None
        count+=1
        good.append(j)
    print('maximum coefficient error in trillionths, rounded up',worst)
    print('forced sites',good)
    assert count>=23
    print('projected score at least',count,'at every positive power')

if __name__=='__main__':
    data=load()
    E=edges(data['T'])
    rank(data,E)
    geometry(data,E)
    check(data)
