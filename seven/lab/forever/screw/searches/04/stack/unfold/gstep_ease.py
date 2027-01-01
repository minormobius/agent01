"""gstep.py with easing (HOME_, DRAW), every open slot tried, the one nearest the fold first; a new corner may start SLACK outside the room. One growth step: lay new triangles on an open sheet and raise the gaps again.   gstep.py BASE CENTRE RADIUS SECONDS OUT SEED    env PATCH, ORDER, PREV=open sheet {P,ids,planes}, RH=how far corners may be from the fold, GOAL=gap to stop at, NEAR=watch triangles this close

The planes that separate layers are carried over from the sheet; new pairs get the plane they really have, or one turned along with their triangles. Triangles far apart in the fold are watched too once they come near."""
S0=open("near_ease.py").read();CUT0=S0.index("np_=len(PR_)");exec(S0[:CUT0])
def key(f): return tuple(sorted(int(used[v]) for v in T[f]))
D=json.load(open(os.environ['PREV']));at={int(v):k for k,v in enumerate(D['ids'])};X=np.full((m,3),np.nan)
for k,v in enumerate(used):
    if int(v) in at: X[k]=D['P'][at[int(v)]]
RH=float(os.environ.get('RH','.35'))
LAID=[]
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
                        X[v]=X[o[0]]+fr(X)@fr(P0).T@(P0[v]-P0[o[0]]);ch=True;LAID.append((v,o));break
    if not ch: print('GROW cannot place');sys.exit()

NEAR=float(os.environ.get('NEAR','.45'))
W2=np.array([[i,j,8-i-j] for i in range(9) for j in range(9-i)])/8.
def ptri(P,t):      # distance of points P to triangle t (3x3)
    a,b,c=t;ab,ac=b-a,c-a;n=np.cross(ab,ac);n=n/np.linalg.norm(n);w=P-a;h=w@n;q=w-h[:,None]*n;M=np.linalg.inv(np.array([[ab@ab,ab@ac],[ab@ac,ac@ac]]));uv=np.c_[q@ab,q@ac]@M;ins=(uv[:,0]>=0)&(uv[:,1]>=0)&(uv.sum(1)<=1);d=np.full(len(P),9.)
    for p,r in ((a,b),(b,c),(c,a)): e=r-p;l=np.clip((P-p)@e/(e@e),0,1);d=np.minimum(d,np.linalg.norm(P-p-l[:,None]*e,axis=1))
    return np.where(ins,abs(h),d)
CLR=float(os.environ.get('CLR','.002'))
def clear(Y,f,others):      # smallest distance from triangle f to those it shares nothing with
    t=Y[T[f]];P=W2@t;r=9.
    for g in others:
        u=Y[T[g]]
        if np.linalg.norm(u.mean(0)-t.mean(0))>1.3: continue
        r=min(r,ptri(P,u).min(),ptri(W2@u,t).min())
        if r<CLR: break
    return r
def spins(Y,v,o):      # clear arcs for a corner that hangs on one edge, the arc nearest to the old angle first
    f=[k for k,t in enumerate(T) if v in t];
    if len(f)!=1: return None
    f=f[0];oth=[g for g in range(len(T)) if g!=f and not set(T[g])&set(T[f]) and not np.isnan(Y[T[g]]).any()];tch=[g for g in range(len(T)) if g!=f and len(set(T[g])&set(T[f]))==1 and not np.isnan(Y[T[g]]).any()]
    c=(Y[o[0]]+Y[o[1]])/2;e=Y[o[1]]-Y[o[0]];e/=np.linalg.norm(e);r=Y[v]-c;r-=(r@e)*e;r*=.75**.5/np.linalg.norm(r);p=np.cross(e,r);res=[];n=int(os.environ.get('ANG','360'));val=[];near_=[g for g in oth if np.linalg.norm(Y[T[g]].mean(0)-c)<1.5]
    for k in range(n):
        th=2*np.pi*k/n;Z=Y.copy();Z[v]=c+np.cos(th)*r+np.sin(th)*p;val.append(clear(Z,f,near_))
    ok_=[x>CLR for x in val];arcs=[]
    if all(ok_): return [Y[v]]
    k0=ok_.index(False);cur=[]
    for k in range(k0,k0+n+1):
        if ok_[k%n]: cur.append(k%n)
        elif cur: arcs.append(cur);cur=[]
    out_=[]
    for A in arcs:
        b=max(A,key=lambda k:val[k]);out_.append((min(min(k,n-k) for k in A),b))
    out_.sort();return [c+np.cos(2*np.pi*b/n)*r+np.sin(2*np.pi*b/n)*p for _,b in out_]
ALT=[X.copy()]
if os.environ.get('SPIN') and LAID and not np.isnan(X).any():
    ALT=[]
    fam=[X.copy()]
    for v,o in LAID:
        nx=[]
        for Y in fam:
            sp=spins(Y,v,o)
            for z in ([Y[v]] if not sp else sp[:16]): Z=Y.copy();Z[v]=z;nx.append(Z)
        fam=nx[:24]
    ALT=fam
def dist(p,q):      # lower bound good enough to choose what to watch: sampled points of both triangles
    return np.sqrt(((p[:,None]-q[None])**2).sum(2).min())
W_=np.array([[i,j,6-i-j] for i in range(7) for j in range(7-i)])/6.;Q_=np.einsum('sk,tkz->tsz',W_,X[T]);cen=X[T].mean(1)
LV_={v for v,_ in LAID};QA_=[(np.einsum('sk,tkz->tsz',W_,Y[T]),Y[T].mean(1)) for Y in ALT] if len(ALT)>1 or not np.allclose(ALT[0],X) else []
XT_={frozenset(frozenset(map(int,q.split(','))) for q in z.split('/')) for z in os.environ.get('EXTRA','').split(';') if z}      # pairs that crossed unseen in an earlier try
for a,b in FAR:      # watch what comes near in ANY slot that will be tried, not only at the first guess
    if (XT_ and frozenset((frozenset(int(used[v]) for v in T[a]),frozenset(int(used[v]) for v in T[b]))) in XT_) or (np.linalg.norm(cen[a]-cen[b])<1.2+NEAR and dist(Q_[a],Q_[b])<NEAR) or ((LV_&(set(T[a])|set(T[b]))) and any(np.linalg.norm(C2[a]-C2[b])<1.2+NEAR and dist(Q2[a],Q2[b])<NEAR for Q2,C2 in QA_)): PR_.append((a,b,set(T[a])&set(T[b]),'far'))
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
ACTUAL=actual;GAPF=gap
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
_newton0=newton
def newton(x):      # exact edges again, moving only corners that are not held
    if FRZ is None: return _newton0(x)
    fr=~FRZ;ek=np.flatnonzero(fr[3*E[:,0]]|fr[3*E[:,1]]);x=x.copy();col=np.flatnonzero(fr);e_=E[ek];k=len(ek)
    for _ in range(40):
        w=x[e_[:,0]]-x[e_[:,1]];g=(1-(w*w).sum(1))/2
        if abs(g).max()<1e-15: break
        J=csr_matrix((np.c_[w,-w].ravel(),(np.repeat(np.arange(k),6),np.c_[3*e_[:,[0]]+[0,1,2],3*e_[:,[1]]+[0,1,2]].ravel())),shape=(k,n3))[:,col]
        y=x.ravel().copy();y[col]+=J.T@splu((J@J.T).tocsc()+1e-13*csr_matrix(np.eye(k)).tocsc()).solve(g);x=y.reshape(m,3)
    return x
_exact=lambda x:abs(np.linalg.norm(x[E[:,0]]-x[E[:,1]],axis=1)-1).max()<1e-12
if os.environ.get('LOCAL') and LAID:      # move only corners within LOCAL steps of the new ones
    ne_=collections.defaultdict(set)
    for t in T:
        for a in t: ne_[a]|=set(t)
    # a closing triangle lays no corner: take the corners of the triangles that are not in the old sheet
    S_=set(v for v,_ in LAID)
else: S_=set()
if os.environ.get('LOCAL'):
    old={tuple(sorted(t)) for t in json.load(open(os.environ['PREV'])).get('T',[])} if False else None
    nw=[int(z) for z in os.environ.get('NEWT','').split(',') if z]
    ne_=collections.defaultdict(set)
    for t in T:
        for a in t: ne_[a]|=set(t)
    for v in range(m):
        if int(used[v]) in nw: S_.add(v)
    for _ in range(int(os.environ['LOCAL'])): S_=S_|set().union(*(ne_[v] for v in S_))
    # and corners close in space
    H_={int(z) for z in os.environ.get('HOLD','').split(',') if z}
    for v in range(m):
        if int(used[v]) in H_: S_.discard(v)
    fz=np.array([v not in S_ for v in range(m)]);FRZ=np.repeat(fz,3);FRP=np.array([all(fz[v] for v in T[a]) and all(fz[v] for v in T[b]) for a,b,_,_ in PR_])
_W=np.array([[i,j,10-i-j] for i in range(11) for j in range(11-i)])/10.
_FB=[(bf,a,b) for bf,ks in fib.items() for a,b in itertools.combinations(ks,2)]
def realised(x):      # height of a against b along the face normal, only where their shadows overlap; no overlap, no order. Both ways at once: kept as wrong (None)
    o={}
    for bf,a,b in _FB:
        nn=norm[bf];A,B=x[T[a]],x[T[b]];s=[]
        for X_,Y_,g in ((A,B,1),(B,A,-1)):
            m=np.cross(Y_[1]-Y_[0],Y_[2]-Y_[0]);den=nn@m
            if abs(den)<1e-9: continue
            p=_W@X_;h=((Y_[0]-p)@m)/den;z=p+h[:,None]*nn;ins=np.ones(len(z),bool)
            for i in range(3): ins&=(np.cross(Y_[(i+1)%3]-Y_[i],z-Y_[i])@m)>-1e-12
            ins&=abs(h)>1e-12;s+=list((h[ins]<0)==(g==1))
        if s: o[a,b]=True if all(s) else False if not any(s) else None
    return o
NW_={int(v) for v,_ in LAID} if False else {int(z) for z in os.environ.get('NEWT','').split(',') if z}
if os.environ.get('SPIN') and os.environ.get('NEWT'):
    nt_={int(z) for z in os.environ['NEWT'].split(',')};NEWP=np.array([any({int(used[v]) for v in T[q]}==nt_ for q in (a,b)) for a,b,_,_ in PR_])
best=None
wrg=lambda Y:sum((lit(a,b) in mo)!=v for (a,b),v in realised(Y).items())
if os.environ.get('SPIN'):
    ws=[wrg(Y) for Y in ALT];NOTE=f'slots {len(ALT)} fewest wrong {min(ws)}'
    ALT=[Y for w,_,Y in sorted(((wrg(Y),(round(float(abs(Y-TG)[[k_ for k_,z in enumerate(used) if int(z) in NW_]].sum()),6) if NW_ else k),Y) for k,Y in enumerate(ALT)),key=lambda z:z[:2]) if w==0] or ALT[:2]      # the slot nearest the fold first
if os.environ.get('SPIN') and LAID and os.environ.get('QUICK'):      # a triangle laid clear of all others in the asked order needs no push: its edges are exact already
    for Y in ALT[:4]:
        L_=[np.linalg.norm(Y[t[i]]-Y[t[(i+1)%3]])-1 for t in T for i in range(3)]
        if max(map(abs,L_))<1e-9 and abs(Y-P0).max()<=RH+.02 and wrg(Y)==0 and not crossing(Y):
            kn={tuple(k[0]+k[1]):1 for k in []};json.dump({'P':Y.tolist(),'ids':[int(v) for v in used],'T':T.tolist(),'fold':P0.tolist(),'t':.01,'planes':D.get('planes',[])},open(out,'w'));print(f'GROW {len(faces)} triangles margin 1.0e-02 OPEN moved {abs(Y-P0).max():.3f} wrong 0 watched {np_} laid {time.time()-T0:.0f}s',flush=True);sys.exit()
if os.environ.get('QONLY'): print(f'GROW {len(faces)} not clear {time.time()-T0:.0f}s');sys.exit()
BEST_=[]
TR_=list(range(int(os.environ.get('TRY','2'))));PH2=int(os.environ.get('BESTOF','0'))      # BESTOF=k: a short try (EACH) at every slot, then the k nearest to clear go on for EACH2
if PH2: TR_=list(range(min(len(TR_),len(ALT)+2)))+[('go',k_) for k_ in range(PH2)]
for tr in TR_:
    if isinstance(tr,tuple):
      BEST_.sort(key=lambda z:-z[0]) if tr[1]==0 else None
      if tr[1]>=len(BEST_): break
      t0_,x,N,wr0=BEST_[tr[1]];os.environ['EACH']=os.environ.get('EACH2','60');NN_=NEWP;NEWP=NEWP
      t,x,N1,c1=climb(x,N,RH,int(os.environ.get('ITS2','150')),float(os.environ.get('GOAL','2e-4')))
    else:
        X=ALT[tr%len(ALT)] if os.environ.get('SPIN') else X
        x=newton(X+(rnd.normal(size=X.shape)*.01*(tr//len(ALT) if os.environ.get('SPIN') else tr))*(1 if FRZ is None else (~FRZ).reshape(m,3)))
        if not np.isfinite(x).all(): continue
        if abs(x-P0).max()>RH+float(os.environ.get('SLACK','.35')) and FRZ is not None: wr=-1;continue
        if abs(x-P0).max()>RH and FRZ is None: x=newton(P0+(X-P0)*.95*RH/abs(X-P0).max())
        N,nn=start(x)
        if os.environ.get('DRAW') or os.environ.get('HOME_'):
            ix_={int(z):k for k,z in enumerate(used)};ia,ib=(ix_[int(z)] for z in os.environ['DRAW'].split(',')) if os.environ.get('DRAW') else (None,None);hm=[ix_[int(z)] for z in os.environ.get('HOME_','').split(',') if z and int(z) in ix_];x0=x.copy();lg=[]
            for rd in range(int(os.environ.get('RDS','2'))):
                t,x,N1,c1=climb(x,N,RH,15,float(os.environ.get('GOAL','4e-3')));t,x,N1,c1,hs=draw(x,N1,RH,ia,ib,float(os.environ.get('TAU','1e-3')),int(os.environ.get('ITS','40')),home=hm,kd=3. if ia is not None else 1.);N=N1;lg.append(f'{hs[0]:.3f}->{hs[-1]:.3f}')
                if (ia is not None and abs(np.linalg.norm(x[ia]-x[ib])-1)<.04) or len(hs)<3 or hs[0]-hs[-1]<2e-3: break
            print('DREW',' '.join(lg),('ends %.2f->%.2f'%(np.linalg.norm(x0[ia]-x0[ib]),np.linalg.norm(x[ia]-x[ib])) if ia is not None else ''),f'margin {t:.1e} {time.time()-T0:.0f}s',flush=True)
        else: t,x,N1,c1=climb(x,N,RH,int(os.environ.get('ITS','25')),float(os.environ.get('GOAL','2e-4')))
    if PH2 and not isinstance(tr,tuple): BEST_.append((t,x.copy(),N1.copy(),0))
    cr=crossing(x) if t>1e-7 else ['no gap'];wr=sum((lit(a,b) in mo)!=v for (a,b),v in realised(x).items());ok=t>1e-7 and not cr and (wr==0 or not os.environ.get('STRICT'))
    if best is None or t>best[0]: best=(t,ok,len(cr))
    for cr_ in list(cr):
        if not isinstance(cr_,str): print('CROSS '+'/'.join(','.join(str(int(used[v])) for v in T[z]) for z in cr_[:2]),'watched' if any(set(q[:2])==set(cr_[:2]) for q in PR_) else 'UNWATCHED',flush=True)
    if os.environ.get('WHO'):
        s_=rs*((N1[rk]*x[rv]).sum(1)-c1[rk]);p_=np.full(np_,9.);np.minimum.at(p_,rk,s_);p_=p_ if FRP is None else np.where(FRP,9.,p_)
        print('WHO '+json.dumps([t,[[float(p_[k]),[int(used[v]) for v in T[PR_[k][0]]],[int(used[v]) for v in T[PR_[k][1]]]] for k in np.argsort(p_)[:14] if p_[k]<t+2e-4]]),flush=True)
    if os.environ.get('WHYNOT'):
        s_=rs*((N1[rk]*x[rv]).sum(1)-c1[rk]);p_=np.full(np_,9.);np.minimum.at(p_,rk,s_);e_=abs((N1[qk]*x[qv]).sum(1)-c1[qk]);F_=FRP if FRP is not None else np.zeros(np_,bool);ix=[int(used[v]) for v in range(m)]
        print('     margin of moving pairs %.1e, of frozen pairs %.1e | plane misses its shared corner by: moving %.1e, frozen %.1e'%(p_[~F_].min(),p_[F_].min() if F_.any() else 9,e_[~F_[qk]].max(),e_[F_[qk]].max() if F_[qk].any() else 0),'| crossing',[(cr_ if isinstance(cr_,str) else [[ix[v] for v in T[z]] for z in cr_[:2]],[bool(all(FRZ[3*v] for v in T[z])) for z in cr_[:2]] if not isinstance(cr_,str) else '',[k for k,q in enumerate(PR_) if not isinstance(cr_,str) and set(q[:2])==set(cr_[:2])]) for cr_ in list(cr)[:3]],flush=True)
    if os.environ.get('SLOTLOG'): print(f'   slot {tr}: gap {t:.1e}, against the order {wr}, crossings {len(cr)}, {time.time()-T0:.0f}s',flush=True)
    ok=ok and _exact(x)
    if best[0]==t: best=(t,ok,len(cr))
    if ok: json.dump({'P':x.tolist(),'ids':[int(v) for v in used],'T':T.tolist(),'fold':P0.tolist(),'t':t,'planes':[[key(a),key(b),n.tolist()] for (a,b,_,_),n in zip(PR_,N1)]},open(out,'w'));break
print(f'GROW {len(faces)} triangles moving {int((~fz).sum()) if os.environ.get("LOCAL") else m} margin {best[0] if best else -9:.1e}',('OPEN moved %.3f'%abs(x-P0).max()) if best and best[1] else (('crossing' if best[2] else 'refused: order') if best and best[0]>1e-7 else 'shut'),f'wrong {wr} {NOTE if os.environ.get("SPIN") else ""} watched {np_} {time.time()-T0:.0f}s',flush=True)
