"""One growth step: lay new triangles on an open sheet and raise the gaps again.   gstep.py BASE CENTRE RADIUS SECONDS OUT SEED    env PATCH, ORDER, PREV=open sheet {P,ids}, RH=how far corners may be from the fold, GOAL=gap to stop at"""
S0=open("near.py").read();exec(S0[:S0.index("if os.environ.get('PULL'): pull(")])
# one growth step: PREV = open sheet {P,ids}; the new triangles are laid on by carrying their neighbour's position, then the gaps are raised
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
oo=[lit(*p) for p in map(tuple,json.load(open(os.environ['ORDER']))['order'])];assert SV.solve(assumptions=oo);mo=set(SV.get_model())
best=None
for tr in range(int(os.environ.get('TRY','3'))):
    x=X+(rnd.normal(size=X.shape)*.004*tr);x=newton(x)
    if not np.isfinite(x).all() or abs(x-P0).max()>RH: x=newton(P0+.6*(X-P0))
    if not np.isfinite(x).all(): continue
    u=x-P0;N=[]
    for a,b,sh,cs in PR_:
        if cs is None: N.append(norm[over[fl[a]]]*(1 if lit(fl[a],fl[b]) in mo else -1));continue
        va,vb=T[a],T[b];bs={img[used[v]]:v for v in vb};vv=[(v,bs[img[used[v]]]) for v in va if img[used[v]] in bs and bs[img[used[v]]]!=v];op=cs+[mid(cs)]
        N.append(max(op,key=lambda t:(min((t@(u[i_]-u[j_]) for i_,j_ in vv),default=0),t@mid(cs))))
    t,x,N1,c1=climb(x,np.array(N),RH,int(os.environ.get('ITS','25')),float(os.environ.get('GOAL','2e-4')));cr=crossing(x) if t>1e-7 else ['no gap'];ok=t>1e-7 and not cr
    if best is None or t>best[0]: best=(t,ok)
    if ok: json.dump({'P':x.tolist(),'ids':[int(v) for v in used],'T':T.tolist(),'fold':P0.tolist(),'t':t},open(out,'w'));break
print(f'GROW {len(faces)} triangles margin {best[0] if best else -9:.1e}',('OPEN moved %.3f'%abs(x-P0).max()) if best and best[1] else 'shut',flush=True)
