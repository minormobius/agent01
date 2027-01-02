"""Interval checks of common supports and analytic derivatives of all tilted tests."""
from model import *

def strict(eq,rows):
    # The level subspace is known. Project a numerical proposal onto it
    # algebraically, using intervals to check the strict inequalities.
    if not rows:
        return
    if len(eq)==2:
        n=cross(*eq)
        if dot(n,rows[0])<0:
            n=mul(-1,n)
    else:
        def vals(x):
            return [float(z) for z in x]
        lp=linprog([0,0,0,-1],A_ub=[vals(v)+[1] for v in rows],b_ub=[0]*len(rows),
                   A_eq=[vals(v)+[0] for v in eq] or None,b_eq=[0]*len(eq) or None,
                   bounds=[(-1,1)]*3+[(None,None)],method='highs')
        assert lp.success
        n=tuple(arb(-v) for v in lp.x[:3])
        if eq:
            u,=eq
            n=sub(mul(dot(u,u),n),mul(dot(n,u),u))
    assert all(dot(n,v).contains(0) for v in eq)
    assert all(dot(n,v)>0 for v in rows)


def special(f,g,clear,mixed):
    front='ACz AIZ AVI AZC BCY ByC CWY CZW Cyz'.split()
    if g=='AzM' and f in 'ACz AIZ AZC AzM Cyz'.split():
        return 'AzM'
    if g=='CWY' and f in (front if not clear else ['BCY','CWY']+['CZW']*mixed):
        return 'CWY'
    if g=='CZW' and f in front and mixed and not clear:
        return 'CZW'
    if g=='AMj' and f in ('AzM','AMj'):
        return 'AMj'
    if f=='AMj' and g in ('AjV','BNy','BxN','Bxj'):
        return 'down'
    if f=='BYX' and g=='CWY':
        return 'up'
    if f=='Bxj' and g in ('BxN','BNy'):
        return 'BxN'


def weak_axis(kind):
    if kind=='down':
        return (0,0,-1)
    if kind=='up':
        return (0,1,1)
    return mul(1 if kind in ['AzM','AMj'] else -1,normal(kind))


def match(x,i,j,u,leftZ):
    w,v=x
    def offset(k,p,b):
        if k=='Z':
            return mul(-b,O[k])
        if k in 'AVj':
            return mul(-p,O[k])
        return (0,0,0)
    # M and W are retained vertices. Their full derivatives already
    # include the displacements of the three centers.
    assert canon(i)==canon(j)
    return add(v[canon(i)],sub(offset(j,u+w[10]-1,leftZ+w[11]),offset(i,u,leftZ)))


def step_pair(k,mixed):
    lo,hi=ideal[k],plus[k][:]
    if not mixed:
        hi[11]=(hi[10]-1)/10000
    return (lo,speeds(lo)),(hi,speeds(hi))


def cases(k,mixed,lim):
    a,b=step_pair(k,mixed)
    if mixed:
        bound=lim.get(k,0)
        for u,full in [(0,0),(1,0),(1,1)]:
            yield k,u,full,a,b,bound*full,(bound if k in lim else one/10000)*full
    else:
        for u in [0,1]:
            yield k,u,0,a,b,0,one*u/10000


def regular(f,g,kind,tests):
    pairs=[(i,j) for i,j in product(f,g) if slide[i]==slide[j]]
    if not pairs:
        assert not kind
        strict([],[sub(P[j],P[i]) for i,j in product(f,g)])
        return
    base=P[pairs[0][0]]
    eq=[sub(P[i],base) for i,j in pairs[1:]]
    rows=[mul(side,sub(P[q],base)) for face,side in [(f,-1),(g,1)] for q in face
          if slide[q] not in [slide[i] for i,j in pairs]]
    if kind:
        n=weak_axis(kind)
        for v in eq:
            vanishes(dot(n,v))
        # Exact plane incidences follow from the defining face,
        # the horizontal plane, or the Y vertex for the up axis.
        plane={'up':'CY','down':'BCyNY'}.get(kind,kind)
        for face,side in [(f,-1),(g,1)]:
            for q in face:
                d=side*dot(n,sub(P[q],base))
                if any(slide[q]==slide[j] for j in plane):
                    vanishes(d)
                else:
                    assert d>0
        strict(eq,rows)
    for i,j in pairs:
        if canon(i)!=canon(j):
            assert (i in 'XU')!=(j in 'XU')
            r=(0,0,one if i in 'XU' else -one)
            if kind:
                assert dot(n,r)>0
            else:
                rows.append(r)
            continue
        for k,u,full,x,y,z,z1 in tests:
            d=match(x,i,j,u,z)
            if not kind:
                rows.append(d)
                continue
            late=k in 'LT'
            tie={'AzM':((i+j in ('zz','Zz') and not late) or (i+j=='Zz' and full)),
                 'AMj':i+j=='MM','up':i+j=='YY','down':i+j in ['jj','jN'],
                 'BxN':i+j=='jN' and u,
                 'CWY':i+j=='YY' or (i+j in ('CC','IC') and k in 'EPQ') or (i+j=='WW' and late),
                 'CZW':i+j in ('CC','IC') and k=='L'}[kind]
            margin=dot(n,d)
            if tie:
                vanishes(margin)
                assert dot(n,match(y,i,j,u,z1))>0,(f,g,i,j,k,u,full)
            else:
                assert margin>0,(f,g,i,j,k,u,full,margin)
    if not kind:
        strict(eq,rows)


# Transcription of the proposed tilt family. The variables are
# independent so all level conditions can also be checked over QQ.
def table(d,y,q,c):
    m=d/2-y
    return {'CBy CBy':(0,0),'CBy BCY':(Q(7,5),Q(-7,10)),
            'CBy BYX':(Q(17,10),Q(-7,20)),'CBy BXU':(Q(17,10),Q(-7,20)),
            'BCY BCY':(y,-y/2),'BCY BYX':(Q(7,5),Q(7,10)-y),
            'BYX BCY':(d-2*c,m-c),'BYX BYX':(d,m),
            'BXU CBy':(Q(43,20),Q(-7,10)),'BUx CBy':(Q(43,20),Q(-7,10)),
            'BXU BCY':(d-2*c,m),'BUx BCY':(d-2*c,m),
            'BXU BYX':(d-2*c,m+c),'BXU BXU':(d,m),
            'BUx BYX':(d-2*c,m+2*c),'BUx BXU':(d,m+2*c),
            'BNy CBy':(0,-1),'BNy BCY':(1,Q(-3,2)),'BNy BYX':(1,Q(-3,2)),
            'BNy BXU':(1,Q(-3,2)),'BNy BUx':(1,Q(-3,2)),
            'BNy BxN':(c,q+c/2),'BNy BNy':(0,q),
            'CWY BCY':(y,1),'CWY BYX':(Q(7,5),1),
            'AVI BNy':(0,q+c),'AVI BUx':(1,0),'AVI BxN':(c,q+2*c)}


@lru_cache(None)
def affine(name):
    # basis 1,D,H,Q0,c
    vals=[table(*(Q(z) for z in row))[name] for row in [[0]*4]+axes(4)]
    a=[vec(*v) for v in vals]
    return [a[0]]+[sub(w,a[0]) for w in a[1:]]


def height(k,name,base):
    result=[]
    for (l,m),u in zip(affine(name),axes(5),strict=True):
        const,d,y,q,c=map(Q,u)
        def read(k):
            r,t,v=slide[k]
            assert not v
            return r*l+t*m+dict(X=y-d,U=-d,Y=y,N=q).get(k,Q(0))
        result.append(read(k)-read(base))
    return result


def tilted(f,g,name,sg,types,endH,mixed,bb):
    pairs=[(i,j) for i,j in product(f,g) if canon(i)==canon(j)]
    o=pairs[0][0]
    rows=[sub(slide[i][:2],slide[o][:2]) for i,j in pairs[1:]]
    assert all(any(w) for w in rows) and (len(rows)<2 or area(*rows))
    v0=[one,D,cap,rise,0*one]
    v1=[0*one,0*one,endH-cap,0*one,one/100]
    coeff=[tuple(value(z) for z in w) for w in affine(name)]
    lm=combo(coeff,v0)
    dlm=combo(coeff,v1)
    unmatched_ties=0
    for face,side in ((f,-1),(g,1)):
        for i in face:
            if slide[i][2]:
                assert sign(slide[i][2])*sg*side>0
                continue
            a=height(canon(i),name,canon(o))
            if any(canon(i)==canon(j) for j,k in pairs):
                assert not any(a)
            else:
                x,y=[side*sg*dot(list(map(value,a)),w) for w in (v0,v1)]
                if not x>0:
                    assert not any(a[:4]) and y>0
                    unmatched_ties+=1
    ties=0
    data=[]
    for k in types:
        x,y=step_pair(k,mixed)
        count=0
        for i,j in pairs:
            for u in (0,1):
                r,t,v=match(x,i,j,u,0)
                dr,dt,dv=sub(match(y,i,j,u,0),(r,t,v))
                if canon(i) not in 'BY':
                    if not sg*v>0:
                        assert canon(i)=='N' and sg*dv>0
                        vanishes(v)
                        count+=1
                    continue
                vanishes(v)
                vanishes(dv)
                dropB,dropY=drop[k]
                atB=canon(i)=='B'
                a=rise*(x[0][1]+2*arb(5).sqrt()) if atB else one*dropY
                b=dropB if atB else dropY
                value0=sg*(dot(lm,(r,t/h))-a)
                if value0>0:
                    continue
                vanishes(value0)
                count+=1
                alpha=sg*(dot(lm,(dr,dt/h))-(b-a))
                gamma=sg*dot(dlm,(r,t/h))
                if i+j=='BB':
                    assert affine(name)[:4]==[vec(0,0),vec(1,Q(1,2)),vec(0,-1),vec(0,0)]
                    data.append((alpha,gamma))
                else:
                    assert i+j=='VB' and u and affine(name)[:4]==[vec(0,0)]*3+[vec(0,1)]
                vt=0 if mixed else (u*(i=='V')-(u+x[0][10]-1)*(j=='V'))*one/100
                assert alpha+gamma+sg*vt>0,(name,i,j,k)
        assert not ties or ties==count
        ties=count
    bb.extend([a+g for (a,_),(_,g) in product(data,repeat=2)])
    return ties,unmatched_ties


def run(types,path,lim=None):
    mixed=lim is not None
    clear=types[0]=='S'
    tests=[w for k in types for w in cases(k,mixed,lim or {})]
    signs={n:v[2] for n,v in tilts(path).items()}
    signs.update({'AVI '+q:-1 for q in ('BUx','BNy','BxN')})
    count=Counter()
    tilted_pairs=[]
    for f,g in product(outer if clear else faces,repeat=2):
        name=('AVI '+key(g) if f=='AVI' and g in ('BNy','BUx','BxN','Bxj') else key(f)+' '+key(g))
        if name in signs:
            tilted_pairs.append((f,g,name,signs[name]))
            continue
        kind=special(f,g,clear,mixed)
        regular(f,g,kind,tests)
        count['weak' if kind else 'strict']+=1
    counts=(count['strict'],count['weak'],len(tilted_pairs))
    assert counts=={(False,False):(222,20,47),(True,False):(258,16,50),
                    (False,True):(213,29,47),(True,True):(257,17,50)}[clear,mixed]
    for y in (['.83','.855'] if mixed else ['.83']):
        bb=[]
        nt,nu=map(sum,zip(*(tilted(*a,types,arb(y),mixed,bb) for a in tilted_pairs)))
        assert (nt,nu)==((38,21) if clear else (32,17)),(nt,nu)
        low=min(bb,key=float)
        if mixed and not clear:
            assert all(z>arb('1.83' if len(types)==2 else '1.37') for z in bb)
        print(types,'cases',len(tests),'strict weak tilted',counts,'lift',y,'ties matched and unmatched per letter',nt,nu,
              'BB mixed minimum ~',fmt(low,11))


if __name__=='__main__':
    internal('lower-')
    run('E',sys.argv[1])
    run('S',sys.argv[2])
