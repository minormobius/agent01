"""Independent labelled patch and separating planes. Python, SymPy, FLINT, SciPy."""
from functools import lru_cache
from itertools import combinations, product
from sympy import QQ, sqrt
from flint import arb, ctx
from scipy.optimize import linprog

assert __debug__
ctx.prec = 224
K = QQ.algebraic_field(sqrt(2),sqrt(5))
def Q(n,d=1):
    return K(QQ(n,d))
two, five = K.from_sympy(sqrt(2)), K.from_sympy(sqrt(5))
root = arb(2).sqrt()+arb(5).sqrt()
assert K.ext.as_expr()==sqrt(2)+sqrt(5)
@lru_cache(maxsize=32000)
def value(x):
    if isinstance(x,int):
        return arb(x)
    z=arb(0)
    for coeff in x.to_list():
        z=z*root+arb(str(coeff))
    return z
def sign(x):
    if not x:
        return 0
    z=value(x)
    assert z>0 or z<0, 'undecidable sign'
    return 1 if z>0 else -1

def vec(*xs):
    return tuple(Q(x) if isinstance(x,int) else x for x in xs)
def add(a,b):
    return tuple(x+y for x,y in zip(a,b,strict=True))
def sub(a,b):
    return tuple(x-y for x,y in zip(a,b,strict=True))
def mul(x,a):
    return tuple(x*y for y in a)
def dot(a,b):
    return sum(x*y for x,y in zip(a,b,strict=True))
def cross(a,b):
    return tuple(a[i-2]*b[i-1]-a[i-1]*b[i-2] for i in range(3))
def area(a,b):
    return a[0]*b[1]-a[1]*b[0]
def rot(f):
    return (f,f[1:]+f[0],f[2]+f[:2])
def edges_of(faces):
    return sorted({''.join(sorted(d[:2])) for f in faces for d in rot(f)})
links={'C':'AZWYByz','B':'CYXUxNy','A':'VIZCzMj'}
faces=sorted({min(rot(o+s[i-1]+v)) for o,s in links.items() for i,v in enumerate(s)})
edges=edges_of(faces)
names=sorted(set(''.join(faces)))
assert (len(faces),len(edges),len(names))==(17,32,16)
zero=vec(0,0,0)
slide_metric=vec(1,Q(3,4),Q(3,4))
return_metric=vec(1,Q(3,4),Q(2,3))
def metric_row(w,g=slide_metric):
    return tuple(x*y for x,y in zip(w,g,strict=True))
def size2(w,g=slide_metric):
    return dot(w,metric_row(w,g))
def fill(x,mp):
    return {v:x[mp.get(v,v)] for v in names}
back=fill(dict(C=zero,A=vec(Q(-1,2),-1,0),B=vec(Q(1,2),-1,0),Z=vec(-1,0,0),
               W=vec(Q(-1,2),Q(-1,3),1),x=vec(0,Q(-4,3),1),N=vec(0,-2,0),
               M=vec(0,Q(-1296,649),Q(-54,649)),j=vec(0,Q(-2450,1947),Q(-665,649))),
          dict(X='C',I='C',U='A',Y='A',y='A',V='B',z='B'))
retract=dict(zip('AZIVj','yzCBN'))
ten=two*five
raw=dict(C=zero, y=vec(36,-72,0), B=vec(-36,-72,0), Y=vec(-72,0,0),
         z=vec(24,-32,32*five),N=vec(0,-144,0),x=vec(0,-96,-48*two),
         W=vec(-36,12*ten-24,24*five+12*two), M=vec(9*ten,-96-6*ten,24*five+12*two))
slide=fill({v:mul(Q(1,72),a) for v,a in raw.items()},dict(retract,X='C',U='y'))
for x,g in ((slide,slide_metric),(back,return_metric)):
    assert all(size2(sub(x[p],x[q]),g)==Q(1) for p,q in edges)
offset=vec(-five/3,-2*five/9,Q(1,9))
flat_t={'X':-3,'U':-2}


def rates(x,g,prescribed,fixed=""):
    """Solve the full 48-row differentiated system in the real number field.

    prescribed maps (label, coordinate) to a rate. Omit fixed-fixed rows.
    """
    labels=list(product(names,range(3)))
    rows=[]
    for a,b in edges:
        if a in fixed and b in fixed:
            continue
        n=metric_row(sub(x[a],x[b]),g)
        rows.append([n[i]*((v==a)-(v==b)) for v,i in labels]+[Q(0)])
    for key,y in prescribed.items():
        rows.append([Q(int(pair==key)) for pair in labels]+[Q(y) if isinstance(y,int) else y])
    assert len(rows)==len(labels)==48
    for j in range(48):
        i=next(k for k in range(j,48) if rows[k][j])
        rows[j],rows[i]=rows[i],rows[j]
        w=rows[j]=[z/rows[j][j] for z in rows[j]]
        for l,t in enumerate(rows):
            if l!=j and t[j]:
                rows[l]=[v-t[j]*q for v,q in zip(t,w)]
    ans={v:tuple(row[-1] for row in rows[3*i:3*i+3]) for i,v in enumerate(names)}
    for a,b in edges:
        assert not dot(metric_row(sub(x[a],x[b]),g),sub(ans[a],ans[b]))
    return ans

def fixed_rates(x,g,heights):
    extra={(v,i):0 for v in 'CBY' for i in range(3)}
    extra.update({(v,2):y for v,y in heights.items()})
    return rates(x,g,extra,'CBY')


def separate(x,f,h,gains):
    """Left f below right h. Gains supplies every required directed split."""
    equal=[(a,b) for a,b in product(f,h) if x[a]==x[b]]
    if not equal:
        level=[]
        inequalities=[sub(x[b],x[a]) for a,b in product(f,h)]
    else:
        base=x[equal[0][0]]
        level=[sub(x[a],base) for a,b in equal[1:]]
        common={x[a] for a,b in equal}
        inequalities=[sub(base,x[a]) for a in f if x[a] not in common]
        inequalities+=[sub(x[b],base) for b in h if x[b] not in common]
        for a,b in equal:
            inequalities.extend(gains(a,b))
    assert inequalities
    # Numerical LP only proposes a direction. Rebuild an algebraic normal
    # by exact projection onto the required subspace, then check all signs.
    if len(level)==2:
        n=cross(*level)
        if sign(dot(n,inequalities[0]))<0:
            n=mul(-1,n)
    else:
        def approx(r):
            return [float(value(y)) for y in r]
        lp=linprog([0,0,0,-1],A_ub=[approx(z)+[1] for z in inequalities],
                   b_ub=[0]*len(inequalities),
                   A_eq=[approx(z)+[0] for z in level] or None,b_eq=[0]*len(level) or None,
                   bounds=[(-1,1)]*3+[(None,None)],method='highs')
        assert lp.success,(f,h)
        n=vec(*(round(-a*10**12) for a in lp.x[:3]))
        if level:
            e=level[0]
            n=sub(mul(dot(e,e),n),mul(dot(e,n),e))
    assert all(not dot(n,z) for z in level)
    assert all(sign(dot(n,z))>0 for z in inequalities),(f,h)
    return len(equal)


def leading(d1,d2,a,b):
    u=sub(d1[b],d1[a])
    if any(u):
        return [u]
    v=sub(d2[b],d2[a])
    if a==b:
        return []
    assert any(v)
    return [v]
