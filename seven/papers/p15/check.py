"""Integer certificates for all one-sided tangents on the two four-ring geometries."""
from verify4 import dot,sub,cross,edges,load,rank,geometry
import json
from pathlib import Path
G,D=10**30,10**15
here=Path(__file__).resolve().parent

def duals(z,outer=False):
    rows=json.loads((here/('rays.json' if outer else 'duals.json')).read_text())
    x=[[p*G//z['Q'] for p in v] for v in z['X']]
    stars=[[] for _ in x]
    for i,j,k in z['T']:
        normal=cross(sub(x[j],x[i]),sub(x[k],x[i]))
        for v in (i,j,k):
            stars[v].append(normal)
    E=edges(z['T'])
    for i in range(85):
        assert len(stars[i])==7
        cols=list(zip(*stars[i]))
        cut=(49 if outer else 81) if i==0 else 16
        m=[[dot(a,b)-(j==k)*cut*G**4//100 for j,a in enumerate(cols)]
           for k,b in enumerate(cols)]
        assert m[0][0]>0 and m[0][0]*m[1][1]>m[0][1]**2
        assert dot(m[0],cross(m[1],m[2]))>0
    if outer:
        keep=sorted(map(int,rows))
        assert len(keep)==len(set(keep))==39 and all(85<=j<232 for j in keep)
    else:
        keep=sorted(set(range(29,85))-set(z['slow']))
        assert len(keep)==18 and set(rows)=={str(j) for j in keep}
    worst=0
    for j in keep:
        if outer:
            i,sign,ids,eps,coeff=rows[str(j)]
            assert type(i) is int and 29<=i<85 and i in ids and (i,j) in E
            assert type(sign) is int and abs(sign)==1
        else:
            q,ids,eps,coeff=rows[str(j)]
            assert q==9000000 and type(q) is int and j in ids
        assert type(eps) is int and eps in (10**8,10**9)
        assert ids==sorted(set(ids)) and all(type(i) is int and 0<=i<85 for i in ids)
        assert 0 in ids and all(type(a) is int and abs(a)<=D*10**6 for a in coeff)
        r={a:[0,0,0] for a in ids}
        it=iter(coeff)
        for a,b in E:
            if a in r and b in r:
                y=next(it)*G
                for h,e in enumerate(sub(x[b],x[a])):
                    r[a][h]-=y*e
                    r[b][h]+=y*e
        if outer:
            for h,e in enumerate(sub(x[j],x[i])):
                r[i][h]-=sign*D*G*e
        for a in ids:
            target=(-2*D*(a==0) if outer else D*((a==j)-9*(a==0)))-eps
            for n in stars[a]:
                beta=next(it)
                assert beta>=0
                for h in range(3):
                    r[a][h]+=(beta-target)*n[h]
            error=max(map(abs,r[a]))
            assert error*10**9<2*D*G**2,(j,a,error)
            worst=max(worst,(error+G**2-1)//G**2)
        assert next(it,None) is None
    print('maximum grid residual in units of 10^-15, rounded up',worst)
    print('forced sites',keep)
    print('lower bound 39 in Euclidean distance on ring four' if outer else
          'lower bound 18 in both metrics for every positive power')

if __name__=='__main__':
    z=load()
    E=edges(z['T'])
    rank(z,E)
    geometry(z,E)
    duals(z)
    import family
    family_data=family.load()
    family.check(family_data)
    duals(family_data,outer=True)
