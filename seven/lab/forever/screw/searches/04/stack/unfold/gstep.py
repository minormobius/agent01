"""One growth step: lay new triangles on an open sheet and raise the gaps again.   gstep.py BASE CENTRE RADIUS SECONDS OUT SEED    env PATCH, ORDER, PREV=open sheet {P,ids,planes}, RH=how far corners may be from the fold, GOAL=gap to stop at, NEAR=watch triangles this close

The planes that separate layers are carried over from the sheet; new pairs get the plane they really have, or one turned along with their triangles. Triangles far apart in the fold are watched too once they come near."""
S0=open("near.py").read();CUT0=S0.index("np_=len(PR_)");exec(S0[:CUT0])
def key(f): return tuple(sorted(int(used[v]) for v in T[f]))
D=json.load(open(os.environ['PREV']));at={int(v):k for k,v in enumerate(D['ids'])};X=np.full((m,3),np.nan)
for k,v in enumerate(used):
    if int(v) in at: X[k]=D['P'][at[int(v)]]
RH=float(os.environ.get('RH','.35'))
while np.isnan(X).any():
    ch=False
    for t in T:
        for a in range(3):
            v=t[a];o=[t[(a+1)%3],t[(a+2)%3]]
            if np.isnan(X[v]).any() and not np.isnan(X[o]).any():
                for t2 in T:      # carry the rigid motion of the triangle across the edge
                    r_=[z for z in t2 if z not in o]
                    if set(o)<=set(t2) and len(r_)==1 and r_[0]!=v and not np.isnan(X[r_[0]]).any():
                        fr=lambda Y:(lambda e1,n:np.c_[e1,np.cross(n,e1),n])(*(lambda e1,q:(e1/np.linalg.norm(e1),np.cross(e1,q)/np.linalg.norm(np.cross(e1,q))))(Y[o[1]]-Y[o[0]],Y[r_[0]]-Y[o[0]]))
                        X[v]=X[o[0]]+fr(X)@fr(P0).T@(P0[v]-P0[o[0]]);ch=True;break
    if not ch: print('GROW cannot place');sys.exit()

NEAR=float(os.environ.get('NEAR','.45'))
def dist(p,q):      # lower bound good enough to choose what to watch: sampled points of both triangles
    return np.sqrt(((p[:,None]-q[None])**2).sum(2).min())
W_=np.array([[i,j,6-i-j] for i in range(7) for j in range(7-i)])/6.;Q_=np.einsum('sk,tkz->tsz',W_,X[T]);cen=X[T].mean(1)
for a,b in FAR:
    if np.linalg.norm(cen[a]-cen[b])<1.2+NEAR and dist(Q_[a],Q_[b])<NEAR: PR_.append((a,b,set(T[a])&set(T[b]),'far'))
exec(S0[CUT0:S0.index("if os.environ.get('PULL'): pull(")])
oo=[lit(*p) for p in map(tuple,json.load(open(os.environ['ORDER']))['order'])];assert SV.solve(assumptions=oo);mo=set(SV.get_model())
OLD={(tuple(a),tuple(b)):np.array(n) for a,b,n in D.get('planes',[])}
def frame(Y,t): e=Y[t[1]]-Y[t[0]];e=e/np.linalg.norm(e);n=np.cross(e,Y[t[2]]-Y[t[0]]);n=n/np.linalg.norm(n);return np.c_[e,np.cross(n,e),n]
def actual(L,x):      # widest planes of the pairs L as they lie now
    global PR_,np_
    k0,k1=PR_,np_;PR_=[k0[k] for k in L];np_=len(L)
    try: return planes(x)[0]
    finally: PR_,np_=k0,k1
def gap(k,N,x):
    a,b,sh,_=PR_[k];va=[N@x[v] for v in T[a] if v not in sh];vb=[N@x[v] for v in T[b] if v not in sh]
    if sh: o=N@x[next(iter(sh))];return min(min(va)-o,o-max(vb))
    return (min(va)-max(vb))/2
def start(x):
    R=[frame(x,t)@frame(P0,t).T for t in T];N=np.zeros((np_,3));new=[]
    for k,(a,b,sh,cs) in enumerate(PR_):
        o=OLD.get((key(a),key(b)))
        if o is None and (key(b),key(a)) in OLD: o=-OLD[key(b),key(a)]
        if o is not None and gap(k,o,x)>-.02: N[k]=o
        else: new.append(k)
    if new:
        A_=actual(new,x)
        for k,n in zip(new,A_):
            a,b,sh,cs=PR_[k]
            if cs is None:
                s=norm[over[fl[a]]]*(1 if lit(fl[a],fl[b]) in mo else -1);c_=[R[a]@s,R[b]@s,R[a]@s+R[b]@s];good=(n@c_[2])>0
            else: c_=[] if isinstance(cs,str) else [R[z]@t for z in (a,b) for t in cs+[mid(cs)]];good=True
            c_=[z/np.linalg.norm(z) for z in c_ if np.linalg.norm(z)>.1]+([n] if good and np.isfinite(n).all() else [])
            N[k]=max(c_,key=lambda z:gap(k,z,x)) if c_ else n
    return N,len(new)
best=None
for tr in range(int(os.environ.get('TRY','2'))):
    x=newton(X+(rnd.normal(size=X.shape)*.01*tr))
    if not np.isfinite(x).all(): continue
    if abs(x-P0).max()>RH: x=newton(P0+(X-P0)*.95*RH/abs(X-P0).max())
    N,nn=start(x);t,x,N1,c1=climb(x,N,RH,int(os.environ.get('ITS','25')),float(os.environ.get('GOAL','2e-4')));cr=crossing(x) if t>1e-7 else ['no gap'];wr=sum((lit(a,b) in mo)!=v for (a,b),v in realised(x).items());ok=t>1e-7 and not cr and (wr==0 or not os.environ.get('STRICT'))
    if best is None or t>best[0]: best=(t,ok,len(cr))
    if ok: json.dump({'P':x.tolist(),'ids':[int(v) for v in used],'T':T.tolist(),'fold':P0.tolist(),'t':t,'planes':[[key(a),key(b),n.tolist()] for (a,b,_,_),n in zip(PR_,N1)]},open(out,'w'));break
print(f'GROW {len(faces)} triangles margin {best[0] if best else -9:.1e}',('OPEN moved %.3f'%abs(x-P0).max()) if best and best[1] else ('crossing' if best and best[0]>1e-7 else 'shut'),f'wrong {wr} watched {np_} {time.time()-T0:.0f}s',flush=True)
