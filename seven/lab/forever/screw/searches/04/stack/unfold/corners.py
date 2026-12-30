"""Grow an open sheet one triangle at a time, corners nearest to finished first, moving only the corners close by in small steps.   corners.py ORDERS START_PATCH START_SHEET TAG SECONDS SEED"""
import json,sys,subprocess,os,random,time,collections
cand,ps,sh,tag,secs,sd=sys.argv[1:7];random.seed(int(sd));secs=float(secs);t0=time.time();F=sorted(json.load(open(os.environ.get('RING','ring_124.json')))['patch']);at={f:i for i,f in enumerate(F)};tri=json.load(open(os.environ.get('TRI','ring_124_corners.json')));OL=[{tuple(p) for p in o} for o in json.load(open(cand))];S=[at[f] for f in json.load(open(ps))['patch']]
E=collections.defaultdict(list)
for i,t in enumerate(tri):
    for a,b in ((0,1),(1,2),(0,2)): E[frozenset((t[a],t[b]))].append(i)
nb=collections.defaultdict(set)
for l in E.values():
    for a in l: nb[a]|=set(l)-{a}

def write(q,O):
    q=sorted(q);mp={i:n for n,i in enumerate(q)};json.dump({'patch':[F[i] for i in q]},open(f'gw_{tag}_p.json','w'));json.dump({'order':[[mp[a],mp[b]] for a,b in O if a in mp and b in mp]},open(f'gw_{tag}_o.json','w'))
relaxed=0
def test(q,prev,o,O,more={}):
    write(q,O);r=subprocess.run(['timeout',more.get('TL',os.environ.get('TLIM','200')),'python3',os.environ.get('STEP','gstep.py'),'base_6_1.json','1',os.environ.get('RAD','6'),'60',o,str(random.randrange(10**6))],env={**os.environ,'SPIN':'1','OMP_NUM_THREADS':'1','PREV':prev,'ORDER':f'gw_{tag}_o.json','PATCH':f'@gw_{tag}_p.json',**more},capture_output=True,text=True);g=[l for l in r.stdout.split('\n') if l.startswith('GROW')];return g[0] if g else 'GROW failed '+r.stderr[-200:]
core={at[f] for f in json.load(open(os.environ['CORE']))['patch']} if os.environ.get('CORE') else set()
on=lambda O,q:frozenset((a,b) for a,b in O if a in q and b in q)
def connected(q):
    q=set(q);st=[next(iter(q))];se=set(st)
    while st:
        for b in nb[st.pop()]&q-se: se.add(b);st.append(b)
    return len(se)==len(q)
D0=json.load(open(os.environ['ORDER0']));q0=sorted(S)
cur=frozenset((q0[a],q0[b]) for a,b in D0['order']);bestn=0;n=0;K=5;bad=collections.Counter();stats=collections.Counter()

STA=collections.defaultdict(set)
for i,t in enumerate(tri):
    for v in t: STA[v].add(i)
full=lambda S:sum(len(x)==7 and x<=set(S) for x in STA.values())
Q={'QUICK':'1','SPIN':'1','STEP':'gstep.py'};os.environ['STEP']='gstep.py';laid=pushed=0;since=0
def take(add,o,O,how):
    global S,cur,sh,bestn
    S=S+add;cur=on(O,set(S));os.replace(o,f'gw_{tag}_cur.json');sh=f'gw_{tag}_cur.json'
    if len(S)>bestn:
        bestn=len(S);os.system(f'cp {sh} gw_{tag}_best.json');write(S,cur);os.system(f'cp gw_{tag}_p.json gw_{tag}_bestp.json; cp gw_{tag}_o.json gw_{tag}_besto.json');print(f'{time.time()-t0:.0f}s BEST {bestn} corners done {full(S)} {how} laid {laid} pushed {pushed} | {g_[:110]}',flush=True)
def front():
    ss=set(S);C=[O for O in OL if on(O,ss)==cur];fr=sorted({b for a in S for b in nb[a]}-ss,key=lambda b:(bad[b],-len(nb[b]&ss),-sum(len(STA[v]&ss) for v in tri[b]),random.random()));return ss,C,fr
def opts(C,ss,add):
    op=list({on(O,ss|set(add)):O for O in C}.values());random.shuffle(op);return op
def relax(its='20'):
    global sh
    ss,C,_=front();r=test(list(S),sh,f'gw_{tag}_x.json',C[0],{'GOAL':'3e-2','ITS':its,'TRY':'1','QUICK':'','SPIN':'','TL':'240'})
    if 'OPEN' in r: os.replace(f'gw_{tag}_x.json',f'gw_{tag}_cur.json');sh=f'gw_{tag}_cur.json'
    print(f'{time.time()-t0:.0f}s opened wider',r[:110],flush=True);return 'OPEN' in r

LV=[{'LOCAL':'3','DL':'.05','TRY':'3','TL':'70'},{'LOCAL':'5','DL':'.05','WATCH':'1','CAP':'.3','TRY':'4','TL':'100'},{'DL':'.03','WATCH':'1','CAP':'.3','TRY':'3','TL':'120'}]
age=collections.Counter();since=0;closed0=full(S)
while time.time()-t0<secs and len(S)<len(F):
    ss=set(S);C=[O for O in OL if on(O,ss)==cur]
    if not C: print('no listed order fits');break
    # work on the corner nearest to being finished; a triangle that failed waits
    fr={b for a in S for b in nb[a]}-ss
    if not fr: break
    val=lambda b:max(len(STA[v]&ss) for v in tri[b] if len(STA[v])==7) if any(len(STA[v])==7 for v in tri[b]) else 0
    fr=sorted(fr,key=lambda b:(bad[b],-len(nb[b]&ss),-val(b),random.random()));b=fr[0];lv=min(bad[b],2);won=False
    for O in opts(C,ss,[b])[:3]:
        n+=1;o=f'gw_{tag}_{n%2}.json';g_=test(S+[b],sh,o,O,{**LV[lv],'NEWT':','.join(map(str,tri[b]))})
        if 'OPEN' in g_: take([b],o,O,f'level {lv}');won=True;break
    if won: since+=1
    else:
        bad[b]+=1;stats[b]+=1;print(f'{time.time()-t0:.0f}s {b} (neighbours {len(nb[b]&ss)}) fails at level {lv}: {(g_ or "too slow")[:100]}',flush=True)
        if bad[b]>=3 and min(bad[x] for x in fr)>=3:
            print('every triangle fails',flush=True);r=test(list(S),sh,f'gw_{tag}_x.json',C[0],{'GOAL':'3e-2','DL':'.03','WATCH':'1','CAP':'.5','ITS':'40','TRY':'1','SPIN':'','TL':'240'});print('widened',r[:110],flush=True)
            if 'OPEN' in r: os.replace(f'gw_{tag}_x.json',f'gw_{tag}_cur.json');sh=f'gw_{tag}_cur.json'
            bad=collections.Counter()
    if since and since%15==0:
        since+=1;bad=collections.Counter({k:v-1 for k,v in bad.items() if v>1})
print('END',len(S),'best',bestn,'corners done',full(S),'hardest',stats.most_common(8))
