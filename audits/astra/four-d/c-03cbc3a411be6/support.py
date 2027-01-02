"""Endpoint supports, including xj inside and Bxj across the disks."""
from bounds import *


def one_disk():
    shift={q:mul(-1,w) for q,w in {**W,'I':R}.items()}
    counts=Counter()
    for f,g in combinations(faces+['xj'],2):
        if (f,g) in omitted('lower-'):
            continue
        def directions(a,b):
            if {a,b}=={'U','A'}:
                counts['UA']+=1
                return [mul(1 if a=='U' else -1,sub(vec(0,0,k),R)) for k in (15,16)]
            return leading(flat,shift,a,b)
        separate(slide,f,g,directions)
        counts['all']+=1
    assert counts==dict(UA=12,all=148)
    print('H negative',counts['all'],'strict including',counts['UA'],'UA supports')
    # Planes through B,X,U. Per unit drop scale, X and U move
    # by mx and mu, and the v coefficient is one.
    for mx,mu,Yrise,want in [(3,2,1,2*five-1),(3,4,1,10*five-1),
                             (Q(3,5),1,Q(1,4),Q(14,5)*five-Q(1,4))]:
        l,m=Q(mu),mx-Q(mu,2)
        assert dot(vec(l,m,1),vec(Q(1,2),1,-mx))==Q(0)
        assert dot(vec(l,m,1),vec(1,0,-mu))==Q(0)
        gain=-dot(vec(l,m,1),vec(*W['V'][:2],Yrise))
        assert gain==want and sign(gain)>0


def series(table,finite):
    drops={'U':-4,'X':-3}
    baseline=solved(drops)
    if finite:
        w=ray()
        ends=[Q(0),Q(10,11)]
        def diff(i,j,u):
            return sub(mul(1+u,w[j]),mul(u,w[i]))
        def vertical(i,j,u):
            return Q(-18675,1000)-Q(11,10)*((1+u)*(j=='V')-u*(i=='V'))
    else:
        ends=[(a,b) for a,b in product((-156,0,156),repeat=2) if abs(a-b)<=156]
        def diff(i,j,u):
            assert split[i]==split[j]
            return add(split[i],sub(mul(u[1],W[j]),mul(u[0],W[i])))
        def vertical(i,j,u):
            return Q(-4000+u[1]*(j=='V')-u[0]*(i=='V'))
    def directions(i,j):
        if canon(i)!=canon(j):
            return [sub(baseline[j],baseline[i])]
        return [diff(i,j,u) for u in ends]
    count=Counter()
    lows=[]
    for f,g in product(outer,repeat=2):
        A,B=key(f),key(g)
        row=table.get(A+' '+B)
        if not row:
            separate(slide,f,g,directions)
            count['strict']+=1
            continue
        l,m,z=row
        both='N' in A and 'N' in B
        if 'N' in A+B:
            assert 'N' in A and z==-1
        if both:
            assert A=='BNy' and B in ('BNy','BxN')
        count['both' if both else 'raised' if 'N' in A else 'flat']+=1
        matches=plane_data(f,g,row,drops,False)
        for (i,j),u in product(matches,ends):
            r0,u0,v0=diff(i,j,u)
            if canon(i) in 'BY':
                assert not v0
                if both:
                    assert sign(u0)<0
                v0=vertical(i,j,u)+(l*r0+m*u0)/4
                lows.append(z*v0/(1 if finite else 4000))
            assert sign(z*v0)>0
    assert count==dict(strict=278,flat=26,raised=12,both=8)
    small=min(lows,key=lambda v:float(value(v)))
    assert all(sign(v-small)>=0 for v in lows)
    print('finite' if finite else 'unit',sorted(count.items()),'min B/Y tilt without K',K.to_sympy(small))


if __name__=='__main__':
    internal('lower+')
    internal('lower-')
    one_disk()
    for i,path in enumerate(sys.argv[1:]):
        table=tilts(path)
        if i==0:
            across(table,signed=True)
        else:
            table.update({'BXU BXU':(16,4,1),'BUx BXU':(16,8,1)})
            series(table,i==2)
    assert len(sys.argv)==4
