"""Shut corners one at a time.   close_corners.py START PLAN TAG SECONDS SEED     (files k_NAME.json sheet, k_NAMEp.json patch, k_NAMEo.json order; see close_corners.sh)

For the corner with least left to do: lay a missing triangle in the open slot nearest the fold, open the sheet up and ease that corner's fan towards its folded shape, go on;
before the last triangle bring the two open ends 1 apart in small steps (gstep_ease.py, draw() in near_ease.py); then lay it. If another layer blocks it, take off a different triangle of the fan, lay the blocked one first and let that one be the last. If that fails too, undo, and lift a few triangles nearby next time.
env RH=room, GOAL=gap, HOLD0=corners that may not move, ONLY=corners to shut, or RING=patch whose corners to shut, ELOC=how many steps around the corner may move while easing, ONE=one corner and stop"""
from disks import *
import subprocess,os,sys,random,time,collections,shutil
ids=lambda n:{at[f] for f in json.load(open(f'k_{n}p.json'))['patch']}
b,pl,tag,secs,sd=sys.argv[1:6];random.seed(int(sd));t0=time.time();secs=float(secs);T=ids(pl);q=sorted(T);O={(q[a],q[c]) for a,c in json.load(open(f'k_{pl}o.json'))['order']};L={at[x] for x in json.load(open(os.environ['CORE']))['patch']} if os.environ.get('CORE') else set()
STA=collections.defaultdict(set)
for i_,t_ in enumerate(tri):
    for v_ in t_: STA[v_].add(i_)
prs=collections.defaultdict(set)
for a,c in O: prs[a].add(c);prs[c].add(a)
n=0
def test(S,sh,new=None):
    if len(S)>45 and new is not None:      # corners close to the new triangle first, then everything
        o=test1(S,sh,'16',int(os.environ.get('T1','75')),{'LOCAL':'4','NEWT':','.join(map(str,tri[new]))})
        if o: return o
        if not os.environ.get('WIDE'): return None
        return test1(S,sh,'4',60,{'LOCAL':'12','NEWT':','.join(map(str,tri[new]))})
    return None
def test1(S,sh,try_='3',tl=40,ex={}):
    global n;n+=1;q=sorted(S);r={i:k for k,i in enumerate(q)};t=f'sw_{tag}';out=f'{t}_{n%40}.json'
    json.dump({'patch':[F1[i] for i in q]},open(t+'p.json','w'));json.dump({'order':[[r[a],r[c]] for a,c in O if a in r and c in r]},open(t+'o.json','w'))
    e={**os.environ,'OMP_NUM_THREADS':'1','SPIN':'1','STRICT':'1','TRY':try_,'ITS':os.environ.get('ITS_','60'),'DL':'.05','PREV':sh,'ORDER':t+'o.json','PATCH':'@'+t+'p.json'}
    if len(S)>45: e.update(WATCH='1',CAP='.3')
    e.update(ex)
    nw_=set(map(int,e['NEWT'].split(','))) if e.get('NEWT') else None
    X=[i for i in S if nw_ is None or set(tri[i])!=nw_]
    if nw_ is None: return None
    e.update(HOLD=','.join(map(str,sorted(fin(X)&HOLD0 if HOLD0 else fin(X)))))
    g=subprocess.run(['timeout',str(tl),'python3','gstep_ease.py','base_6_1.json','1','7',str(tl),out,str(random.randrange(10**6))],env=e,capture_output=True,text=True).stdout
    return out if 'OPEN' in g else None
def fin(X):
    c=collections.Counter(v for i in X for v in tri[i]);f={v for v,k in c.items() if k==7}
    for _ in range(int(os.environ.get('DEEP','0'))):
        n_=collections.defaultdict(set)
        for i in X:
            for v in tri[i]: n_[v]|=set(tri[i])
        f={v for v in f if n_[v]<=f}
    return f

HOLD0={int(v) for v in os.environ.get('HOLD0','').split(',') if v}
S=ids(b);sh=f'k_{b}.json';shutil.copy(sh,f'sw_{tag}_cur.json');sh=f'sw_{tag}_cur.json';bad=collections.Counter()
def keep(S,o):
    global sh;shutil.copy(o,f'sw_{tag}_cur.json');q=sorted(S);r={i:k for k,i in enumerate(q)};shutil.copy(o,f'k_{tag}.json')
    json.dump({'patch':[F1[i] for i in q]},open(f'k_{tag}p.json','w'));json.dump({'order':[[r[a],r[c]] for a,c in O if a in r and c in r]},open(f'k_{tag}o.json','w'))
def rd_(h): D=json.load(open(h));return {v:np.array(p) for v,p in zip(D['ids'],D['P'])}
def ease(X,h,v,ends=None,rds=2,tl=100):
    "open up and ease the fan at v towards its folded shape; ends = two corners to bring 1 apart"
    q=sorted(X);r={i:k for k,i in enumerate(q)};t=f'sw_{tag}_e';json.dump({'patch':[F1[i] for i in q]},open(t+'p.json','w'));json.dump({'order':[[r[a],r[c]] for a,c in O if a in r and c in r]},open(t+'o.json','w'))
    H=sorted({w for i in X if v in tri[i] for w in tri[i]});F_=fin(X)&HOLD0 if HOLD0 else fin(X);H=[w for w in H if w not in F_]
    if os.path.exists(t+'.json'): os.remove(t+'.json')
    e={**os.environ,'OMP_NUM_THREADS':'1','STRICT':'1','TRY':'1','ITS':'40','RDS':str(rds),'TAU':'1e-3','GOAL':'5e-3','DL':'.05','WATCH':'1','CAP':'.3','PREV':h,'ORDER':t+'o.json','PATCH':'@'+t+'p.json','LOCAL':os.environ.get('ELOC','30'),'NEWT':','.join(map(str,H)),'HOME_':','.join(map(str,H)),'HOLD':','.join(map(str,sorted(F_)))}
    if ends: e['DRAW']=f'{ends[0]},{ends[1]}'
    g=subprocess.run(['timeout',str(tl),'python3','gstep_ease.py','base_6_1.json','1','7',str(tl),t+'.json','1'],env=e,capture_output=True,text=True).stdout
    return (t+'.json' if 'OPEN' in g and os.path.exists(t+'.json') else None),next((l[:150] for l in g.splitlines() if 'DREW' in l),'')
# close corners one at a time: take the unfinished corner with the fewest missing triangles that touches a finished one, lay its gap shut, else undo and try the next
deep0=fin(S);RING={int(z) for z in os.environ['ONLY'].split(',')} if os.environ.get('ONLY') else {v for i in ids(os.environ['RING']) for v in tri[i]} if os.environ.get('RING') else None;full=collections.Counter(v for t in tri for v in t);fail=collections.Counter({int(z):int(os.environ.get('FAIL0','0')) for z in os.environ.get('ONLY','').split(',') if z and int(os.environ.get('FAIL0','0'))});print(len(S),'triangles',len(deep0),'finished corners',flush=True)
def star(v): return STA[v]
while time.time()-t0<secs:
    c=collections.Counter(v for i in S for v in tri[i]);F=fin(S)
    C=[v for v in c if c[v]<7 and full[v]==7 and (not RING or v in RING)]
    if not C: print('all closed');break
    nbr=collections.defaultdict(set)
    for i in S:
        for v in tri[i]: nbr[v]|=set(tri[i])
    v=min(C,key=lambda v:(1.5*fail[v]+.7*(7-c[v])-.5*len(nbr[v]&F)+random.random()*1.5));S0,sh0=set(S),sh;cur=f'sw_{tag}_c.json';shutil.copy(sh,cur);X=set(S);h=sh
    if fail[v]:      # second time round: lift some triangles at and near this corner that touch no finished corner
        cand=[j for u in tri_of(v) for j in STA[u] if j in X and not set(tri[j])&F] if False else [j for j in X if set(tri[j])&(nbr[v]|{v}) and not set(tri[j])&(F&HOLD0 if HOLD0 else F)];random.shuffle(cand);k=random.choice([0,1,1,2,3,4,5]);R=set()
        for j in cand:
            if len(R)<k and disk(X-R-{j}): R.add(j)
        X-=R
    else: R=set()
    need=(set(star(v))-X)|{j for j in R if v not in tri[j]};ok=True;miss=0;wide_=False
    while need and ok and time.time()-t0<secs:
        at_=[x for x in need if any(j in X for j in nb(x)) and disk(X|{x})];at_.sort(key=lambda x:(v not in tri[x],random.random()));ok=False
        for x in at_:
            last=v in tri[x] and len([z for z in star(v) if z not in X])==1 and x in star(v)
            if last:
                a_,b_=[w for w in tri[x] if w!=v];P_=rd_(h);d_=np.linalg.norm(P_[a_]-P_[b_]) if a_ in P_ and b_ in P_ else 1
                if abs(d_-1)>.05:
                    o2,msg=ease(X,h,v,(a_,b_),8,240)
                    if o2: shutil.copy(o2,cur);h=cur;P_=rd_(h);print(f'   {v}: ends {d_:.2f} -> {np.linalg.norm(P_[a_]-P_[b_]):.2f}',flush=True)
            t1_=time.time();o=test(X|{x},h,x);print(f'   {v}: {x} {"last " if last else "" if v in tri[x] else "(put back) "}{"on" if o else "NOT on"} {time.time()-t1_:.0f}s, {len([z for z in star(v) if z not in X])-(1 if o and v in tri[x] else 0)} left',flush=True)
            if o:
                X=X|{x};shutil.copy(o,cur);h=cur;need.discard(x);ok=True
                if v in tri[x] and not last:
                    o2,_=ease(X,h,v)
                    if o2: shutil.copy(o2,cur)
                break
            if v in tri[x] and len([z for z in star(v) if z not in X])==1: break
        if not ok and not wide_ and need and len([z for z in star(v) if z not in X])>1:
            o2,_=ease(X,h,v,None,4,150);wide_=True
            if o2: shutil.copy(o2,cur);h=cur;ok=True;continue
        if not ok and need and all(v not in tri[j] for j in need): ok=True;break      # the corner is shut; a lifted triangle may stay off
    # blocked at the last triangle: let another triangle of the fan be the last one
    lastx=[z for z in star(v) if z not in X]
    if len(lastx)==1 and not need-set(lastx):
        x=lastx[0];done_=set()
        for turn in range(int(os.environ.get('TURNS','4'))):
            if time.time()-t0>secs: break
            C_=[j for j in star(v) if j in X and j not in done_ and not (set(tri[j])-{v})&({0}) and disk(X-{j}) and any(k_ in X-{j} for k_ in nb(x))]
            C_=[j for j in C_ if len([k_ for k_ in nb(j) if k_ in X])==1] or C_      # an end of the fan
            if not C_: break
            y=random.choice(C_);done_.add(y);X1=X-{y};h1=f'sw_{tag}_t.json';D_=json.load(open(h));q_=sorted(X);k_=[i for i,f in enumerate(q_) if f!=y];us=sorted({v_ for i in k_ for v_ in D_['T'][i]});m_={v_:i for i,v_ in enumerate(us)}
            json.dump({'P':[D_['P'][i] for i in us],'ids':[D_['ids'][i] for i in us],'T':[[m_[v_] for v_ in D_['T'][i]] for i in k_],'fold':[D_['fold'][i] for i in us],'planes':D_.get('planes',[]),'t':D_.get('t',0)},open(h1,'w'))
            g1=ok1=False
            for z,la in ((x,False),(y,True)):
                if la:
                    a_,b_=[w for w in tri[z] if w!=v];P_=rd_(h1)
                    if a_ in P_ and b_ in P_ and abs(np.linalg.norm(P_[a_]-P_[b_])-1)>.05:
                        o2,_=ease(X1,h1,v,(a_,b_),8,240)
                        if o2: shutil.copy(o2,h1)
                o=test(X1|{z},h1,z);ok1=bool(o)
                if not o: break
                X1=X1|{z};shutil.copy(o,h1)
                if not la:
                    o2,_=ease(X1,h1,v)
                    if o2: shutil.copy(o2,h1)
            print(f'   {v}: turn {turn+1}, {x} on first and {y} last: {"shut" if ok1 else ("blocked at the last" if x in X1 else "blocked at once")}',flush=True)
            if ok1: X=X1;shutil.copy(h1,cur);h=cur;break
            if x in X1: X=X1;shutil.copy(h1,cur);h=cur;x=y      # go on from here
    shut=all(z in X for z in star(v))
    if shut and len(fin(X))>len(F) : S=X;keep(S,h);fail=collections.Counter({a:b*.6 for a,b in fail.items()});print(f'{time.time()-t0:.0f}s closed {v}: {len(S)} triangles, {len(fin(S))} finished, far {max(abs(p_-f_).max() for p_,f_ in zip(*(np.array(json.load(open(sh))[k_]) for k_ in ("P","fold")))):.3f}'+(f' (off: {sorted(need)})' if need else ''),flush=True)
    elif os.environ.get('ONE'): print('gave up',flush=True);break
    else: fail[v]+=1;sh=f'sw_{tag}_cur.json';print(f'{time.time()-t0:.0f}s {v} not shut, {len([z for z in star(v) if z not in X])} left (lifted {len(R)})',flush=True)
