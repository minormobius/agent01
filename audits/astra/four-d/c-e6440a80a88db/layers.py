"""Check the published tilt inputs against independently solved velocities."""
import ast
import sys
from pathlib import Path
from collections import Counter
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'c-421c45f11f160'))
from patch import *


def table(path,name):
    # Read only the literal numeric parameters of the proposed witnesses.
    node,=[z for z in ast.parse(Path(path).read_text()).body if isinstance(z,ast.Assign)
           and getattr(z.targets[0],'id',None)==name]
    return {tuple(k.split()):v for k,v in ast.literal_eval(node.value).items()}


def fixed(changes):
    return fixed_rates(slide,slide_metric,{v:changes.get(v,0) for v in 'XUyNzAZIVj'})


def drift(signed):
    s=2 if signed else 1
    p={('B',0):1,('B',1):Q(-s,200),('B',2):0,('Y',1):Q(s,200),('Y',2):0}
    inc={'B':0,'C':Q(-s,10),'X':Q(s,20),'U':Q(s,200),'y':Q(-2*s,25),
         'N':Q(-3*s,400),'z':Q(-1,5) if signed else Q(-11,100)}
    inc.update({a:inc[b] for a,b in retract.items()})
    p.update({(v,2):u for v,u in inc.items()})
    return rates(slide,slide_metric,p)


def phys(x,y):
    return dot(metric_row(x),y)


flat=fixed(flat_t)
delta=fixed({'j':1})
negative=fixed(dict.fromkeys('AZIj',-1))
A=fixed(dict.fromkeys('AZV',1))
I=fixed({'I':1})
up=fixed(dict.fromkeys('AZIVj',Q(1,9)))
base=sub(slide['N'],slide['x'])
assert delta['j']==vec(0,0,1) and all(delta[v]==zero for v in names if v not in 'jM')
for v,b in retract.items():
    assert sub(negative[v],negative[b])==vec(3*five,2*five,0 if v=='V' else -1)
    assert sub(up[v],up[b])==offset
assert phys(base,delta['j'])==two/2 and phys(base,negative['j'])==-five-two/2
assert sign(five+two/2-Q(5,2))>0 and sign(3-five-two/2)>0
assert sign(two/2-Q(2,3))>0 and sign(1-two/2)>0
assert flat['x'][0]==-two
for v,c in {'A':vec(-3*five,-2*five,1),'Z':vec(-3*five,-2*five,1),'V':vec(-3*five,2*five,1),
            'I':zero,'j':vec(-6*five,0,0)}.items():
    assert A[v]==c
assert I['I']==vec(-3*five,-2*five,1) and I['V']==vec(0,-4*five,0)
assert I['j']==vec(3*five,-2*five,0)
assert not phys(base,A['j'])
c0=phys(sub(flat['N'],flat['x']),A['j'])+phys(base,I['j'])
c1=phys(base,delta['j'])
ell=-c0/c1
assert c0==five-6*ten and ell==12*five-ten
assert sign(c0+20*c1)<0<sign(c0+26*c1)
print('zero opening: mixed term sqrt(5)-6sqrt(10), slope sqrt(2)/2, root 12sqrt(5)-sqrt(10) in (20,26)')


def matches(f,h,key):
    return [(a,b) for a,b in product(f,h) if key(a)==key(b)]


def check_plane(f,h,pairs,witness,internal):
    # In either case use the LOWER side as the reference. For the six
    # internal tilts this is the right face, for interlayer tilts the left.
    l,m,s=witness
    scale=8 if internal else 4
    def level(v):
        r,u,z=slide[v]
        return (z*s,s*(flat[v][2]+(l*r+m*u)/scale))
    lower=[ab[int(internal)] for ab in pairs]
    rows=[sub(slide[v][:2],slide[lower[0]][:2]) for v in lower[1:]]
    assert all(any(row) for row in rows) and (len(rows)<2 or area(*rows))
    ref=level(lower[0])
    assert not ref[0] and all(level(v)==ref for v in lower)
    if not internal:
        assert all(level(v)==ref for a,v in pairs)
    for j,face in enumerate((f,h)):
        for v in face:
            if any(v==ab[j] for ab in pairs):
                continue
            z,dz=sub(level(v),ref)
            assert (sign(z) or sign(dz))==(-1 if j==int(internal) else 1),(f,h,v)
    return ref


def internal(special):
    counts=Counter()
    margins=[]
    for f,h in combinations(faces,2):
        pos={**up,'j':delta['j']}
        separate(slide,f,h,lambda a,b:leading(flat,pos,a,b))
        counts['positive']+=1
        if (f,h) in special:
            pairs=matches(f,h,slide.get)
            l,m,s=special[f,h]
            check_plane(f,h,pairs,(l,m,s),True)
            assert ('V','B') in pairs
            for a,b in pairs:
                if a=='V':
                    u,v,z=sub(negative[a],negative[b])
                    assert not z and b=='B'
                    gain=s*((l*u+m*v)/8-1)
                    margins.append(gain)
                elif b in 'XU':
                    gain=s*(flat[a][2]-flat[b][2])
                else:
                    gain=s*(negative[a][2]-negative[b][2])
                assert sign(gain)>0
            counts['negative tilt']+=1
        else:
            separate(slide,f,h,lambda a,b:leading(flat,negative,a,b))
            counts['negative strict']+=1
        if f in ('AMj','AjV') and h in ('BNy','BxN'):
            b=slide['B']
            assert area(sub(slide['y'],b),sub(slide['N'],b))
            assert sign(slide['M'][2])>0>sign(slide['x'][2])
            assert A['A'][2]==A['V'][2]==Q(1) and delta['j'][2]==Q(1)
            counts['zero plane']+=1
        else:
            az={**A,'I':I['I']}
            separate(slide,f,h,lambda a,b:leading(flat,az,a,b))
            counts['zero strict']+=1
    assert len(margins)==len(special)==6
    assert all(sign(g-(1-five/4))>=0 for g in margins) and 1-five/4 in margins
    assert counts['zero plane']==4
    print('internal',sorted(counts.items()),'least V tilt 1-sqrt(5)/4')


reduced='Cyz CBy BCY BYX BXU BUx BxN BNy CWY CzW yMz yNM'.split()
def canonical(v):
    return retract.get(v,v)
def key(f):
    rep,=[h for h in reduced if set(h)==set(map(canonical,f))]
    return rep


def offset_test():
    axis=vec(1,0,0)
    v={y:add(flat[y],mul(Q(1,2),delta[y])) for y in names}
    assert sign(size2(sub(axis,v['M']))-1)<0
    assert size2(sub(axis,v['j']))==Q(19,16)
    assert phys(base,v['j'])==two/4 and sign(Q(2,19)-Q(9,100))>0
    n=0
    for f,h in product(['AMj','AjV','AzM'],reduced):
        if h in ['CBy','BNy'] or (f=='AjV' and h in ['BCY','BYX','BXU','BUx','BxN']):
            assert all(sign(slide[a][2])>=0 and a in 'AjVMz' for a in f)
            assert all(sign(slide[b][2])<=0 and sign(flat[b][2])<=0 for b in h if b!='x')
            assert sign(slide['x'][2])<0 and sign(v['j'][2])>0
            continue
        separate(slide,f,h,lambda a,b:[add(axis,sub(flat[b],v[a]))])
        n+=1
    assert n==25
    print('offset: 25 strict + 11 height comparisons, limiting ratio sqrt(2/19) > 3/10')


def between(tilt,signed):
    V=drift(signed)
    assert all(V[v]==V[b] for v,b in retract.items())
    # The five simplex vertices in units of the parameter step. For
    # spread take both endpoints even for every possible reading of N.
    d=Q(7,1000)
    budget=[(Q(0),)*4,(d,0,0,0),(0,d,0,0)]
    if signed:
        budget.extend([(0,0,d/4,0),(0,0,0,d/4)])
    def secant(a,b,bd):
        d1,d2,n1,n2=bd
        if not signed:
            a='j' if a=='N' else a
            b='j' if b=='N' else b
        assert V[a]==V[b]
        z=add(V[a],sub(mul(d2,delta[b]),mul(d1,delta[a])))
        return add(z,sub(mul(n2,negative[b]),mul(n1,negative[a])))
    speed=[size2(secant(v,v,bd)) for v,bd in product(names,budget)]
    assert all(sign(Q(36,25)-z)>0 for z in speed)
    def gains(a,b):
        if canonical(a)!=canonical(b):
            return [sub(flat[b],flat[a])]
        return [secant(a,b,bd) for bd in budget]
    used=set()
    count=0
    margins=[]
    for f,h in product(faces if signed else reduced,repeat=2):
        k=key(f),key(h)
        if k not in tilt:
            separate(slide,f,h,gains)
            continue
        l,m,s=tilt[k]
        pairs=matches(f,h,canonical)
        check_plane(f,h,pairs,(l,m,s),False)
        for (a,b),bd in product(pairs,budget):
            u,v,z=secant(a,b,bd)
            if canonical(a) in 'BY':
                assert not z
                gain=s*(-1-(b=='V')*bd[3]+(a=='V')*bd[2]+(l*u+m*v)/4)
                margins.append(gain)
            else:
                gain=s*z
            assert sign(gain)>0,(f,h,a,b,bd)
        used.add(k)
        count+=1
    assert len(used)==len(tilt)==25 and count==(44 if signed else 25)
    lower=min(margins,key=lambda y:float(value(y)))
    assert all(sign(g-lower)>=0 for g in margins)
    print('signed' if signed else 'spread','tilted',count,'minimum B/Y gain',K.to_sympy(lower),
          'max speed below 6/5, all',289 if signed else 144,'ordered pairs checked')


if __name__=='__main__':
    offset_test()
    internal(table(sys.argv[2],'SPECIAL'))
    for sign_case in (False,True):
        between(table(sys.argv[1],'TILT'),sign_case)
    for lo,hi in [(Q(1,1500),Q(1,450)),(Q(1,1200),Q(1,500)),(Q(1,1152),Q(1,480))]:
        assert sign(lo-Q(1,2000))>0 and sign(Q(2,3)*Q(7,2000)-hi)>0
        if lo!=Q(1,1500):
            assert sign(lo-Q(3,4000))>0 and sign(Q(5,2)*Q(7,8000)-hi)>0
    print('all three inverse parameter brackets have strict slack')
