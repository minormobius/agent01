# ngrow.py START PLAN TAG SECS SEED EACH : grow a piece at the fold: add a triangle of the plan's order, ask near.py to open the larger piece straight from the fold, keep it only if it opens
import sys,json,os,time,subprocess,collections,random,glob
from sub import *
st,plan,tag,secs,seed,each=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),int(sys.argv[5]),float(sys.argv[6]);random.seed(seed);t0=time.time();TD=sorted(glob.glob('tmp.*/near.py'))[0][:-7]
S={at[f] for f in json.load(open(f'k_{st}p.json'))['patch']};q=sorted({at[f] for f in json.load(open(f'k_{plan}p.json'))['patch']});O=[(q[a],q[b]) for a,b in json.load(open(f'k_{plan}o.json'))['order']];B={at[f] for f in json.load(open('k_ringp.json'))['patch']};WANT=B if os.environ.get('INNER') else set(q)
NB={i:[j for j in q if len(set(tri[i])&set(tri[j]))==2] for i in q};bad=collections.Counter();deg=collections.Counter(x for p in O for x in p)
say=lambda *a:print(f'{time.time()-t0:.0f}s',*a,flush=True)
env={**os.environ,'SEVEN_LAB':'/home/user/agent01/seven/lab','OMP_NUM_THREADS':'1','LEVEL':'1','KMAX':'2','FREE':'12','EPS':os.environ.get('EPS','.1')}
def write(S,n,d=''):
    w=sorted(S);r={i:k for k,i in enumerate(w)};json.dump({'patch':[F1[i] for i in w]},open(f'{d}k_{n}p.json','w'));json.dump({'order':[[r[a],r[b]] for a,b in O if a in r and b in r]},open(f'{d}k_{n}o.json','w'))
def op(S,sec):
    n=f'{tag}_t';write(S,n,TD);[os.remove(f) for f in glob.glob(f'{TD}open_*_n{n}.json')]
    o=subprocess.run(['timeout',str(int(sec+90)),'python3','near.py','base_6_1.json','1','7',str(sec),f'n{n}.json',str(random.randrange(10**6))],cwd=TD,env={**env,'ORDER':f'k_{n}o.json','PATCH':f'@k_{n}p.json'},capture_output=True,text=True).stdout
    l=[z for z in o.splitlines() if z.startswith('orders tried')];g=sorted(glob.glob(f'{TD}open_*_n{n}.json'));return g,(l[-1] if l else 'no answer')
def save(S,g,n):
    o=json.load(open(g));q_=sorted(S);ids=sorted({z for i in q_ for z in tri[i]});m={v:k for k,v in enumerate(ids)};T=[[m[z] for z in tri[i]] for i in q_];assert {tuple(sorted(x)) for x in T}=={tuple(sorted(x)) for x in o['T']}
    json.dump({'P':o['P'],'ids':ids,'T':T,'fold':o['fold'],'planes':[],'t':0},open(f'k_{n}.json','w'));write(S,n);return o['t']
say('start',len(S));R=0
while time.time()-t0<secs:
    C=[x for x in WANT-S if any(j in S for j in NB[x]) and disk(S|{x})]
    if not C: say('nothing left');break
    x=min(C,key=lambda x:1.5*bad[x]+.02*deg[x]+random.random()*1.5);g,l=op(S|{x},each*(1+bad[x]))
    if g: S|={x};v=save(S,g[-1],tag);R=0;say(x,'on |',len(S),f'triangles gap {v:.1e} |',l[:90])
    else: bad[x]+=1;R+=1;say(x,'no',bad[x],'|',l[:110])
    if R>=12 and all(bad[x]>=3 for x in C): say('stopped: none goes on',sorted(C));break
