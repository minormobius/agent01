"""First-order motion separating every pair of layers that meet over a base face, edge or corner, by local repair.   repair.py BASE CENTRE RADIUS SECONDS OUT SEED"""
exec(open('foldlib.py').read())
sys.path.insert(0,'/home/user/agent01/seven/lab')
from geom import Mesh
from scipy.sparse import csr_matrix,hstack
from scipy.sparse.linalg import splu
T=[f[:3] for f in faces.values()];M=Mesh(T,n);E=M.E;m=len(E);out=sys.argv[5];T0=time.time();Q=60.
R_=np.repeat(np.arange(m),6);C_=np.c_[3*E[:,[0]]+[0,1,2],3*E[:,[1]]+[0,1,2]].ravel()
jac=lambda w: coo_matrix((np.c_[w,-w].ravel(),(R_,C_)),shape=(m,3*n)).tocsr()
par={}
def find(x):
    s=1
    while par[x][0]!=x: s*=par[x][1]; x=par[x][0]
    return x,s
def join(x,y,s):
    a,sa=find(x);b,sb=find(y)
    if a!=b: par[a]=(b,sa*s*sb)
    else: assert sa*sb==s,'conflict'
cor={k:{img[i]:i,img[j]:j,img[l]:l} for k,(i,j,l,s) in faces.items()}; over={k:bf for bf,ks in fib.items() for k in ks}
norm={}
for bf in fib:
    c=[pos(x) for x in bf];v=np.cross(c[1]-c[0],c[2]-c[0]);norm[bf]=v*np.sign(v[2])/np.linalg.norm(v)
def key(a,b,bf):
    k,s=((a,b,bf),1) if a<b else ((b,a,bf),-1); par.setdefault(k,(k,1)); return k,s
def rel(a,b,bf): return [key(cor[a][x],cor[b][x],bf) for x in bf if cor[a][x]!=cor[b][x]]
def nb(f,e):
    x,y=(cor[f][c] for c in e); g=[edge[p][1] for p in ((x,y),(y,x)) if p in edge]; g=[h for h in g if h!=f]; return g[0] if g else None
for bf,ks in fib.items():
    for a,b in itertools.combinations(ks,2):
        r=rel(a,b,bf)
        for (k,s),(k2,s2) in zip(r,r[1:]): join(k,k2,s*s2)
    for e in itertools.combinations(bf,2):
        N_={f:nb(f,e) for f in ks}; thr=[f for f in ks if N_[f] is not None and over[N_[f]]!=bf]
        for a,b in itertools.combinations(thr,2): (k,s),(k2,s2)=rel(a,b,bf)[0],rel(N_[a],N_[b],over[N_[a]])[0]; join(k,k2,s*s2)
cls=sorted({find(k)[0] for k in par},key=str); ci={c:i for i,c in enumerate(cls)}
W0=P[E[:,0]]-P[E[:,1]]
def separators(fa,fb):
    "planes through the shared base corners with base face A on the + side and base face B on the - side, extreme ones"
    A_=[pos(x) for x in fa];B_=[pos(x) for x in fb];sh=[x for x in fa if x in fb];o=pos(sh[0]);g=[p-o for x,p in zip(fa,A_) if x not in sh]+[o-p for x,p in zip(fb,B_) if x not in sh];L0=[pos(x)-o for x in sh[1:]];c=[]
    for a,b in itertools.combinations(g+L0,2):
        if L0 and not (a is L0[0] or b is L0[0]): continue
        v=np.cross(a,b);l=np.linalg.norm(v)
        if l<1e-9: continue
        for t in (v/l,-v/l):
            if min(t@y for y in g)>-1e-9 and all(abs(t@y)<1e-9 for y in L0) and not any(np.allclose(t,y) for y in c): c.append(t)
    return sh,c
def crosspairs(x):
    "all pairs of faces, sharing no corner or one, where an edge of one passes through the other"
    Ta=np.array(T);bad=set();cen=x[Ta].mean(1)
    from scipy.spatial import cKDTree
    pr=cKDTree(cen).query_pairs(1.1548,output_type='ndarray');a_,b_=pr[:,0],pr[:,1];ns=(Ta[a_][:,:,None]==Ta[b_][:,None,:]).sum((1,2));pr=pr[ns<2]
    for A_,B_ in ((pr[:,0],pr[:,1]),(pr[:,1],pr[:,0])):
        t=x[Ta[B_]];nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
        for i in range(3):
            p,q=Ta[A_][:,i],Ta[A_][:,(i+1)%3];free=(Ta[B_]!=p[:,None]).all(1)&(Ta[B_]!=q[:,None]).all(1);p,q=x[p],x[q]
            sp=((p-t[:,0])*nn).sum(1);sq=((q-t[:,0])*nn).sum(1);cand=free&(sp*sq<=0)&(sp!=sq)
            with np.errstate(all='ignore'): h=p+(sp/(sp-sq))[:,None]*(q-p)
            ok=cand
            for j in range(3): ok=ok&((np.cross(t[:,(j+1)%3]-t[:,j],h-t[:,j])*nn).sum(1)>=-1e-15)
            for z in np.where(ok)[0]: bad.add((min(A_[z],B_[z]),max(A_[z],B_[z])))
    return bad
def build(u,eps):
    x=P+eps*u
    for it in range(12):
        w=x[E[:,0]]-x[E[:,1]];g=(1-(w*w).sum(1))/2
        if abs(g).max()<1e-14: break
        J=jac(w);S=(J@J.T).tocsc()+1e-13*coo_matrix((np.ones(m),(range(m),range(m))),shape=(m,m)).tocsc();x=x+(J.T@splu(S).solve(g)).reshape(n,3)
    return x

rng=np.random.default_rng(int(sys.argv[6]));U=float(sys.argv[7]) if len(sys.argv)>7 else 300.
Jm=hstack([jac(W0)]).tocsr()
# rows for layers over the same base face, one sign per class
SF=[(a,b,ci[find((a,b,bf))[0]],norm[bf]*find((a,b,bf))[1]) for (a,b,bf) in par];sa,sb,sc=(np.array([r[q_] for r in SF]) for q_ in range(3));sn=np.array([r[3] for r in SF])
# every other pair: base faces that share an edge or a corner
bfs=list(fib);bl=[tuple(b) for b in bfs];byv=collections.defaultdict(list)
for q_,b in enumerate(bl):
    for x in b: byv[x].append(q_)
nbp=sorted({(a,b) for l in byv.values() for a,b in itertools.combinations(l,2)});PA=[];SEP=[]
for a,b in nbp:
    sh,cs=separators(bl[a],bl[b]);g=len(SEP);assert 0<len(cs)<=8,(len(cs));SEP.append(np.array(cs+[cs[0]]*(8-len(cs))))
    ea={tuple(cor[f][x] for x in sh) for f in fib[bfs[a]]};eb={tuple(cor[f][x] for x in sh) for f in fib[bfs[b]]}
    for p in ea:
        for q_ in eb:
            v=[(i,j) for i,j in zip(p,q_) if i!=j]
            if v: PA.append((*v[0],*v[-1],g))
PA=np.array(PA);SEP=np.array(SEP);print(len(SF),'sector rows,',len(cls),'classes,',len(PA),'edge and corner pairs',f'{time.time()-T0:.0f}s',flush=True)
def seps(u):
    S=SEP[PA[:,4]];return np.minimum(np.einsum('ij,ikj->ik',u[PA[:,0]]-u[PA[:,1]],S),np.einsum('ij,ikj->ik',u[PA[:,2]]-u[PA[:,3]],S))
def solve(sign,ch,hotp,hotc,tl,obj=True):
    "sign[c]=0/1, ch: pair -> plane. hotp, hotc: pairs and classes left free"
    r,c,v,lo=[],[],[],[];nr=0;hotc=list(hotc);hc={x:3*n+z for z,x in enumerate(hotc)};nv=3*n+len(hotc)
    def add(i,j,nn,extra,l):
        nonlocal nr
        for q_ in range(3): r.extend((nr,nr));c.extend((3*i+q_,3*j+q_));v.extend((nn[q_],-nn[q_]))
        for a,b in extra: r.append(nr);c.append(a);v.append(b)
        lo.append(l);nr+=1
    B=4*U;sl=[];later=[]
    for a,b,k,nn in SF:
        if k in hc: add(a,b,nn,[(hc[k],-B)],1-B);add(a,b,-nn,[(hc[k],B)],1)
        else: add(a,b,nn if sign[k] else -nn,[],1)
    pick=[]
    for p,j in ch.items():
        a,b,a2,b2,g=PA[p];s_=nv;nv+=1;sl.append((p,s_))
        opts=[(j,None)] 
        if p in hotp:
            opts=[]
            for j2 in range(8):
                if j2 and np.array_equal(SEP[g,j2],SEP[g,0]): break
                opts.append((j2,nv));nv+=1
            pick.append([z for _,z in opts])
        for j2,z in opts:
            for x,y in {(a,b),(a2,b2)}: add(x,y,SEP[g,j2],[(s_,1.)]+([(z,-B)] if z is not None else []),1-B if z is not None else 1)
    for zs in pick:
        for z in zs: r.append(nr);c.append(z);v.append(1.)
        lo.append(1);nr+=1
    isb=np.zeros(nv);isb[3*n:3*n+len(hotc)]=1
    for zs in pick: isb[zs]=1
    cost=np.zeros(nv);cost[[s_ for _,s_ in sl]]=1
    lb=np.r_[-np.full(3*n,U),np.zeros(nv-3*n)];ub=np.r_[np.full(3*n,U),np.full(nv-3*n,np.inf)];ub[isb==1]=1
    Mx=coo_matrix((v,(r,c)),shape=(nr,nv)).tocsr();Me=hstack([Jm,csr_matrix((m,nv-3*n))]).tocsr()
    res=milp(cost,constraints=[LinearConstraint(Mx,lo,np.inf),LinearConstraint(Me,0,0)],bounds=Bounds(lb,ub),integrality=isb,options={'time_limit':tl,'mip_rel_gap':.05})
    if res.x is None: return None
    x=res.x;sg=sign.copy()
    for k,z in hc.items(): sg[k]=round(x[z])
    return x[:3*n].reshape(n,3),sg,{p:x[s_] for p,s_ in sl},res.fun
start=json.load(open(f'pry_{centre}_{rad}.json'));u=np.array(start['u']);assert np.allclose(np.array(start['P']),P);u*=1
sign=np.zeros(len(cls),int);w=((u[sa]-u[sb])*sn).sum(1)
for k,x in zip(sc,w): sign[k]=int(x>0)
ch={};it=0;best=None;byvert=collections.defaultdict(set)
for a,b,k in zip(sa,sb,sc): byvert[a].add(k);byvert[b].add(k)
while time.time()-T0<secs:
    S=seps(u);bv=S.max(1);add_=np.where(bv<.5)[0];new=[p for p in add_ if p not in ch]
    for p in ch: 
        if bv[p]>S[p,ch[p]]+1e-6: ch[p]=int(S[p].argmax())
    for p in new: ch[p]=int(S[p].argmax())
    res=solve(sign,ch,set(),[],secs)
    if res is None: print('start signs infeasible at this size');break
    u,sign,sl,f=res;bad=[p for p in sl if sl[p]>1e-6];it+=1
    if it%4==1: print(f'pass {it}: watched {len(ch)} violated {len(bad)} shortfall {f:.1f} new {len(new)} {time.time()-T0:.0f}s',flush=True)
    if not bad:
        if (seps(u).max(1)>.5).all():
            print('FIRST ORDER DONE: all pairs apart, pass',it,f'{time.time()-T0:.0f}s',flush=True);json.dump({'P':P.tolist(),'u':u.tolist(),'faces':[list(t) for t in T],'centre':centre,'radius':rad},open('fo_'+out,'w'))
            for eps in (.3,.1,.05,.02,.01,3e-3,1e-3,3e-4,1e-4,3e-5):
                x=build(u/abs(u).max(),eps);e=abs(M.lengths(x)-1).max();cr=crosspairs(x)
                if e<1e-11 and not cr: print('BUILT step',eps,'edge error',f'{e:.0e}','closest approach',f'{M.gap(x,.3):.2e}');json.dump({'P':x.tolist(),'T':[list(map(int,t)) for t in T]},open(out,'w'));break
                print('  step',eps,'crossing pairs',len(cr))
            break
        continue
    p=bad[rng.integers(len(bad))];vs=set(PA[p,:4]);near=[q_ for q_ in ch if vs&set(PA[q_,:4])];hot=set(near if len(near)<=14 else rng.choice(near,14,replace=False))|{p}|set(rng.choice(bad,min(6,len(bad)),replace=False))
    hc_=set().union(*(byvert[x] for x in vs));hc_=list(hc_) if len(hc_)<=12 else list(rng.choice(list(hc_),12,replace=False))
    res=solve(sign,ch,hot,hc_,max(4,min(12,secs-(time.time()-T0))))
    if res is not None and res[3]<=f+1e-6: u,sign=res[0],res[1]
else: print('time up, violated',len(bad),'shortfall',f)
