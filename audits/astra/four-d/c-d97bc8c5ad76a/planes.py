"""Edge derivatives and sign certificates on the 17 faces and the extra bar."""
import sys,ast
from pathlib import Path
from collections import Counter
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-421c45f11f160'))
from patch import *


def solved(d):
    return fixed_rates(slide,slide_metric,{x:d.get(x,0) for x in 'XUyNzAZIVj'})


def drift(bu,yu,c,y,n,z):
    # Prescribe six free entries plus the nonrepeated kinematic inputs.
    v=dict(C=c,B=0,X=400,U=40,y=y,N=n,z=z)
    v.update({i:v[j] for i,j in retract.items()})
    rhs={('B',0):4000,('B',1):bu,('Y',1):yu,('Y',2):0}
    rhs.update({(p,2):w for p,w in v.items()})
    L=rates(slide,slide_metric,rhs)
    assert all(L[p]==L[q] for p,q in retract.items())
    assert not dot(metric_row(sub(slide['j'],slide['x'])),sub(L['j'],L['x']))
    return L


flat=solved(flat_t)
W=solved({'A':1,'Z':1})
R=vec(-3*five,-2*five,1)
assert W['A']==W['Z']==R and W['I']==zero and W['j']==vec(-6*five,0,0)
assert W['V']==vec(-3*five,2*five,0)
split=drift(-700,8,-7170,-7160,-260,-7820)
bear=drift(0,40,-800,-640,-10,-800)
outer=faces+['Bxj']
reduced='Cyz CBy BCY BYX BXU BUx BxN BNy CWY CzW yMz yNM'.split()
def canon(p):
    return retract.get(p,p)


def key(f):
    g,=[h for h in reduced if set(h)==set(map(canon,f))]
    return g


def tilts(file,high=False):
    node,=[z for z in ast.parse(Path(file).read_text()).body if isinstance(z,ast.Assign)
           and getattr(z.targets[0],'id',None)=='TILT']
    data=ast.literal_eval(node.value)
    assert len(data)==25
    if high:
        data.update({'CBy BUx':(2,4,-1),'CBy BxN':(2,4,-1),'CBy BNy':(0,4,-1),
                     'BXU BNy':(6,-4,1),'BUx BNy':(6,-4,1)})
    else:
        data['BUx BYX']=(6,10,1)
    return data


def gradients(v):
    def gap(x,coeff):
        return v[x][2]-dot(sub(slide[x][:2],slide['B'][:2]),coeff)
    rows=[]
    for name in ('BCY','ByC','BNy'):
        a,b=[sub(slide[q],slide['B'])[:2] for q in name[1:]]
        c,d=[v[q][2] for q in name[1:]]
        rows.append(((c*b[1]-d*a[1])/area(a,b),(a[0]*d-b[0]*c)/area(a,b)))
        assert all(not gap(q,rows[-1]) for q in name)
    print('4000 times plane gradients',[[int(K.to_sympy(z)) for z in r] for r in rows])
    gains=[gap('y',rows[0]),-gap('C',rows[2]),-gap('Y',rows[2])]
    if v is split:
        assert gains==list(vec(10,270,260))
    else:
        gains.extend([-gap('N',row) for row in rows[:2]])
        assert gains==list(vec(160,170,10,10,170))
        # With lambda=0 both front planes are horizontal. Test the printed
        # drop H on the moved N at the sample sine.
        P=Q(1,1000)
        assert sign(P*P/(1-P*P)-P*P)>0
    assert sign(slide['x'][2])<0<sign(slide['M'][2])
    assert sign(6-2*five)>0 and sign(5-five)>0
    assert sign(12*five-1-2*five/Q(99,5))>0
    for m in [0,2]:
        def height(q):
            r,u,_=sub(slide[q],slide['B'])
            return Q(flat_t.get(q,0))+2*r+m*u
        assert not height('U') and height('y')==Q(2)
        if m:
            assert not height('X') and height('C')==Q(3)
        else:
            assert height('X')==Q(-2) and height('N')==Q(1)


def omitted(mode):
    # Plane pairs grouped by the left triangle. Compare the claimed
    # weak-side corner set to every right triangle.
    planes={}
    def put(f,plane,others):
        for g in others.split():
            assert (f,g) not in planes
            planes[f,g]=plane
    if mode=='+':
        put('AVI','BCY','BCY BYX BXU BUx BxN')
        put('AVI','ByC','ByC BNy')
    if mode in ('unit','lower+'):
        put('AVI','BCY','BCY BYX BXU')
        put('AVI','ByC','ByC')
    if mode in ('unit','+'):
        put('AjV','BNy','BCY BNy BUx BXU BYX BxN ByC')
    if mode=='lower+':
        put('AjV','BCY','BCY BYX BXU BUx')
        put('AjV','ByC','ByC')
        put('AjV','BNy','BNy BxN')
    if mode in ('unit','+','lower+'):
        put('AMj','BNy','BNy BxN')
    if mode=='-':
        for f in ('AVI','AjV'):
            put(f,'ByC','ByC')
            put(f,'BNy','BNy')
        put('AVI','BXU','BXU BUx')
        put('AjV','cut','BXU BUx')
    if mode=='lower-':
        put('AVI','ByC','ByC BNy')
        put('AVI','BXU','BXU BUx')
        put('AjV','BNy','BNy')
    for (f,g),plane in planes.items():
        assert set(g)<=set(dict(BCY='BCYXUxN',ByC='ByCN',BNy='BNyCXUxY',
                                BXU='BXUx',cut='BXUx')[plane])
    assert set(planes)<=set(combinations(faces,2))
    return planes


def internal(mode):
    planes=omitted(mode)
    price=mode in ('+','-')
    shift=solved(dict(A=2,Z=2,I=1)) if price else {**W,'I':R}
    if price:
        assert shift['V']==vec(-6*five,0,0) and shift['j']==vec(-9*five,-2*five,0)
    if mode.endswith('-'):
        shift={x:mul(-1,v) for x,v in shift.items()}
    count=0
    for f,g in combinations(faces+['xj'],2):
        if (f,g) not in planes:
            separate(slide,f,g,lambda a,b:leading(flat,shift,a,b))
            count+=1
    assert count+len(planes)==153
    print(mode,'strict, planes, segment',count-17,len(planes),17)


def mixed(f,g,L):
    a,b=key(f),key(g)
    common=set(a)&set(b)
    assert 'V' not in f+g and 'B' in common
    gamma=two/4 if 'x' in common else Q(1,4)
    l=Q(2) if 'U' in common else Q(3,2)
    assert L['B'][:2]==vec(4000,0) and sign((l-1)*gamma)>0
    for word,side in ((a,-1),(b,1)):
        for q in set(word)-{'B'}:
            r,u,v=sub(slide[q],slide['B'])
            z=gamma*v-u
            if q in common:
                assert not z and q in 'Ux' and sign(gamma*L[q][2]-L[q][1])>0
            elif q=='U':
                assert not z and side==-1 and sign(2-l)>0
            else:
                assert sign(z)==side
    if 'x' in common:
        assert sign(slide['x'][2])<0
    if 'U' in common:
        assert sub(slide['U'],slide['B'])[:2]==vec(1,0)


def plane_data(f,g,tilt,drops,high):
    l,m,s=tilt
    pairs=[(a,b) for a,b in product(f,g) if canon(a)==canon(b)]
    def jet(q):
        r,u,v=slide[q]
        return s*v,s*((r*l+u*m)/4+Q(drops.get(q,0)))
    o=pairs[0][0]
    target=jet(o)
    assert not target[0] and all(jet(a)==jet(b)==target for a,b in pairs)
    rows=[sub(slide[a][:2],slide[o][:2]) for a,b in pairs[1:]]
    assert all(any(r) for r in rows) and (len(rows)<2 or area(*rows))
    a,b=key(f),key(g)
    H=high and 'N' in a+b and a!='CBy'
    if high:
        assert 'V' not in f or s==-1
        if H:
            assert 'B' in a and 'B' in b and 'Y' not in set(a)&set(b)
        elif 'N' in a+b:
            assert 'N' not in a and s==-1
    for word,other,side in ((a,b,-1),(b,a,1)):
        for q in set(word)-set(other):
            z,dz=sub(jet(q),target)
            assert (sign(z) or sign(dz))==side
            if H and q not in 'Nx':
                assert sign(-s*side*(slide[q][1]-slide['B'][1]))>=0
    return pairs


def across(table,high=False,signed=False):
    L=bear if high else split
    corners=[(0,0)] if high else (list(product((0,156),repeat=2)) if not signed else
            [(a,b) for a,b in product((-156,0,156),repeat=2) if abs(a-b)<=156])
    def gain(a,b,i,j):
        assert L[a]==L[b]
        return add(L[a],sub(mul(j,W[b]),mul(i,W[a])))
    def directions(a,b):
        if canon(a)!=canon(b):
            return [sub(flat[b],flat[a])]
        return [gain(a,b,i,j) for i,j in corners]
    for v in names:
        for u in directions(v,v):
            assert sign(Q(8000 if high else 12400)**2-size2(u))>0
    count=Counter()
    least=[]
    for f,g in product(outer,repeat=2):
        a,b=key(f),key(g)
        if high and a in ('BXU','BUx') and b in ('BUx','BxN'):
            mixed(f,g,L)
            count['mixed']+=1
        elif a+' '+b in table:
            tilt=table[a+' '+b]
            l,m,s=tilt
            pairs=plane_data(f,g,tilt,flat_t,high)
            both='N' in a and 'N' in b
            if signed and 'N' in a+b:
                assert 'N' in a and s==-1
            count['both N' if both else 'left N' if 'N' in a else 'other tilts']+=1
            for (u,v),(i,j) in product(pairs,corners):
                r,y,z=gain(u,v,i,j)
                if canon(u) in 'BY':
                    assert not z
                    w=s*(Q(-4000+j*(v=='V')-i*(u=='V'))+(l*r+m*y)/4)
                    if signed and both:
                        assert u in 'BV' and sign(y)<0
                    least.append(w/4000)
                else:
                    w=s*z
                assert sign(w)>0,(f,g,u,v,i,j)
        else:
            separate(slide,f,g,directions)
            count['strict']+=1
    assert sum(count.values())==324 and count['strict']==(258 if high else 278)
    assert count['mixed']==(6 if high else 0)
    lower=min(least,key=lambda z:float(value(z)))
    assert all(sign(g-lower)>=0 for g in least)
    print('ordered comparisons',sorted(count.items()),'minimum B/Y tilt gain',K.to_sympy(lower))


if __name__=='__main__':
    for v in (split,bear):
        gradients(v)
    for mode in ('unit','+','-'):
        internal(mode)
    across(tilts(sys.argv[1]))
    across(tilts(sys.argv[2],True),True)
