#!/usr/bin/env python3
# speccurve.py — P11's specification curve (judge.mino.mobi/synthesis/#P11; Simonsohn, Simmons & Nelson 2020).
#
# Every reasonable choice, run together, tested jointly against nulls that keep the time structure:
#   load    5: session span, session span capped at 14 days, git span, threads committing that day,
#              threads opened in the prior 7 days (the last two are not inflated when a thread stalls)
#   finish  5: every post, top-level posts, later posts, launches only, one per site per day
#   window  3: commits since the site's last post, in the 14 days before, in the 3 days before
#   analysis : weekly hump (quadratic curvature of finishes on mean load, with and without a time trend;
#              null = circular shifts of the load series), and per thread (finishes per day of a thread's
#              life against the load over its life; tercile ratio of rates, split or whole credit, and a
#              rank correlation; null = loads permuted among threads started in the same month)
#
#   python3 speccurve.py <OUT>   # reads <OUT>/dump.json (threads.mjs) and <OUT>/sessions.txt
#
# sessions.txt is the operator's session list as counts only: one line per session,
# "<created ISO> <last updated ISO> <excluded 0|1>". No titles. Needs numpy. Writes <OUT>/spec.json.
import json, datetime as dt, math, sys, collections
import numpy as np
OUT = sys.argv[1]
D = json.load(open(OUT + '/dump.json')); POSTS = D['posts']
sess = []
for line in open(OUT + '/sessions.txt'):
    c, u, x = line.split()[:3]
    if x == '1': continue
    sess.append((dt.datetime.fromisoformat(c).date(), dt.datetime.fromisoformat(u).date()))
DAY0=dt.date(2026,2,16); DAY1=dt.date(2026,11,30); ND=(DAY1-DAY0).days
di=lambda d:(d-DAY0).days
tday=lambda t: dt.datetime.fromtimestamp(t,dt.UTC).date()
# git threads
th={}
for t,s,a in D['commits']:
    if a!='a' or not s: continue
    d=tday(t); x=th.setdefault(s,[d,d,set()]); x[0]=min(x[0],d); x[1]=max(x[1],d); x[2].add(d)
def series(spans,cap=None):
    v=np.zeros(ND)
    for a,b in spans:
        if cap: b=min(b,a+dt.timedelta(cap))
        lo,hi=max(di(a),0),min(di(b),ND-1)
        if lo<=hi: v[lo:hi+1]+=1
    return v
LOADS={
 'session span':series(sess),
 'session span, capped 14d':series(sess,14),
 'git span':series([(x[0],x[1]) for x in th.values()]),
 'committing that day':(lambda v:(v))(np.array([sum(1 for x in th.values() if DAY0+dt.timedelta(i) in x[2]) for i in range(ND)],float)),
 'opened in prior 7 days':np.array([sum(1 for a,b in sess if 0<=(DAY0+dt.timedelta(i)-a).days<7) for i in range(ND)],float),
}
SELF={'session span':1,'session span, capped 14d':1,'git span':1,'committing that day':1,'opened in prior 7 days':0}
def incr(p,w):
    lo={'since last post':p['prev'],'14 days':p['t']-14*86400,'3 days':p['t']-3*86400}[w]
    return [c for c in p['c'] if c[0]>lo]
FIN={
 'every post':lambda p,seen:True,
 'top-level posts':lambda p,seen:p['top'],
 'later posts (not launches)':lambda p,seen:p['prev']>0,
 'launches only':lambda p,seen:p['prev']==0,
 'one per site per day':lambda p,seen:(p['site'],tday(p['t'])) not in seen,
}
def finishes(f,w):
    out=[];seen=set()
    for p in sorted(POSTS,key=lambda p:p['t']):
        if not (DAY0<=tday(p['t'])<DAY1): continue
        ok=FIN[f](p,seen); seen.add((p['site'],tday(p['t'])))
        if not ok: continue
        inc=incr(p,w)
        if inc: out.append((p['t'],inc))
    return out
NW=ND//7
def weekly(fins,load):
    y=np.zeros(NW); 
    for t,_ in fins:
        i=di(tday(t))//7
        if i<NW: y[i]+=1
    x=load[:NW*7].reshape(NW,7).mean(1); return x,y
def quad_stat(x,y,trend):
    z=(x-x.mean())/x.std(); X=[np.ones_like(z),z,z*z]+([np.arange(len(z))/len(z)] if trend else [])
    X=np.array(X).T; beta=np.linalg.lstsq(X,y,rcond=None)[0]
    return beta[2]/max(y.mean(),1e-9)   # curvature relative to mean weekly output; <0 = hump
# per thread: threads with first commit in window; load = mean over git span (minus self)
TH=[(s,x[0],x[1]) for s,x in th.items() if DAY0<=x[0]<dt.date(2026,11,20)]
MONTH=np.array([a.month for s,a,b in TH]); DAYS=np.array([(b-a).days+1 for s,a,b in TH],float)
def thread_loads(name):
    L=LOADS[name]; return np.array([L[max(di(a),0):di(b)+1].mean()-SELF[name] for s,a,b in TH])
IDX={s:i for i,(s,a,b) in enumerate(TH)}
def credit(fins,split):
    c=np.zeros(len(TH))
    for t,inc in fins:
        ss={k[1] for k in inc if k[1]}; anon=any(not k[1] for k in inc); n=len(ss)+anon
        for s in ss:
            if s in IDX: c[IDX[s]]+=1/n if split else 1
    return c
def tercile_stat(load,cred):
    cut=np.quantile(load,2/3); hi=load>cut; lo=~hi
    r_hi=cred[hi].sum()/DAYS[hi].sum(); r_lo=cred[lo].sum()/DAYS[lo].sum()
    return math.log(max(r_hi,1e-6)/max(r_lo,1e-6))
specs=[]
for L in LOADS:
    tl=thread_loads(L)
    for F in FIN:
        for W in ['since last post','14 days','3 days']:
            fins=finishes(F,W)
            x,y=weekly(fins,LOADS[L])
            for trend in (False,True): specs.append(dict(load=L,fin=F,win=W,an='weekly hump'+(' + trend' if trend else ''),x=x,y=y,trend=trend,n=len(fins)))
            for split in (True,False): specs.append(dict(load=L,fin=F,win=W,an='per thread, '+('split' if split else 'whole')+' credit',tl=tl,cred=credit(fins,split),n=len(fins)))
def stat(sp,shift=None,perm=None):
    if 'x' in sp:
        x=sp['x'] if shift is None else np.roll(sp['x'],shift); return quad_stat(x,sp['y'],sp['trend'])
    tl=sp['tl'] if perm is None else sp['tl'][perm]; return tercile_stat(tl,sp['cred'])
obs=np.array([stat(s) for s in specs]); WK=np.array(['x' in s for s in specs])
rng=np.random.default_rng(7); B=500
null_w=[];null_t=[]
shifts=rng.integers(4,NW-4,B)
for b in range(B):
    perm=np.arange(len(TH))
    for m in set(MONTH):
        ix=np.where(MONTH==m)[0]; perm[ix]=rng.permutation(ix)
    v=np.array([stat(s,shift=shifts[b]) if 'x' in s else stat(s,perm=perm) for s in specs])
    null_w.append(v[WK]); null_t.append(v[~WK])
null_w=np.array(null_w); null_t=np.array(null_t)
JOINT={}
def summary(o,N,lab):
    share=(o<0).mean(); med=np.median(o)
    p_share=((N<0).mean(1)>=share).mean(); p_med=(np.median(N,1)<=med).mean()
    JOINT[lab]=dict(specs=len(o),share=float(share),null_share=float(np.median((N<0).mean(1))),p_share=float(p_share),median=float(med),p_median=float(p_med))
    print(f'{lab}: {len(o)} specs, {100*share:.0f}% in the predicted direction (null median {100*np.median((N<0).mean(1)):.0f}%), p={p_share:.3f}; median stat {med:.3f}, p={p_med:.3f}')
summary(obs[WK],null_w,'weekly hump (curvature<0)')
summary(obs[~WK],null_t,'per thread (top tercile of load finishes slower)')
def spearman(a, b):
    ra = np.argsort(np.argsort(a)); rb = np.argsort(np.argsort(b)); return np.corrcoef(ra, rb)[0, 1]
print('\nper thread, rank correlation of load with finishes per day (split credit), null within month:')
rank = []
for L in LOADS:
    tl = thread_loads(L); rs = []
    for F in FIN:
        for W in ['since last post', '14 days', '3 days']:
            rate = credit(finishes(F, W), True) / DAYS; o = spearman(tl, rate); N = []
            for b in range(300):
                perm = np.arange(len(TH))
                for m in set(MONTH):
                    ix = np.where(MONTH == m)[0]; perm[ix] = rng.permutation(ix)
                N.append(spearman(tl[perm], rate))
            N = np.array(N); rs.append((o, (N <= o).mean(), np.median(N))); rank.append(dict(load=L, fin=F, win=W, rho=float(o), p=float((N <= o).mean()), null=float(np.median(N))))
    print(f'  {L:28s} rho median {np.median([r[0] for r in rs]):+.2f} (null {np.median([r[2] for r in rs]):+.2f})  negative {100*np.mean([r[0] < 0 for r in rs]):.0f}%  p<.05 {100*np.mean([r[1] < .05 for r in rs]):.0f}%')
pw = []; j = w = 0
for i, s in enumerate(specs):
    if WK[i]: p = (null_w[:, w] <= obs[i]).mean(); w += 1
    else: p = (null_t[:, j] <= obs[i]).mean(); j += 1
    pw.append(p)
json.dump({'specs': [dict(load=s['load'], fin=s['fin'], win=s['win'], an=s['an'], n=s['n'], stat=float(o), p=float(p)) for s, o, p in zip(specs, obs, pw)], 'rank': rank}, open(OUT + '/spec.json', 'w'), indent=0)
g = collections.defaultdict(list)
for s, o, p in zip(specs, obs, pw): g[(s['load'], s['an'].split(',')[0].replace(' + trend', ''))].append((o, p))
print('\nby load and analysis (tercile ratio for per thread):')
for k, v in sorted(g.items()): print(f'  {k[0]:28s} {k[1]:12s} predicted direction {100*np.mean([o < 0 for o, p in v]):3.0f}%  p<.05 {100*np.mean([p < .05 for o, p in v]):3.0f}%')

# Public aggregates for the paper (judgment/paper/data.json): weekly counts and every specification's result. No titles.
fins = finishes('every post', 'since last post')
weeks = []
for i in range(NW):
    d0 = DAY0 + dt.timedelta(7 * i)
    weeks.append(dict(week=str(d0), finishes=int(sum(1 for t, _ in fins if di(tday(t)) // 7 == i)),
                      **{k: round(float(v[7 * i:7 * i + 7].mean()), 2) for k, v in LOADS.items()}))
json.dump(dict(built=str(dt.date.today()), window=[str(DAY0), str(DAY1)], posts=len(POSTS), threads=len(TH),
               weeks=weeks, joint=JOINT, specs=[dict(load=s['load'], fin=s['fin'], win=s['win'], an=s['an'], n=s['n'], stat=round(float(o), 4), p=round(float(p), 4)) for s, o, p in zip(specs, obs, pw)],
               rank=rank), open(OUT + '/paper.json', 'w'), indent=1)
print('wrote', OUT + '/paper.json')
