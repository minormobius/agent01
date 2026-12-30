"""A small connected open piece to grow from, in an order from a list.   start.py ORDERS TAG SEED TRIANGLES SIZE"""
import json,sys,random,collections,subprocess,os
lst,tag,sd,size,eps=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5];random.seed(sd)
F=sorted(json.load(open('ring_124.json'))['patch']);tri=json.load(open('ring_124_corners.json'));OL=json.load(open(lst));E=collections.defaultdict(list)
for i,t in enumerate(tri):
    for a,b in ((0,1),(1,2),(0,2)): E[frozenset((t[a],t[b]))].append(i)
nb=collections.defaultdict(set)
for l in E.values():
    for a in l: nb[a]|=set(l)-{a}
use=sorted({v for t in tri for v in t})
for tr in range(20):
    s=[random.randrange(124)];
    for x in s:
        for b in sorted(nb[x],key=lambda _:random.random()):
            if b not in s and len(s)<size: s.append(b)
    s=sorted(s);mp={i:n for n,i in enumerate(s)};o=random.choice(OL)
    json.dump({'patch':[F[i] for i in s]},open(f'st_{tag}_p.json','w'));json.dump({'order':[[mp[a],mp[b]] for a,b in o if a in mp and b in mp]},open(f'st_{tag}_o.json','w'))
    f=f'open_{float(eps)}_st{tag}.json'
    if os.path.exists(f): os.replace(f,f+'.old')
    subprocess.run(['timeout','25','python3','near.py','base_6_1.json','1','6','6',f'st{tag}.json',str(sd+tr)],env={**os.environ,'EPS':eps,'PATCH':f'@st_{tag}_p.json','ORDER':f'st_{tag}_o.json'},capture_output=True)
    if os.path.exists(f):
        D=json.load(open(f));ids={}
        for t,i in zip(D['T'],s):
            for a,b in zip(t,tri[i]): assert ids.setdefault(a,b)==b
        json.dump({'P':D['P'],'ids':[ids[k] for k in range(len(D['P']))]},open(f'st_{tag}_s.json','w'));print('start',tag,len(s),'margin',D['t']);break
