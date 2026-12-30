"""Which layer orders are left when lock patterns are forbidden?   orders.py BASE CENTRE RADIUS SECONDS OUT SEED    env PATCH, LOCKS=patches/locks_124.json, KINDS="9,10,..." or all, CONTROL=order files, SAVE=file

Only the plain stacking rules are used: above is transitive, layers do not cross at an edge, nothing passes through a shut fold. Any sheet near the fold keeps them, so a NO here needs no other assumption than the locks."""
exec(open('foldlib.py').read())
from pysat.solvers import Solver
import itertools
F_=sorted(faces);
T=[tuple(faces[k][:3]) for k in F_];I_=[tuple(img[v] for v in t) for t in T];N=len(T);B=[frozenset(x) for x in I_]
Q={img[v]:np.array(P[v]) for t in T for v in t}
def orient(b):       # corners of a base face in the turning sense of its upward normal
    a=sorted(b);n=np.cross(Q[a[1]]-Q[a[0]],Q[a[2]]-Q[a[0]]);assert abs(n[2])>1e-6
    return a if n[2]>0 else [a[0],a[2],a[1]]
OR={b:orient(b) for b in set(B)}
V={};nv=0
for a in range(N):
    for b in range(a+1,N):
        if B[a]==B[b]: nv+=1;V[(a,b)]=nv;V[(b,a)]=-nv      # true: first above second
R=[]
by=collections.defaultdict(list)
for f in range(N): by[B[f]].append(f)
for l in by.values():
    for a,b,c in itertools.permutations(l,3): R.append([-V[(a,b)],-V[(b,c)],V[(a,c)]])
E=collections.defaultdict(list)
for f,t in enumerate(T):
    for a,b in itertools.combinations(t,2): E[frozenset((a,b))].append(f)
H=collections.defaultdict(list)
for e,l in E.items():
    assert len(l)<=2
    if len(l)==2: H[frozenset(img[v] for v in e)].append(l)
def coh(A,Bb,e):     # do the two upward normals point to the same side across the edge
    def d(b): o=OR[b];return [(o[i],o[(i+1)%3]) for i in range(3) if {o[i],o[(i+1)%3]}==set(e)][0]
    return d(A)!=d(Bb)
kinds=collections.Counter()
for e,L in H.items():
    assert len(e)==2
    for (p,q),(r,s_) in itertools.combinations(L,2):
        hp,hr=B[p]==B[q],B[r]==B[s_]
        if not hp and not hr:
            if {B[p],B[q]}=={B[r],B[s_]}:
                if B[p]!=B[r]: r,s_=s_,r
                x,y=V[(p,r)],V[(q,s_)];y=y if coh(B[p],B[q],e) else -y;R+=[[-x,y],[x,-y]];kinds['through']+=1
        elif hp and hr:
            if B[p]==B[r]:   # two shut folds: not interleaved
                for a,b in ((p,q),(q,p)):
                    for c,d in ((r,s_),(s_,r)):
                        R.append([-V[(a,c)],-V[(c,b)],-V[(b,d)]]);R.append([-V[(c,a)],-V[(a,d)],-V[(d,b)]])
                kinds['shut shut']+=1
        else:
            if hr: (p,q),(r,s_)=(r,s_),(p,q)
            for z in (r,s_):
                if B[z]==B[p]: R.append([-V[(p,z)],-V[(z,q)]]);R.append([-V[(q,z)],-V[(z,p)]]);kinds['shut through']+=1
print('triangles',N,'pairs',nv,'rules',len(R),dict(kinds))
ok=lambda O:all(any((l>0)==(abs(l) in O) for l in c) for c in R)
def asset(o): return {V[(a,b)] for a,b in o if V[(a,b)]>0}
for f in os.environ.get('CONTROL','').split():
    o=json.load(open(f))['order'];assert len(o)==nv;print('control',f,'keeps the rules:',ok(asset(o)))

L=json.load(open(os.environ['LOCKS']));pf=sorted(json.load(open(os.environ["PATCH"][1:]))["patch"]);assert len(pf)==N;at={f:n for n,f in enumerate(pf)};ks=list(L) if os.environ.get('KINDS','all')=='all' else [k.strip() for k in os.environ['KINDS'].split(',')]
K=[[-V[(at[a],at[b])] for a,b in c['order']] for k in ks for c in L[k]]
for nm in ('glucose4','minisat22','cadical153'): print(nm,'an order exists:',Solver(name=nm,bootstrap_with=R).solve(),'; with',len(ks),'lock patterns forbidden at',len(K),'places:',Solver(name=nm,bootstrap_with=R+K).solve(),flush=True)
S=Solver(name='cadical153',bootstrap_with=R+K);n=0;OUT=[];t0=time.time();ov=range(1,nv+1);inv={v:p for p,v in V.items() if v>0}
while time.time()-t0<float(sys.argv[4]) and S.solve():
    ms=S.get_model()[:nv];OUT.append([list(inv[v]) if v>0 else list(inv[-v])[::-1] for v in ms]);S.add_clause([-v for v in ms])
print('orders left',len(OUT),'(all)' if not S.solve() else 'or more')
if os.environ.get('SAVE'): json.dump(OUT,open(os.environ['SAVE'],'w'))
C=collections.Counter()
for o in OUT:
    m={V[tuple(p)] for p in o};C[tuple(k for k in L if any(all(V[(at[a],at[b])] in m for a,b in c['order']) for c in L[k]))]+=1
for k,n in C.most_common(8): print(n,'of the orders left contain patterns',k)
