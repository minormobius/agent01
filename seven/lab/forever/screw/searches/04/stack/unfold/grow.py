"""Grow an open sheet, any order from a list, backing off when stuck.   grow.py ORDERS START_PATCH START_SHEET TAG SECONDS SEED"""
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
    write(q,O);r=subprocess.run(['timeout',os.environ.get('TLIM','200'),'python3','gstep.py','base_6_1.json','1',os.environ.get('RAD','6'),'60',o,str(random.randrange(10**6))],env={**os.environ,'OMP_NUM_THREADS':'1','PREV':prev,'ORDER':f'gw_{tag}_o.json','PATCH':f'@gw_{tag}_p.json',**more},capture_output=True,text=True);g=[l for l in r.stdout.split('\n') if l.startswith('GROW')];return g[0] if g else 'GROW failed '+r.stderr[-200:]
core={at[f] for f in json.load(open(os.environ['CORE']))['patch']} if os.environ.get('CORE') else set()
on=lambda O,q:frozenset((a,b) for a,b in O if a in q and b in q)
def connected(q):
    q=set(q);st=[next(iter(q))];se=set(st)
    while st:
        for b in nb[st.pop()]&q-se: se.add(b);st.append(b)
    return len(se)==len(q)
D0=json.load(open(os.environ['ORDER0']));q0=sorted(S)
cur=frozenset((q0[a],q0[b]) for a,b in D0['order']);bestn=0;n=0;K=5;bad=collections.Counter();stats=collections.Counter()
while time.time()-t0<secs and len(S)<len(F) and not (time.time()-t0>float(os.environ.get('SLOW','1e9')) and bestn<int(os.environ.get('NEED','0'))):
    ss=set(S);C=[O for O in OL if on(O,ss)==cur]
    if not C: print('no listed order fits the sheet');break
    fr=sorted({b for a in S for b in nb[a]}-ss,key=lambda b:(bad[b],-len(nb[b]&ss),random.random()));add=[fr[0]] if bad[fr[0]] else fr[:K]
    op=list({on(O,ss|set(add)):O for O in C}.values());random.shuffle(op);op=op[:4];won=False
    for O in op:
        n+=1;o=f'gw_{tag}_{n%2}.json';g=test(S+add,sh,o,O)
        if 'OPEN' in g:
            S+=add;cur=on(O,set(S));os.replace(o,f'gw_{tag}_cur.json');sh=f'gw_{tag}_cur.json';won=True;K=min(6,K+1)
            if len(S)>bestn:
                bestn=len(S);os.system(f'cp {sh} gw_{tag}_best.json');write(S,cur);os.system(f'cp gw_{tag}_p.json gw_{tag}_bestp.json; cp gw_{tag}_o.json gw_{tag}_besto.json');print(f'{time.time()-t0:.0f}s BEST {bestn}',g,'orders still possible',len(C),flush=True)
            break
    if won: bad={k:0 for k in ()};bad=collections.Counter()
    elif len(add)>1: K=max(1,len(add)//2)
    else:
        bad[add[0]]+=1;stats[add[0]]+=1
        if all(bad[b] for b in fr) and relaxed!=len(S):      # first open the gaps as wide as they go, then try everything again
            relaxed=len(S);g=test(list(S),sh,f'gw_{tag}_x.json',next(iter(C)),{'GOAL':'1','ITS':'60','TRY':'1'})
            if 'OPEN' in g: os.replace(f'gw_{tag}_x.json',f'gw_{tag}_cur.json');sh=f'gw_{tag}_cur.json';bad=collections.Counter();K=3
            print(f'{time.time()-t0:.0f}s relaxed',g,flush=True)
        elif all(bad[b] for b in fr):      # stuck: take a clump off again and go on with a fresh choice
            k=random.choice([3,6,10,15]);S1=list(S)
            r=random.choice(sorted({a for b in fr for a in nb[b]&ss}));clump=[r];
            while len(clump)<k:
                w=[a for c in clump for a in nb[c]&set(S1) if a not in clump]
                if not w: break
                clump.append(random.choice(w))
            for a in clump:
                if len(S1)>10 and a not in core and connected(set(S1)-{a}): S1.remove(a)
            print(f'{time.time()-t0:.0f}s stuck at {len(S)}, back to {len(S1)}; hardest',stats.most_common(5),flush=True)
            S=S1;cur=on(cur,set(S));bad=collections.Counter();K=4
print('END',len(S),'best',bestn)
