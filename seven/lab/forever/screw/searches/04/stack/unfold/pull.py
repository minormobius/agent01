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

_a=X-X.mean(0);_b=P0-P0.mean(0);_U,_s,_V=np.linalg.svd(_a.T@_b);_d=np.diag([1,1,np.sign(np.linalg.det(_U@_V))]);X=_a@(_U@_d@_V)+P0.mean(0);print('aligned')
D['planes']=[[p,q,(np.array(n)@(_U@_d@_V)).tolist()] for p,q,n in D.get('planes',[])] if os.environ.get('CARRY') else []
NEAR=float(os.environ.get('NEAR','.45'))
def dist(p,q):      # lower bound good enough to choose what to watch: sampled points of both triangles
    return np.sqrt(((p[:,None]-q[None])**2).sum(2).min())
W_=np.array([[i,j,6-i-j] for i in range(7) for j in range(7-i)])/6.;Q_=np.einsum('sk,tkz->tsz',W_,X[T]);cen=X[T].mean(1)
for a,b in FAR:
    if np.linalg.norm(cen[a]-cen[b])<1.2+NEAR and dist(Q_[a],Q_[b])<NEAR: PR_.append((a,b,set(T[a])&set(T[b]),'far'))
exec(S0[CUT0:S0.index("if os.environ.get('PULL'): pull(")])
_W=np.array([[i,j,10-i-j] for i in range(11) for j in range(11-i)])/10.
def realised(x):
    """Order of the layers over each base face in the real sheet: a pair is compared along the face normal only where the two shadows overlap. No overlap, no order; both ways at once counts as wrong (None)."""
    o={}
    for bf,ks in fib.items():
        nn=norm[bf]
        for a,b in itertools.combinations(ks,2):
            A,B=(x[[ix[cor[k][c]] for c in bf]] for k in (a,b));s=[]
            for X_,Y_,g in ((A,B,1),(B,A,-1)):
                m=np.cross(Y_[1]-Y_[0],Y_[2]-Y_[0]);den=nn@m
                if abs(den)<1e-9: continue
                p=_W@X_;h=((Y_[0]-p)@m)/den;z=p+h[:,None]*nn;ins=abs(h)>1e-12
                for i in range(3): ins&=(np.cross(Y_[(i+1)%3]-Y_[i],z-Y_[i])@m)>-1e-12
                s+=list((h[ins]<0)==(g==1))
            if s: o[a,b]=True if all(s) else False if not any(s) else None
    return o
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

# pull the sheet towards the fold: smallest possible distance of the farthest corner, every gap kept above TAU
TAU_=float(os.environ.get('TAU','1e-3'));x=newton(X);N=np.zeros((np_,3));need_=[]
for k,(a,b,_,_) in enumerate(PR_):
    o=OLD.get((key(a),key(b)));o=-OLD[key(b),key(a)] if o is None and (key(b),key(a)) in OLD else o
    if o is not None and gap(k,o,x)>0: N[k]=o
    else: need_.append(k)
if need_:
    for k,n in zip(need_,actual(need_,x)): N[k]=n
c=np.zeros(np_)
for k,(a,b,sh,_) in enumerate(PR_): c[k]=N[k]@x[next(iter(sh))] if sh else ((N[k]@x[T[a]].T).min()+(N[k]@x[T[b]].T).max())/2
s_=rs*((N[rk]*x[rv]).sum(1)-c[rk]);r0=abs(x-P0).max()
if s_.min()<=0: print('PULL start not separated',s_.min());sys.exit()
want={k:(lit(fl[k[0]],fl[k[1]]) in mo) if False else None for k in ()}
x,N,c,rho,n=shrink(x,N,c,min(TAU_,.9*s_.min()),float(os.environ.get('SH','30')));cr=crossing(x);od=realised(x);dis=sum((lit(a,b) in mo)!=v for (a,b),v in od.items());s_=rs*((N[rk]*x[rv]).sum(1)-c[rk])
if not cr and not dis: json.dump({'P':x.tolist(),'ids':[int(v) for v in used],'T':T.tolist(),'fold':P0.tolist(),'t':float(s_.min()),'planes':[[key(a),key(b),n.tolist()] for (a,b,_,_),n in zip(PR_,N)]},open(out,'w'))
print(f'PULL {len(faces)} triangles: farthest corner {r0:.3f} -> {rho:.3f}, mean {np.linalg.norm(x-P0,axis=1).mean():.3f}, steps {n}, gap {s_.min():.1e}, crossings {len(cr)}, layer pairs not in the asked order {dis} of {len(od)}',flush=True)
