import json,sys,random,collections,subprocess,os
lst,tag,sd,size,eps=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5];random.seed(sd)
F=sorted(json.load(open('ring_124.json'))['patch']);tri=json.load(open('ring_124_corners.json'));OL=json.load(open(lst));E=collections.defaultdict(list)
for i,t in enumerate(tri):
    for a,b in ((0,1),(1,2),(0,2)): E[frozenset((t[a],t[b]))].append(i)
nb=collections.defaultdict(set)
for l in E.values():
    for a in l: nb[a]|=set(l)-{a}
use=sorted({v for t in tri for v in t})
L_=json.load(open(os.environ['HARD'])) if os.environ.get('HARD') else {};at={f:i for i,f in enumerate(F)}
def parts(q):
    q=set(q);R=[]
    while q:
        c={q.pop()};st=list(c)
        while st:
            for b in nb[st.pop()]&q: c.add(b);q.discard(b);st.append(b)
        R.append(c)
    return R
def hard(o):      # the triangles of every pattern 11 in this order, joined by short walks
    o={tuple(p) for p in o};z=[z for z in L_['11'] if all((at[a],at[b]) in o for a,b in z['order'])];q={at[f] for f in random.choice(z)['triangles']};core=set(q)
    while len(parts(q))>1:
        P=parts(q);a=random.choice(P);par={x:None for x in a};Q=collections.deque(random.sample(sorted(a),len(a)))
        while Q:
            x=Q.popleft()
            if x in q-a:
                while x is not None: q.add(x);x=par[x]
                break
            for b in random.sample(sorted(nb[x]),len(nb[x])):
                if b not in par: par[b]=x;Q.append(b)
    ch=True
    while ch:
        ch=False
        for x in sorted(q-core):
            if len(parts(q-{x}))==1: q.discard(x);ch=True
    return list(q)
for tr in range(int(os.environ.get('TRIES','20'))):
    s=[random.randrange(124)];
    for x in s:
        for b in sorted(nb[x],key=lambda _:random.random()):
            if b not in s and len(s)<size: s.append(b)
    o=random.choice(OL)
    if os.environ.get('HARD'): s=hard(o)
    s=sorted(s);mp={i:n for n,i in enumerate(s)}
    json.dump({'patch':[F[i] for i in s]},open(f'st_{tag}_p.json','w'));json.dump({'order':[[mp[a],mp[b]] for a,b in o if a in mp and b in mp]},open(f'st_{tag}_o.json','w'))
    f=f'open_{float(eps)}_st{tag}.json'
    if os.path.exists(f): os.replace(f,f+'.old')
    subprocess.run(['timeout','45','python3','near.py','base_6_1.json','1','6',os.environ.get('SECS','6'),f'st{tag}.json',str(sd+tr)],env={**os.environ,'EPS':eps,'PATCH':f'@st_{tag}_p.json','ORDER':f'st_{tag}_o.json'},capture_output=True)
    if os.path.exists(f):
        D=json.load(open(f));ids={}
        for t,i in zip(D['T'],s):
            for a,b in zip(t,tri[i]): assert ids.setdefault(a,b)==b
        json.dump({'P':D['P'],'ids':[ids[k] for k in range(len(D['P']))]},open(f'st_{tag}_s.json','w'));print('start',tag,len(s),'margin',D['t']);break
