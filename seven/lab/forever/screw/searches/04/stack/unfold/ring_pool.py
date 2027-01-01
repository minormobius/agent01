"""Four workers shut different corners of one sheet.   ring_pool.py START PLAN TAG ROOM SECONDS SEED    (k_ files as in close_corners.py)

Shutting a corner moves only corners within a few steps of it, so a result that started from an older sheet is merged when the corners it moved are untouched since. Every new sheet must pass check_plain.py and true_order.py.
After EVERY corners shut, or five failures, the whole sheet is opened wide again (openall.sh): the local moves slowly use up the gaps elsewhere.
HOLD0 lists corners that never move, in a closing or an opening. With RATCHET=k every corner at least k steps from the rim joins them after each good opening."""
import sys,os,subprocess,random,time,collections,shutil,json
from disks import *
ids=lambda n:{at[f] for f in json.load(open(f'k_{n}p.json'))['patch']}
st,pl,tag,room,secs,sd=sys.argv[1:7];random.seed(int(sd));t0=time.time();W=int(os.environ.get('W','4'));T=ids(pl);q0=sorted(T);O=[(q0[a],q0[b]) for a,b in json.load(open(f'k_{pl}o.json'))['order']]
RING={v for i in ids(os.environ['RING']) for v in tri[i]};full=collections.Counter(v for t in tri for v in t);STAR=collections.defaultdict(set)
for i,t in enumerate(tri):
    for v in t: STAR[v].add(i)
def rd(n): D=json.load(open(f'k_{n}.json'));return {v:np.array(p) for v,p in zip(D['ids'],D['P'])},{v:np.array(p) for v,p in zip(D['ids'],D['fold'])},D
def cp(a,b):
    for x in ('','p','o'): shutil.copy(f'k_{a}{x}.json',f'k_{b}{x}.json')
cp(st,tag);fail=collections.Counter();since=0;nf=0;run={};ver=0;k=0;cp(tag,f'{tag}_v0')
def fin(X): c=collections.Counter(v for i in X for v in tri[i]);return {v for v in c if c[v]==7},c
def good(n):
    shutil.copy(f'k_{n}.json',f'sheets/{n}.json');shutil.copy(f'k_{n}p.json',f'patches/{n}.json');shutil.copy(f'k_{n}o.json',f'patches/{n}_order.json')
    o=subprocess.run(['python3','check_plain.py',f'k_{n}.json'],capture_output=True,text=True).stdout;u=subprocess.run(['python3','true_order.py',n],capture_output=True,text=True).stdout
    return 'far edge: 0 | on one shared corner: 0' in o and 'against 0, mixed 0' in u
def write(n,P,F,X,planes):
    q=sorted(X);us=sorted({v for i in q for v in tri[i]});m={v:i for i,v in enumerate(us)};r={i:j for j,i in enumerate(q)}
    json.dump({'P':[P[v].tolist() for v in us],'ids':us,'T':[[m[v] for v in tri[i]] for i in q],'fold':[F[v].tolist() for v in us],'planes':planes,'t':1e-3},open(f'k_{n}.json','w'));json.dump({'patch':[F1[i] for i in q]},open(f'k_{n}p.json','w'));json.dump({'order':[[r[a],r[b]] for a,b in O if a in r and b in r]},open(f'k_{n}o.json','w'))
from scipy.sparse import csr_matrix,identity
from scipy.sparse.linalg import splu
def polish(P,X):
    us=sorted({v for i in X for v in tri[i]});m={v:i for i,v in enumerate(us)};E=np.array(sorted({tuple(sorted((m[tri[i][a]],m[tri[i][b]]))) for i in X for a,b in ((0,1),(1,2),(0,2))}));x=np.array([P[v] for v in us]);k=len(E)
    for _ in range(12):
        w=x[E[:,0]]-x[E[:,1]];g=(1-(w*w).sum(1))/2
        if abs(g).max()<1e-15: break
        J=csr_matrix((np.c_[w,-w].ravel(),(np.repeat(np.arange(k),6),np.c_[3*E[:,[0]]+[0,1,2],3*E[:,[1]]+[0,1,2]].ravel())),shape=(k,3*len(us)));x=x+(J.T@splu((J@J.T+1e-13*identity(k)).tocsc()).solve(g)).reshape(-1,3)
    return {v:x[i] for v,i in m.items()}
def deep(n,k):      # corners at least k steps from the rim
    S=ids(n);ne=collections.defaultdict(set)
    for i in S:
        for a in tri[i]: ne[a]|=set(tri[i])
    c=collections.Counter(v for i in S for v in tri[i]);d={v:0 for v in c if c[v]<7};q=list(d)
    for v in q:
        for w in ne[v]:
            if w not in d: d[w]=d[v]+1;q.append(w)
    return {v for v in d if d[v]>=k}
HELD={int(z) for z in os.environ.get('HOLD0','0').split(',')};P00=None
def ratchet(n,more=True):      # freeze for good everything that is now deep; check that what was frozen has not moved
    global HELD,P00
    P,_,_=rd(n)
    if P00: m=max(abs(P[v]-P00[v]).max() for v in P00);assert m==0,('a frozen corner moved',m)
    if more and os.environ.get('RATCHET'): HELD|=deep(n,int(os.environ['RATCHET']))
    P00={v:P[v] for v in HELD};os.environ['HOLD0']=','.join(map(str,sorted(HELD)));say('frozen for good:',len(HELD),'corners')
say=lambda *a: print(f'{time.time()-t0:.0f}s',*a,flush=True)
ratchet(tag)
while time.time()-t0<float(secs):
    S=ids(tag);F,c=fin(S);C=[v for v in c if c[v]<7 and full[v]==7 and v in RING and v not in run]
    if not C and not run: say('ring shut');break
    drain=since>=int(os.environ.get('EVERY','4')) or nf>=5
    if drain and not run:
        o=subprocess.run(['bash','openall.sh',tag,f'{tag}_w',str(float(room)+.005)],capture_output=True,text=True).stdout.strip()
        if os.path.exists(f'k_{tag}_w.json') and good(f'{tag}_w'): ver+=1;cp(f'{tag}_w',tag);cp(tag,f'{tag}_v{ver}');say('opened wide',o);ratchet(tag,float(o.split()[-1])>=5e-3)
        else: say('opening failed',o)
        since=nf=0;drain=False
    while len(run)<W and C and not drain:
        nb_={v:len({w for i in STAR[v] for w in tri[i]}&F) for v in C};v=min(C,key=lambda v:1.5*fail[v]+.7*(7-c[v])-.5*nb_[v]+random.random()*1.5);C.remove(v);k+=1
        e={**os.environ,'ONE':'1','ONLY':str(v),'FAIL0':str(max(0,round(fail[v]))),'RH':room};tg=f'{tag}w{k%40}';[os.path.exists(f'k_{tg}{x}.json') and os.remove(f'k_{tg}{x}.json') for x in ('','p','o')]
        run[v]=(subprocess.Popen(['python3','close_corners.py',f'{tag}_v{ver}',pl,tg,os.environ.get('ONESECS','900'),str(random.randrange(10**6))],env=e,stdout=open(f'cn_{tg}.txt','w'),stderr=subprocess.STDOUT),tg,ver,time.time())
    time.sleep(2)
    for v,(p,tg,v0,tt) in list(run.items()):
        if p.poll() is None: continue
        del run[v]
        if not os.path.exists(f'k_{tg}.json') or not STAR[v]<=ids(tg): fail[v]+=1;nf+=1;say(f'{v} not shut ({time.time()-tt:.0f}s)');continue
        if v0==ver: cp(tg,f'{tag}_t');how='direct'
        else:
            A,_,DA=rd(f'{tag}_v{v0}');B,F_,DB=rd(tg);N,F2,DN=rd(tag);mv={w for w in A if w not in B or abs(A[w]-B[w]).max()>1e-12}|{w for w in B if w not in A};m2={w for w in A if w not in N or abs(A[w]-N[w]).max()>1e-12}|{w for w in N if w not in A}
            X0,XB,XN=ids(f'{tag}_v{v0}'),ids(tg),ids(tag)
            sz=lambda D_,w: abs(A[w]-D_[w]).max() if w in A and w in D_ else 9.
            both={w for w in mv&m2 if min(sz(B,w),sz(N,w))>4e-3};mv={w for w in mv if w not in m2 or sz(B,w)>=sz(N,w)}
            if both: say(f'{v} shut on an older sheet, overlaps ({len(both)} corners); again later');fail[v]=max(0,fail[v]-.5);continue
            P={**N,**{w:B[w] for w in mv if w in B}};X=(XN-(X0-XB))|(XB-X0);P=polish(P,X);ks={json.dumps(z[:2]) for z in DN['planes']};write(f'{tag}_t',P,{**F2,**F_},X,DN['planes']+[z for z in DB['planes'] if json.dumps(z[:2]) not in ks]);how='merged'
            E_=max(abs(np.linalg.norm(P[tri[i][a]]-P[tri[i][b]])-1) for i in X for a,b in ((0,1),(1,2),(0,2)))
            if E_>1e-12 or not disk(X): say(f'{v} merge has bad edges {E_:.1e}');fail[v]=max(0,fail[v]-.5);continue
        if not good(f'{tag}_t'): say(f'{v} {how}: fails the check');fail[v]+=.5;continue
        since+=1;ver+=1;cp(f'{tag}_t',tag);cp(tag,f'{tag}_v{ver}');P,G,_=rd(tag);S=ids(tag);fail=collections.Counter({a:b*.7 for a,b in fail.items()});say(f'SHUT {v} {how}: {len(S)} triangles, {len(fin(S)[0])} finished, far {max(abs(P[w]-G[w]).max() for w in P):.3f} ({time.time()-tt:.0f}s)')
for p,*_ in run.values(): p.terminate()
