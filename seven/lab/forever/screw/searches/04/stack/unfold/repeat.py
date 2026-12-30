"""Is there a layer order that repeats?   repeat.py BASE CENTRE RADIUS SECONDS OUT SEED    env PATCH, LISTS=files with orders of the 124 patch to extend

A symmetry g of the tiling with fold(g x) = fold(x) + a lattice step keeps the folded picture, so an order that repeats gives (a,b) and (ga,gb) the same sign.
Such g are found from the state of a triangle (its images in turning order up to a lattice step, and its fold side): the state decides the fold of the whole tiling."""
src=open('orders.py').read();i=src.index("L=json.load(open(os.environ['LOCKS']))");exec(src[:i])
# a hyperbolic frame for every triangle corner: rotation about corners by 2pi/3 (centre) and across an edge by pi
ch=lambda x:np.cosh(x)
import math
def rot(t): return np.array([[math.cos(t),-math.sin(t),0],[math.sin(t),math.cos(t),0],[0,0,1.]])
def boost(d): return np.array([[math.cosh(d),0,math.sinh(d)],[0,1,0],[math.sinh(d),0,math.cosh(d)]])
# triangle with angles 2pi/7: inradius r with cosh r = cos(pi/7)/sin(pi/3)
r=math.acosh(math.cos(math.pi/7)/math.sin(math.pi/3))
ROT=rot(2*math.pi/3);S=boost(2*r)@rot(math.pi)      # frame looks at edge (corner0,corner1); step across it, turn round
FR={}      # (face, k): frame looking at edge (t[k],t[k+1]), corners in tiling order
t0_=faces[F_[0]][:3];tf={f:n for n,f in enumerate(F_)}
allf=sorted(faces);FT={f:faces[f][:3] for f in allf};FR[allf[0]]=np.eye(3);st=[allf[0]]
for f in st:
    t=FT[f]
    for k in range(3):
        a,b=t[k],t[(k+1)%3]
        if (b,a) in edge:
            g=edge[b,a][1]
            if g in FT and g not in FR:
                u=FT[g];m=[n for n in range(3) if u[n]==b and u[(n+1)%3]==a][0]
                FR[g]=FR[f]@np.linalg.matrix_power(ROT,k)@S@np.linalg.matrix_power(ROT,-m % 3);st.append(g)
print('frames',len(FR),'of',len(allf))
J=np.diag([1,1,-1.]);inv_=lambda M:J@M.T@J
def state(f):
    t=FT[f];im=[img[v] for v in t];side=faces[f][3];best=None
    for k in range(3):
        l=im[k:]+im[:k];o=l[0][1];sh=lambda p:(p[0],(p[1][0]-o[0],p[1][1]-o[1]));key=(tuple(map(sh,l)),tuple(sorted(map(sh,side))) if side else ())
        if best is None or key<best[0]: best=(key,k)
    return best
ST={f:state(f) for f in F_ if f in FR};print('states',len({s[0] for s in ST.values()}))
def fram(f): return FR[f]@np.linalg.matrix_power(ROT,ST[f][1])
G={f:fram(f) for f in F_};orb={};lit={};mem=collections.Counter()
for a in range(N):
    for b in range(N):
        if a!=b and B[a]==B[b]:
            k=(ST[F_[a]][0],ST[F_[b]][0],tuple(np.round(inv_(G[F_[a]])@G[F_[b]],2).ravel()+0.))
            lit[a,b]=k
par={};
def var(k,kr):
    if k in par: return par[k]
    v=len(par)+1
    par[k]=v
    if kr!=k: par[kr]=-v if kr not in par else par[kr]
    else: print('a pair is its own reverse: no repeating order');sys.exit()
    return v
cls=0;num={}
for (a,b),k in lit.items():
    if k not in num:
        kr=lit[b,a];assert kr!=k,'a pair is its own reverse';cls+=1;num[k]=cls;assert kr not in num;num[kr]=-cls
W={V[p]:num[k] for p,k in lit.items()}
sz=collections.Counter(abs(W[v]) for v in range(1,nv+1));print('pairs',nv,'classes under the symmetries',cls,'largest',sorted(sz.values())[-5:])
RR=[[W[l] for l in c] for c in R]
L=json.load(open('locks_124.json'));ks=[k.strip() for k in os.environ.get('KINDS','').split(',') if k.strip()]
# lock patterns are carried by their pair classes, so they are forbidden at every place of the patch at once
def lockcl(c): return [W[V[at[a],at[b]]] for a,b in c['order']] if all(x in at for p in c['order'] for x in p) else None
at={f:n for n,f in enumerate(F_)};ql=json.load(open(os.environ['PATCH'][1:]))['patch'] if os.environ.get('PATCH','').startswith('@') else None
if ql is not None: at={f:n for n,f in enumerate(sorted(ql))}
KK=[];cnt=collections.Counter()
for k in L:
    for c in L[k]:
        q=lockcl(c)
        if q:
            cnt[k]+=1
            if k in ks: KK.append([-x for x in q])
# ---- control: matched triangles must have matching neighbours; then every copy of a lock in the patch, for orders that need not repeat
where={}
KEY=lambda M:tuple(np.round(M,2).ravel()+0.)
for n,f in enumerate(F_): where[KEY(G[f])]=n
stl=[ST[f][0] for f in F_];chk=bad=0;adj_=collections.defaultdict(list)
for (a,b),(c,f) in edge.items():
    if (b,a) in edge: adj_[tf[f]].append(tf[edge[b,a][1]])
rep={}
for a in range(N):
    for b in adj_[a]:
        k=(stl[a],KEY(inv_(G[F_[a]])@G[F_[b]]));v=(stl[b],tuple((x[0],x[1][0]-img[FT[F_[a]][ST[F_[a]][1]]][1][0],x[1][1]-img[FT[F_[a]][ST[F_[a]][1]]][1][1]) for x in [img[FT[F_[b]][(ST[F_[b]][1]+i)%3]] for i in range(3)]))
        chk+=1;bad+=rep.setdefault(k,v)!=v
print('neighbour check',chk,'clashes',bad)
pl=collections.defaultdict(set)
for k in L:
    for c in L[k]:
        fs=sorted({x for p in c['order'] for x in p});idx=[at[x] for x in fs];b0=idx[0];I0=inv_(G[F_[b0]]);rel=[I0@G[F_[i]] for i in idx]
        for g in range(N):
            if stl[g]!=stl[b0]: continue
            m=[where.get(KEY(G[F_[g]]@r)) for r in rel]
            if None in m: continue
            mp=dict(zip(fs,m));pl[k].add(frozenset((mp[a],mp[b]) for a,b in c['order']))
print('copies in the patch',{k:len(v) for k,v in pl.items()})
K1=[[-V[p] for p in c] for c in pl['11']]
for nm in ('glucose4','minisat22','cadical153'): print(nm,'any order without lock 11:',Solver(name=nm,bootstrap_with=R+K1).solve(),flush=True)
fb=[k for k in L if k!='11'];K2=[[-W[V[p]] for p in c] for k in fb for c in pl[k]];K1=[[-V[p] for p in c] for k in fb for c in pl[k]]
sv=Solver(name='cadical153',bootstrap_with=RR+K2);print('repeating, only lock 11:',sv.solve())
fb=[k for k in L if k not in ('11','16','11 b','15 a','15 b','15 c')];K3=[[-W[V[p]] for p in c] for k in fb for c in pl[k]];K4=[[-V[p] for p in c] for k in fb for c in pl[k]]
s3=Solver(name='cadical153',bootstrap_with=RR+K3);s4=Solver(name='cadical153',bootstrap_with=R+K4)
F0=sorted(json.load(open('ring_124.json'))['patch']);mp=[at[f] for f in F0]
for z in os.environ.get('LISTS','').split():
    OO=json.load(open(z));a_=[o for o in OO if sv.solve(assumptions=[W[V[mp[a],mp[b]]] for a,b in o])];b_=[o for o in OO if s3.solve(assumptions=[W[V[mp[a],mp[b]]] for a,b in o])];c_=[o for o in OO if s4.solve(assumptions=[V[mp[a],mp[b]] for a,b in o])]
    print(z,len(OO),'| extend: repeating with only 11',len(a_),'| repeating with opened locks',len(b_),'| any with opened locks',len(c_),flush=True)
    json.dump(a_,open('ext11_'+z,'w'));json.dump(b_,open('extop_'+z,'w'));json.dump(c_,open('extany_'+z,'w'))
