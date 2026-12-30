"""Strict order (no nested folds), one sign per (corner pair, base face); signs carried across an edge only for pairs that both run on through it.   sector.py BASE CENTRE RADIUS 0"""
exec(open('foldlib.py').read())
par={};conf=0
def find(x):
    s=1
    while par[x][0]!=x: s*=par[x][1]; x=par[x][0]
    return x,s
def join(x,y,s):
    global conf
    a,sa=find(x);b,sb=find(y)
    if a!=b: par[a]=(b,sa*s*sb)
    elif sa*sb!=s: conf+=1
cor={k:{img[i]:i,img[j]:j,img[l]:l} for k,(i,j,l,s) in faces.items()}; over={k:bf for bf,ks in fib.items() for k in ks}
def key(a,b,bf): 
    k,s=((a,b,bf),1) if a<b else ((b,a,bf),-1); par.setdefault(k,(k,1)); return k,s
def rel(a,b,bf): return [key(cor[a][x],cor[b][x],bf) for x in bf if cor[a][x]!=cor[b][x]]
def nb(f,e):   # neighbour of face f over base edge e
    x,y=(cor[f][c] for c in e); g=[edge[p][1] for p in ((x,y),(y,x)) if p in edge]; g=[h for h in g if h!=f]; return g[0] if g else None
inner=0
for bf,ks in fib.items():
    for a,b in itertools.combinations(ks,2):
        r=rel(a,b,bf)
        for (k,s),(k2,s2) in zip(r,r[1:]): join(k,k2,s*s2)
inner=conf
for bf,ks in fib.items():
    for e in itertools.combinations(bf,2):
        N_={f:nb(f,e) for f in ks}; thr=[f for f in ks if N_[f] is not None and over[N_[f]]!=bf]
        for a,b in itertools.combinations(thr,2):
            g,h=N_[a],N_[b]; assert over[g]==over[h]; (k,s),(k2,s2)=rel(a,b,bf)[0],rel(g,h,over[g])[0]; join(k,k2,s*s2)
print(len(par),'sector pairs',len({find(k)[0] for k in par}),'choices; conflicts inside a base face',inner,', in all',conf)
