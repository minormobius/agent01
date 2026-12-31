"""Pool search over laying orders: take a few triangles off a good sheet, lay again in a new order, keep what improves.   climb.sh runs it
climb.py PLAN START,START.. OUT HOURS WORKERS SECS_PER_TRY SEED [MUST]     MUST: triangles a good sheet should hold, e.g. 41,42,112,242"""
import subprocess,sys,os,random,time,json,shutil
from concurrent.futures import ThreadPoolExecutor as TP
from disks import *
plan,pool,out,hrs,W,secs,sd=sys.argv[1],sys.argv[2].split(','),sys.argv[3],float(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]),int(sys.argv[7])
random.seed(sd);Z=ids(plan);MUST=set(map(int,sys.argv[8].split(','))) if len(sys.argv)>8 else set();T0=time.time();H={40,41,42,43,44,66,67,68,112,149,242,243,244,245,246,288,289,290,291}
def score(X): X=X&Z; return len(X)+2*len(X&H)+40*(MUST<=X)
def cut(b,c,S):
    q0=sorted(ids(b));o=[(q0[a],q0[e]) for a,e in json.load(open(b+'_order.json'))['order']];q=sorted(S);r={i:k for k,i in enumerate(q)};D=json.load(open(b+'_s.json'))
    ix={v:k for k,v in enumerate(sorted({v for i in q0 for v in tri[i]}))};u=sorted({v for i in q for v in tri[i]});m={v:k for k,v in enumerate(u)};assert D['T']==[[ix[v] for v in tri[i]] for i in q0]
    D.update(P=[D['P'][ix[v]] for v in u],fold=[D['fold'][ix[v]] for v in u],T=[[m[v] for v in tri[i]] for i in q],ids=u,planes=[]);json.dump(D,open(c+'_s.json','w'))
    json.dump({'patch':[F1[i] for i in q]},open(c+'.json','w'));json.dump({'order':[[r[a],r[e]] for a,e in o if a in r and e in r]},open(c+'_order.json','w'))
def conn(S):
    S=set(S);s=[S.pop()]
    while s:
        for y in nb(s.pop()):
            if y in S: S.remove(y);s.append(y)
    return not S
P={n:ids(n) for n in pool};n_=0;env=dict(os.environ,OMP_NUM_THREADS='1')
QB=sorted(ids('plan_124_place_19'));OB=[(QB[a],QB[c]) for a,c in json.load(open('plan_124_place_19_order.json'))['order']];PI={i:{a+b-i for a,b in OB if i in (a,b)}&Z for i in Z}
def mkp(S,n):
    q=sorted(S);r={i:k for k,i in enumerate(q)};json.dump({'patch':[F1[i] for i in q]},open(n+'.json','w'));json.dump({'order':[[r[a],r[c]] for a,c in OB if a in r and c in r]},open(n+'_order.json','w'))
def comp(S):
    S=set(S);s=[1];C={1};S.discard(1)
    while s:
        for y in nb(s.pop()):
            if y in S: S.remove(y);C.add(y);s.append(y)
    return C
def run(c,p,t,sec,rm,seed):
    e=dict(env,RH=str(rm),GOAL='1e-3',CLR='.0003',CORE='')
    subprocess.run(['timeout',str(sec+40),'python3','swap.py',c,p,c+'_s.json',t,str(sec),str(seed)],env=e,stdout=open(f'sw{t}.log','w'),stderr=subprocess.STDOUT)
    if not os.path.exists(f'k_{t}.json'): return False
    for x,y in (('','_s'),('p',''),('o','_order')): shutil.copy(f'k_{t}{x}.json',f'{t}{y}.json')
    return True
def job(k):
    # a missing triangle m: take off some of the triangles that share its pile, lay m first, then lay the rest again
    rd=random.Random(sd*1000+k);top=sorted(P,key=lambda n:-score(P[n]))[:9];b=rd.choice(top[:4] if rd.random()<.6 else top);X=P[b]&Z;t=f'{out}_{k}'
    m=rd.choice([i for i in Z-X if any(j in X for j in nb(i))]);rm=rd.choice((.9,1.1,1.3));pi=sorted(PI[m]&X);K=None
    for _ in range(40):
        dr=set(rd.sample(pi,min(rd.randint(1,8),len(pi))));c=[y for i in list(dr)+[m] for y in nb(i) if y in X and y!=1]
        if c and rd.random()<.4: dr.add(rd.choice(c))
        C=comp(X-(dr-{1}))
        if len(C)>=len(X)-14 and any(y in C for y in nb(m)) and disk(C) and disk(C|{m}): K=C;break
    if K is None: return k,b,set(),None,'no lift'
    dr=X-K;cut(b,t+'c',K);mkp(K|{m},t+'q')
    if not run(t+'c',t+'q',t+'a',min(70,secs),rm,sd*1000+k) or m not in ids(t+'a'): return k,b,dr,None,f'{m} did not go on'
    return (k,b,dr,ids(t),rm) if run(t+'a',plan,t,secs,rm,sd*1000+k) else (k,b,dr,ids(t+'a'),rm)
from concurrent.futures import wait,FIRST_COMPLETED
print('start',{n:(len(P[n]&Z),score(P[n])) for n in P},'of',len(Z),flush=True);best=max(map(score,P.values()))
with TP(W) as ex:
    F={ex.submit(job,i) for i in range(W)};n_=W
    while F:
        D,F=wait(F,return_when=FIRST_COMPLETED)
        for f in D:
            k,b,dr,X,rm=f.result()
            if X is None: print(k,b,'failed',rm,flush=True)
            else:
                P[f'{out}_{k}']=X;s=score(X)
                print(f'{time.time()-T0:.0f}s {out}_{k} from {b} {len(P[b]&Z)} off {len(dr)} room {rm}: {len(X&Z)} score {s}',('BEST missing %s'%sorted(Z-X)) if s>best else '',flush=True);best=max(best,s)
                if X>=Z: print('FULL',flush=True);os._exit(0)
            if time.time()-T0<hrs*3600: F.add(ex.submit(job,n_));n_+=1
