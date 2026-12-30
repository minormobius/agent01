"""Join a loose open lock into one piece, one triangle at a time, stepping back when stuck.   join.py LOOSE JOINED SHEET TAG SECONDS SEED   env RH, GOAL, DL"""
import json,sys,subprocess,os,random,time,collections,shutil
lo,jo,sh,tag,secs,sd=sys.argv[1:7];random.seed(int(sd));t0=time.time();F=sorted(json.load(open(os.environ.get('RING','ring_396.json')))['patch']);at={f:i for i,f in enumerate(F)};tri=json.load(open(os.environ.get('TRI','ring_396_corners.json')))
P=lambda n:sorted(at[f] for f in json.load(open(f'k_{n}p.json'))['patch'])
S=P(lo);T=P(jo);O={(T[a],T[b]) for a,b in json.load(open(f'k_{jo}o.json'))['order']};E=collections.defaultdict(set)
for i in T:
    for v in tri[i]: E[v].add(i)
def ed(i,U): return sum(len(set(tri[i])&set(tri[j]))==2 for j in U if j!=i)
def step(U,prev,out):
    q=sorted(U);m={i:n for n,i in enumerate(q)};json.dump({'patch':[F[i] for i in q]},open(f'j_{tag}_p.json','w'));json.dump({'order':[[m[a],m[b]] for a,b in O if a in m and b in m]},open(f'j_{tag}_o.json','w'))
    r=subprocess.run(['timeout','60','python3','gstep.py','base_6_1.json','1',os.environ.get('RAD','7'),'60',out,str(random.randrange(10**6))],env={**os.environ,'STRICT':'1','TRY':'3','ITS':'30','PREV':prev,'ORDER':f'j_{tag}_o.json','PATCH':f'@j_{tag}_p.json'},capture_output=True,text=True).stdout
    return next((l for l in r.splitlines() if 'GROW' in l),'none')
hist=[(list(S),sh)];best=len(S);bad=collections.Counter();n=0
while len(S)<len(T) and time.time()-t0<float(secs):
    c=sorted((x for x in T if x not in S and ed(x,S)),key=lambda x:(bad[x],-ed(x,S),random.random()));won=False
    for x in c[:4]:
        n+=1;o=f'j_{tag}_{n}.json';g=step(S+[x],hist[-1][1],o)
        if 'OPEN' in g: S=S+[x];hist.append((list(S),o));won=True;best=max(best,len(S));print(f'{time.time()-t0:.0f}s',x,g[:95],flush=True);bad[x]=0;break
        bad[x]+=1
    if not won:
        k=random.choice([1,2,4,8]);hist=hist[:max(1,len(hist)-k)];S=list(hist[-1][0])
if len(S)==len(T): shutil.copy(hist[-1][1],f'k_{tag}.json');shutil.copy(f'j_{tag}_p.json',f'k_{tag}p.json');shutil.copy(f'j_{tag}_o.json',f'k_{tag}o.json')
print('END',tag,len(S),'of',len(T),'best',best,'hardest',bad.most_common(5))
