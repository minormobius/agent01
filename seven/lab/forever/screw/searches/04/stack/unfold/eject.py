"""Grow a sheet by swapping: lay a missing triangle; when it is stuck, take off what is in its way, lay it, and lay the rest again in another order.
eject.py START PLAN TAG ROOM SECONDS SEED     k_ files as in close_corners.py; env RING, SLACK, GOAL, CLR. Steps down are allowed for a while; the best sheet is kept in k_TAG."""
import sys,os,subprocess,random,time,collections,shutil,json
from disks import *
st,pl,tag,room,secs,sd=sys.argv[1:7];random.seed(int(sd));t0=time.time();secs=float(secs)
ids=lambda n:{at[f] for f in json.load(open(f'k_{n}p.json'))['patch']}
T=ids(pl);q0=sorted(T);O=[(q0[a],q0[b]) for a,b in json.load(open(f'k_{pl}o.json'))['order']];full=collections.Counter(v for t in tri for v in t)
STAR=collections.defaultdict(set)
for i,t in enumerate(tri):
    for v in t: STAR[v].add(i)
RING={v for i in ids(os.environ['RING']) for v in tri[i]};WANT={i for v in RING if full[v]==7 for i in STAR[v]}&T;key={tuple(sorted(t)):i for i,t in enumerate(tri)}
say=lambda *a:print(f'{time.time()-t0:.0f}s',*a,flush=True);N_=0;D0={**os.environ,'OMP_NUM_THREADS':'1','STRICT':'1','RH':room,'WATCH':'1','CAP':'.3','HOLD':'0'}
if os.environ.get('NOORDER'): D0['STRICT']=''      # the layer order is a hint only: a sheet need only be free of crossings (check the order of the result with true_order.py)
def fin(X): c=collections.Counter(v for i in X for v in tri[i]);return {v for v in RING if c[v]==7}
def po(X,n):
    q=sorted(X);r={i:k for k,i in enumerate(q)};json.dump({'patch':[F1[i] for i in q]},open(n+'p.json','w'));json.dump({'order':[[r[a],r[b]] for a,b in O if a in r and b in r]},open(n+'o.json','w'))
def rd(h): D=json.load(open(h));return {v:np.array(p) for v,p in zip(D['ids'],D['P'])}
def cut(X,Y,h,out):      # the sheet X without the triangles of Y
    D=json.load(open(h));q=sorted(X);k_=[i for i,f in enumerate(q) if f not in Y];us=sorted({z for i in k_ for z in D['T'][i]});m_={z:i for i,z in enumerate(us)}
    json.dump({'P':[D['P'][i] for i in us],'ids':[D['ids'][i] for i in us],'T':[[m_[z] for z in D['T'][i]] for i in k_],'fold':[D['fold'][i] for i in us],'planes':D.get('planes',[]),'t':D.get('t',0)},open(out,'w'))
def lay(X,h,x,tl=75):
    "try to lay x; gives the new sheet, or what is in its way"
    global N_;N_+=1;X1=X|{x};n=f'ej_{tag}_{N_%6}';po(X1,n)
    if os.path.exists(n+'.json'): os.remove(n+'.json')
    e={**D0,'SPIN':'1','TRY':'16','ITS':'60','DL':'.05','WHO':'1','EACH':'25','PREV':h,'ORDER':n+'o.json','PATCH':'@'+n+'p.json','LOCAL':'4','NEWT':','.join(map(str,tri[x]))}
    g=subprocess.run(['timeout',str(tl),'python3','gstep_ease.py','base_6_1.json','1','7',str(tl),n+'.json',str(random.randrange(10**6))],env=e,capture_output=True,text=True).stdout
    if 'OPEN' in g and os.path.exists(n+'.json'): return n+'.json',None
    L=sorted((json.loads(l[4:]) for l in g.splitlines() if l.startswith('WHO')),key=lambda z:-z[0])[:4];c=collections.Counter()
    for t,R in L:
        for z in {key[tuple(sorted(q))] for p,a,b in R for q in (a,b)}-{x}: c[z]+=1
    return None,c
def draw(X,h,x):
    "a triangle whose three corners are all there: bring its open side to length 1 first"
    P=rd(h);t=tri[x]
    if not all(v in P for v in t): return h
    a,b=max(((t[i],t[(i+1)%3]) for i in range(3)),key=lambda q:abs(np.linalg.norm(P[q[0]]-P[q[1]])-1))
    if abs(np.linalg.norm(P[a]-P[b])-1)<.05: return h
    n=f'ej_{tag}_d';po(X,n);v=next(w for w in t if w not in (a,b));H=sorted({w for i in X if v in tri[i] for w in tri[i]}-{0})
    if os.path.exists(n+'.json'): os.remove(n+'.json')
    e={**D0,'TRY':'1','ITS':'40','RDS':'6','TAU':'1e-3','GOAL':'5e-3','DL':'.05','EACH':'40','PREV':h,'ORDER':n+'o.json','PATCH':'@'+n+'p.json','LOCAL':'4','NEWT':','.join(map(str,H)),'HOME_':','.join(map(str,H)),'DRAW':f'{a},{b}'}
    subprocess.run(['timeout','200','python3','gstep_ease.py','base_6_1.json','1','7','200',n+'.json','1'],env=e,capture_output=True,text=True)
    if os.path.exists(n+'.json'): shutil.copy(n+'.json',n+'k.json');return n+'k.json'
    return h
def keep(X,h,n): shutil.copy(h,f'k_{n}.json');po(X,f'k_{n}')
def good(n):
    for a,b in (('','sheets/%s.json'),('p','patches/%s.json'),('o','patches/%s_order.json')): shutil.copy(f'k_{n}{a}.json',b%n)
    return 'far edge: 0 | on one shared corner: 0' in subprocess.run(['python3','check_plain.py',f'k_{n}.json'],capture_output=True,text=True).stdout and (bool(os.environ.get('NOORDER')) or 'against 0, mixed 0' in subprocess.run(['python3','true_order.py',n],capture_output=True,text=True).stdout)
S=ids(st);cur=f'ej_{tag}_cur.json';shutil.copy(f'k_{st}.json',cur);best=(len(fin(S)),len(S));keep(S,cur,tag);bad=collections.Counter();tabu={};step=0;laid=0;low=0;ver=0;say(len(S),'triangles',best[0],'finished')
while time.time()-t0<secs:
    step+=1;C=[x for x in WANT-S if any(j in S for j in nb(x)) and disk(S|{x})]
    if not C: say('nothing left to lay');break
    w=lambda x:1.2*bad[x]-.25*sum(len(STAR[v]&S) for v in tri[x] if v in RING)+random.random()*2-(0 if tabu.get(x,-99)<step-8 else -2)
    x=min(C,key=w);h=draw(S,cur,x);o,c=lay(S,h,x);Y=set()
    if not o and c:      # stuck: what is in the way comes off, at most 4, none that was only just laid
        B=[z for z in c if z in S and tabu.get(z,-99)<step-10];B.sort(key=lambda z:-c[z]-random.random()+.4*len([v for v in tri[z] if v in RING and len(STAR[v]&S)==7]));m=random.choice([1,2,2,3,4])
        ok_=lambda Z:disk(S-Z|{x}) and disk(S-Z) and any(j in S-Z for j in nb(x))
        for z in B[:8]:
            if len(Y)<m and ok_(Y|{z}): Y|={z}
        if Y: n2=f'ej_{tag}_x.json';cut(S,Y,cur,n2);o,c2=lay(S-Y,draw(S-Y,n2,x),x)
    if o: S=(S-Y)|{x};shutil.copy(o,cur);tabu[x]=step;laid+=1;bad[x]*=.5
    else: bad[x]+=1
    if Y or o: say(x,'on' if o else 'stuck',f'after taking off {sorted(Y)}' if Y else '',f'| {len(S)} triangles, {len(fin(S))} finished')
    else: say(x,'stuck')
    now=(len(fin(S)),len(S))
    if o and now>best:
        keep(S,cur,f'{tag}_t')
        if good(f'{tag}_t'): best=now;low=step;ver+=1;keep(S,cur,tag);keep(S,cur,f'{tag}_v{ver}');say('BEST',best[1],'triangles',best[0],'finished')
        else: say('fails the check, back');S=ids(tag);shutil.copy(f'k_{tag}.json',cur)
    if laid>=8:
        keep(S,cur,f'{tag}_o');g=subprocess.run(['bash','openall.sh',f'{tag}_o',f'{tag}_w',str(float(room)+.005)],env={**os.environ,'HOLD0':'0'},capture_output=True,text=True).stdout.strip();laid=0
        if os.path.exists(f'k_{tag}_w.json'): shutil.copy(f'k_{tag}_w.json',cur)
        say('opened',g)
    if step-low>60 or len(S)<best[1]-10: say('back to the best');S=ids(tag);shutil.copy(f'k_{tag}.json',cur);low=step;bad.clear();tabu.clear()
