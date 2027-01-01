"""Reach every triangle of PLAN from an open sheet; for a triangle that fails, lift some neighbours off, lay it first, put them back.   swap.py START_PATCH PLAN START_SHEET TAG SECONDS SEED   env RH=room, GOAL=gap, CORE, ADD=stop after so many, FREEZE=1: a finished corner (all 7 triangles on) never moves again"""
from disks import *
import subprocess,os,sys,random,time,collections,shutil
b,pl,sheet,tag,secs,sd=sys.argv[1:7];random.seed(int(sd));t0=time.time();secs=float(secs);T=ids(pl);q=sorted(T);O={(q[a],q[c]) for a,c in json.load(open(f'{pl}_order.json'))['order']};L={at[x] for x in json.load(open(os.environ['CORE']))['patch']} if os.environ.get('CORE') else set()
STA=collections.defaultdict(set)
for i_,t_ in enumerate(tri):
    for v_ in t_: STA[v_].add(i_)
prs=collections.defaultdict(set)
for a,c in O: prs[a].add(c);prs[c].add(a)
n=0
def test(S,sh,new=None):
    if len(S)>45 and new is not None:      # corners close to the new triangle first, then everything
        o=test1(S,sh,'2',25,{'LOCAL':'4','NEWT':','.join(map(str,tri[new]))})
        if o: return o
        if FZ: return test1(S,sh,'3',40,{'LOCAL':'30','NEWT':','.join(map(str,tri[new]))})
    return test1(S,sh)
def test1(S,sh,try_='3',tl=40,ex={}):
    global n;n+=1;q=sorted(S);r={i:k for k,i in enumerate(q)};t=f'sw_{tag}';out=f'{t}_{n%40}.json'
    json.dump({'patch':[F1[i] for i in q]},open(t+'p.json','w'));json.dump({'order':[[r[a],r[c]] for a,c in O if a in r and c in r]},open(t+'o.json','w'))
    e={**os.environ,'OMP_NUM_THREADS':'1','SPIN':'1','STRICT':'1','TRY':try_,'ITS':'30','DL':'.05','PREV':sh,'ORDER':t+'o.json','PATCH':'@'+t+'p.json'}
    if len(S)>45: e.update(WATCH='1',CAP='.3')
    e.update(ex)
    if FZ:      # held: every corner that was finished before the new triangle
        nw=set(map(int,e['NEWT'].split(',')));e['HOLD']=','.join(map(str,sorted(fin([i for i in S if set(tri[i])!=nw]))))
    g=subprocess.run(['timeout',str(tl),'python3','gstep.py','base_6_1.json','1','7',str(tl),out,str(random.randrange(10**6))],env=e,capture_output=True,text=True).stdout
    return out if 'OPEN' in g else None
FZ=bool(os.environ.get('FREEZE'))
def fin(X): c=collections.Counter(v for i in X for v in tri[i]);return {v for v,k in c.items() if k==7}
S=ids(b);sh=sheet;shutil.copy(sh,f'sw_{tag}_cur.json');sh=f'sw_{tag}_cur.json';bad=collections.Counter()
def keep(S,o):
    global sh;shutil.copy(o,f'sw_{tag}_cur.json');q=sorted(S);r={i:k for k,i in enumerate(q)};shutil.copy(o,f'k_{tag}.json')
    json.dump({'patch':[F1[i] for i in q]},open(f'k_{tag}p.json','w'));json.dump({'order':[[r[a],r[c]] for a,c in O if a in r and c in r]},open(f'k_{tag}o.json','w'))
best=len(S)
n0_=len(S)
while S!=T and time.time()-t0<secs and len(S)-n0_<int(os.environ.get('ADD','999')):
    fr=sorted((x for x in T-S if any(j in S for j in nb(x)) and disk(S|{x})),key=lambda x:(bad[x],-len(set(nb(x))&S),-max(sum(1 for j in STA[v] if j in S) for v in tri[x]),random.random()))
    if not fr: fr=[x for x in T-S if any(j in S for j in nb(x))]
    x=fr[0]
    if bad[x]==0:      # a quick look at every open edge before any swapping
        o=test1(S|{x},sh,'2',20,{'LOCAL':'4','NEWT':','.join(map(str,tri[x]))}) if len(S)>45 else test(S|{x},sh,x)
        if not o: bad[x]=1;print(f'{time.time()-t0:.0f}s {x} not at once',flush=True);continue
    else: o=test(S|{x},sh,x)
    if o: S=S|{x};keep(S,o);print(f'{time.time()-t0:.0f}s {len(S)} +{x}',flush=True);best=max(best,len(S));bad[x]=0;[bad.__setitem__(j,0) for j in nb(x)];continue
    bad[x]+=1;won=False
    near_=set(nb(x))|prs[x]|{j for v in tri[x] for j in S if v in tri[j]};near_|={k for j in near_ for k in nb(j)};near_&=S
    for tr in range(4):
        if time.time()-t0>secs: break
        k=random.choice([1,1,2,2,3,4,6]);R=set()
        for t in random.sample(sorted(near_-L),len(near_-L)):
            if len(R)<k and disk(S-R-{t}) and any(j in S-R-{t} for j in nb(x)): R.add(t)
        if not R or not disk((S-R)|{x}): continue
        o=test((S-R)|{x},sh,x)
        if not o: continue
        S2=(S-R)|{x};cur=o;left=set(R);ok=True
        c2=f'sw_{tag}_try.json';shutil.copy(o,c2);cur=c2
        while left and ok:
            ok=False
            for t in random.sample(sorted(left),len(left)):
                if any(j in S2 for j in nb(t)) and disk(S2|{t}):
                    o=test(S2|{t},cur,t)
                    if o: S2=S2|{t};shutil.copy(o,c2);left.discard(t);ok=True;break
        if not left or (len(left)==1 and random.random()<.35):
            S=S2;keep(S,cur);won=True;best=max(best,len(S));print(f'{time.time()-t0:.0f}s {len(S)} swap +{x} lifted {sorted(R)}'+(f' lost {sorted(left)}' if left else ''),flush=True);bad[x]=0
            for t in left: bad[t]+=1
            break
    if not won: print(f'{time.time()-t0:.0f}s {x} fails even with swaps',flush=True)
print('END',tag,len(S),'of',len(T),'best',best,'missing',sorted(T-S),'hardest',bad.most_common(4))
