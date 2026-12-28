"""Independent integer cover on the closed normalized edge domains.
Python 3.10+. Bisect both coordinates at once. No interval library."""
from math import isqrt
from functools import lru_cache
from itertools import product

M=1<<48
def ceil(a,b):return -(-a//b)
def frac(a,b):return (a*M//b,ceil(a*M,b))
def sumint(*args):return tuple(map(sum,zip(*args)))
def scale(a,t):
    x,y=a*t[0],a*t[1]
    return min(x,y),max(x,y)
def mul(*args):
    v=(M,M)
    for t in args:
        c=[x*y for x,y in product(v,t)]
        v=(min(c)//M,ceil(max(c),M))
    return v
def div(a,b):
    assert b[0]>0
    return mul(a,(M*M//b[1],ceil(M*M,b[0])))
def root12(x):
    l=0
    for i in reversed(range(49)):
        t=l+2**i
        if t**12<=x*M**11:l=t
    return l
def tanh(r,k):
    # tanh((k/2) log r)
    a,b=r
    n=M**k
    return ((a**k-n)*M//(a**k+n),ceil((b**k-n)*M,b**k+n))
def sech(r,k):
    a,b=r
    n=M**k
    assert 0<=a<=b<=M
    return ((2*a**k*n*M)//(a**(2*k)+n*n),ceil(2*b**k*n*M,b**(2*k)+n*n))
one=M,M
pi=3141592653589793*M//10**15,ceil(3141592653589794*M,10**15)
rho=(3*M-isqrt(5*M*M)-1)//2

h=isqrt(3*M*M//4)
@lru_cache(None)
def coeff(r):
    return [tanh(r,k) for k in [4,8,24,2]]+[sech(r,k) for k in [4,1]]
def kernel(a,r,small,e=True,top=pi[1]):
    a2=mul(a,a)
    u=mul(r,r,r,r)
    x=mul(a,u)[0] if small else a[0]
    if not e and 2*x>2*ceil((h+1)*(u[1] if small else M),M)+eps:return 99*M
    t,b,c,d,se,sr=coeff(r)
    P=sumint(scale(9182,t),scale(-482,b),scale(313,c),
             mul(a,sumint(scale(4732,d),scale(-643,b))),scale(-4292,mul(a2,c)))
    if not small:P=scale(-1,P)
    y=mul(a,r,r)
    twelfth=root12(y[0]),root12(y[1])+1
    Q=sumint(scale(-10686,mul(y,*([twelfth]*7))),
             scale(1436,mul(y,y,y,y)),scale(1648,a),scale(520,mul(a,a2)),
             scale(-1,div(sumint(scale(14783,mul(se,a)),scale(11094,a2),
                                 scale(4933,mul(sr,a2))),pi)))
    if not e:
        if x<2*eps:top=ceil(pi[1],2)+anglepad
        else:
            v=(x-2*eps)*M*M//(2*(h+1)*(isqrt(M*M-x*x)+1))
            top=ceil(pi[1],2)-v-v**3//(6*M*M)
            top-=3*v**5//(40*M**4)+5*v**7//(112*M**6)
    return M+(P[0]+mul(Q,(-pi[1],top))[0])//10000

# Kernel arithmetic above adapted from my previous small-E audit.
eps=M//256**4
anglepad=ceil(2*eps*M,h)
tiny=M//256
N=8192
U=M//N
levels=[kernel((j*U,(j+1)*U),(0,tiny),False) for j in range(N)]
# Dyadic range minima. A joint projection satisfies the 60-degree Gram test.
table=[levels]
while len(table[-1])>1:
    a=table[-1]
    table.append([min(a[j],a[j+1]) for j in range(0,len(a),2)])
def adj(x):
    d=ceil((h+1)*(isqrt(M*M-x*x)+1),M)
    lo=max(0,x//2-d)//U
    hi=N-1 if x<=M//2 else min(N-1,(ceil(x,2)+d)//U)
    assert lo<=hi
    z=hi-lo+1
    # Bound the query by exact aligned blocks.
    ret=99*M
    while z:
        t=(lo & -lo) if lo else N
        while t>z:t//=2
        ret=min(ret,table[t.bit_length()-1][lo//t])
        lo+=t
        z-=t
    return ret
pair=min(v+adj(i*U) for i,v in enumerate(levels))
assert pair*10>33*M
print('fast pair lower ppm',pair*10**6//M)
def cover(small,cap,ar,target,condition='full',angle=pi[1]):
    stack=[((0,ar),(0,cap),0)]
    cost=0
    best=99*M
    while stack:
        a,r,d=stack.pop()
        k=kernel(a,r,small,condition!='W',angle)
        if condition=='pair':
            k=min(k,0)+adj(mul(a,r,r,r,r)[0] if small else a[0])
        if k*1000>target*M:
            best=min(best,k)
            cost+=(a[1]-a[0])*(r[1]-r[0])
        else:
            assert d<64,(target,a,r)
            # Alternate parities when the physical widths are similar.
            if 3*(a[1]-a[0])>2*(r[1]-r[0]):
                m=sum(a)//2
                stack.extend([((a[0],m),r,d+1),((m,a[1]),r,d+1)])
            else:
                m=sum(r)//2
                stack.extend([(a,(r[0],m),d+1),(a,(m,r[1]),d+1)])
    assert cost==ar*cap
    return best*10**6//M
for b in (False,True):
    print('g<=1' if b else 'g>=1','one fast pair / M50 / M30 in ppm',
          cover(b,M,M,-2390,'pair'),cover(b,M,M//2,-970),cover(b,M,ceil(3*M,10),-60))
halfpi=ceil(pi[1],2)
print('F, F small, F next to M, F next to L')
print(cover(False,tiny,M,1445),cover(False,tiny,ceil(6*M,10),1800),
      cover(False,tiny,M,1650,angle=halfpi),
      cover(False,tiny,ceil(867*M,1000),1800,angle=halfpi-29*M//100))
print('L, L next to M, L next to L')
print(cover(True,tiny,M,-315),cover(True,tiny,M,-160,angle=halfpi+ceil(36*M,100)),
      cover(True,tiny,M,-105,angle=halfpi+ceil(M,10000)))
print('W small',cover(True,M,M,-330,'W'))
for twice_g,target in [(2,0),(4,406),(5,580),(6,715),(8,910),(10,1040),(16,1260),(24,1410)]:
    r=min(M,1+isqrt(isqrt(2*M**4//twice_g)))
    print('W g >=',twice_g/2,cover(False,r,M,target,'W'))
# Dynamic program on adjacent letters (including V at the two ends).
state={('F',c,int(c=='F')):(0,c) for c in 'FLM'}
for i in range(6):
    new={}
    for (p,t,n),(cost,w) in state.items():
        for f in ('F' if i==5 else 'FLM'):
            val={'F':(1445,1650,1800),'L':(-320,-160,-105),'M':(-60,)*3}[t]
            pay=val[max('FML'.index(p),'FML'.index(f))]
            key=(t,f,n+int(f=='F' and i<5))
            new[key]=min(new.get(key,(10**5,'')),(cost+pay,w+f))
    state=new
for n in range(3,7):
    v,w=min(value for key,value in state.items() if key[2]==n)
    print(n,'fast with restricted others',v,w[:-1])
    assert v>=4260
r=rho+1
lo=isqrt(5*M*M)-5*M-2*r+355*M//100
assert 1000*lo>22*M and lo*10**4>200*M
assert 1080*M-315*M-2000*r>M
gain=2*M-3*r-645*M//1000-1
assert gain*5>M and (12*gain-(2*M-rho+ceil(33*M,100)))*100>24*M
print('pooled margin per x, binary enhancement ppm',lo*10**6//M,gain*10**6//M)
