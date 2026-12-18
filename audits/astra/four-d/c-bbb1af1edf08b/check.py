"""Validate the three search archives, independently rescore ten-second logs and bound the medians."""
import csv
import hashlib
from itertools import combinations
import json
import math
from pathlib import Path
from statistics import mean, median, linear_regression
import sys

def close(x,y):
    assert math.isclose(x,y,rel_tol=1e-11,abs_tol=1e-11),(x,y)

def dump_csv(path,rows):
    with open(path,'w',newline='') as f:
        writer=csv.DictWriter(f,list(rows[0]),lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)

def load(name,count,digest):
    data=Path('ana/papers/p1/data/runs/'+name+'.json').read_bytes()
    assert hashlib.sha256(data).hexdigest()==digest
    raw=json.loads(data)
    assert not raw['dirty'] and raw['MINS']==10 and raw['env']['ACCEL']=='1'
    rows=raw['results']
    assert len(rows)==count
    keys=set()
    for r in rows:
        lo,hi=raw['lo'],raw['hi']
        keys.add((r['d'],r['seed'],r['f'],r['mode']))
        assert len(r['tests'])==raw['steps']==5
        for x,passed in r['tests']:
            close(x,math.exp((math.log(lo)+math.log(hi))/2))
            if passed:lo=x
            else:hi=x
        close(r['capacity'],(hi*lo)**.5)
        close(lo,r['lo'])
        close(hi,r['hi'])
    assert len(keys)==len(rows)
    print(name,len(rows),'rows,',len(rows)*5,'splits, bounds',raw['lo'],raw['hi'])
    return rows

orig=load('capacity',104,'b4ae0f002944dc29636f7fca9e876f9340d56b9681958979f49f7a4b4d594a81')
hi=load('capacity-hi',16,'a958090c1c58d650625b72acbff8f933d637da6cc89b9ec2a768262789284f64')
grown=load('physarum',24,'bf06db942adeb18cd0a5255052c05b26ab9576989fb66808a528c6f2c42dc4ed')
def group(rows,name):
    g=sorted((r for r in rows if r['d']==name and r['f']==0),key=lambda r:r['seed'])
    assert [r['seed'] for r in g]==list(range(1,9))
    return g

cube=group(orig,'cube')
groups={'cube':group(hi,'cube'),'land':group(grown,'physarum@1@48'),
        'flat':group(orig,'flat@8'),'diag':group(grown,'physarum@1@72d'),
        'fine':group(grown,'physarum@1'),'diamond':group(orig,'diamond'),'kelvin':group(orig,'kelvin')}
expected=[(2.65,2.11,3.33,72,3.9,1.49),(1.76,1.18,1.94,51,5.1,1.52),
 (1.18,.96,1.18,72,5,1.28),(1.12,.71,1.76,84,2.8,1.33),(1.06,.71,1.44,41,6.2,1.52),
 (.83,.32,1.18,37,6.7,1.48),(.61,.11,.96,38,7.1,1.48)]
table=[]
for (name,g),ex in zip(groups.items(),expected):
    caps=[r['capacity'] for r in g]
    vals=[median(caps),min(caps),max(caps),*[mean(r[k] for r in g) for k in ['perConflict','conflicts','detour']]]
    assert tuple(round(v,k) for v,k in zip(vals,[2,2,2,0,1,2]))==ex
    table.append(dict(group=name,design=g[0]['d'],median=vals[0],low=vals[1],high=vals[2],
                      spacing=vals[3],junctions=vals[4],detour=vals[5],withoutFirstTwo=median(caps[2:])))
dump_csv('table.csv',table)
print('Table 9 agrees at printed precision. Kelvin floor trials',groups['kelvin'][7]['tests'])
for col in ('median','withoutFirstTwo'):
    print(col,[(r['group'],round(r[col],5)) for r in table])
    m={r['group']:r[col] for r in table}
    assert m['cube']>m['land']>max(m[k] for k in ['flat','diag','fine','diamond','kelvin'])
    for r in table:assert r['low']<=r[col]<=r['high']
assert table[3]['junctions']<table[0]['junctions']<table[1]['junctions']
assert sum(all(ok for x,ok in r['tests']) for r in cube)==5
print('Cube/48 ratio, extended and ceiling-limited',
      table[0]['median']/table[1]['median'],median(r['capacity'] for r in cube)/table[1]['median'])

def paths(lo,hi,n,choices=()):
    if n==0:
        yield math.sqrt(lo*hi),choices
        return
    x=math.sqrt(lo*hi)
    for passed in [False,True]:
        yield from paths(x if passed else lo,hi if passed else x,n-1,choices+((x,passed),))

def recorded(g,seed,load):
    return next((ok for x,ok in g[seed-1]['tests'] if math.isclose(x,load,rel_tol=1e-12)),None)

def score(row):
    kind=row['kind']
    seed=row['seed']
    load=row['load']
    close(load,cube[0]['tests'][row['trial']-1][0])
    stock,starts,done,abort=zip(*row['log'])
    assert len(stock)==60
    for a,s,c,b in zip(stock,starts,done,abort):assert a==s-c-b
    for seq in starts,done,abort:assert list(seq)==sorted(seq)
    slope=linear_regression(range(30),stock[30:]).slope*6
    begun,finished,lost=[x[-1]-x[29] for x in (starts,done,abort)]
    demand=load*11520/12
    early=2*(done[35]-done[11])<starts[35]-starts[11]
    ok=not early and slope<begun/50 and begun>=demand-3*math.sqrt(demand)
    w=row['win'][0]
    assert (ok,early,begun,finished,lost)==(w['ok'],w['early'],w['begun'],w['completed'],w['abandoned'])
    close(slope,w['slope'])
    close(w['expected'],demand)
    close(w['limit'],begun/50)
    assert w['delta']==stock[-1]-stock[29]
    ref=None
    if kind in ('land','diag','fine','cube'):
        ref=recorded(cube if kind=='cube' else groups[kind],seed,load)
        if ref is not None:assert ref==ok,(kind,seed,load,ok,ref)
    return dict(design=kind,seed=seed,load=load,archive=int(ref is not None),passed=int(ok),early=int(early),
                starts=begun,finished=finished,abandons=lost,delta=stock[-1]-stock[29],
                slope=round(slope,6),limit=begun/50,delivered=round(finished/demand,6),
                perStart=round(finished/begun,6),nominal90=int(10*finished>=9*demand),start90=int(10*finished>=9*begun))

def readlog(path):
    return list(map(json.loads,Path(path).read_text().splitlines()))

lights=readlog('lights.jsonl')
if '--collect' in sys.argv:
    rows=[json.loads(x.read_text()) for x in sorted(Path('trials').glob('*.json'))]
    assert len(rows)==51
    assert sorted((r for r in rows if r['trial']==5),key=lambda r:r['kind'])==sorted(lights,key=lambda r:r['kind'])
else:
    rows=readlog('events.jsonl')+lights
rows.sort(key=lambda r:(r['kind'],r['seed'],r['trial']))
obs={(r['kind'],r['seed'],r['trial']):score(r) for r in rows}
assert len(obs)==len(rows)
print(len(obs),'histories and',sum(r['archive'] for r in obs.values()),'matching replay verdicts')
assert len(obs)==51 and sum(r['archive'] for r in obs.values())==28
if '--collect' in sys.argv:
    with open('events.jsonl','w') as f:
        for r in rows:
            if r['trial']!=5:print(json.dumps(r,separators=(',',':')),file=f)
dump_csv('traffic.csv',list(obs.values()))
for tag,pop in [('all',list(obs.values())),('archive',[o for o in obs.values() if o['archive']])]:
    keep=[o for o in pop if o['passed']]
    print(tag,len(keep),'passes, of which',sum(o['nominal90'] for o in keep),'deliver 90% of nominal,',
          sum(o['start90'] for o in keep),'deliver 90% of starts')
    print('below 90% of starts',[(o['design'],o['seed'],o['load'],o['perStart']) for o in keep if not o['start90']])
for kind,j in [('land',3),('uniform',3),('pairs',3),('fine',2),('diag',2)]:
    arm=[obs[kind,i,j] for i in range(1,9)]
    print(kind,'trial',j,'pass vector',[x['passed'] for x in arm],
          'also >=90% of nominal',sum(x['passed']*x['nominal90'] for x in arm),
          'also >=90% of starts',sum(x['passed']*x['start90'] for x in arm))
for kind in ['cube','p72','swap','regroup','p36']:
    print(kind,obs[kind,1,5])
for kind in ['land','cube']:
    flags=[]
    for i in range(1,9):
        if (kind,i,4) in obs:flags.append(obs[kind,i,4]['passed'])
        else:flags.append(recorded(cube if kind=='cube' else groups[kind],i,cube[0]['tests'][3][0]))
    assert None not in flags
    print(kind,'at 2.0444',sum(flags),'of 8')

# Bound the output of the five-step estimator without treating it as a monotone capacity.
# Condition only on the archive's initial pass(es). Test the next decision in each
# city from an instrumented trajectory. Retain ALL unobserved continuations.
brackets={}
for kind,first in [('fine',2),('diag',2),('land',3)]:
    possible=[]
    for i in range(1,9):
        prefix=groups[kind][i-1]['tests'][:first-1]
        assert all(ok for x,ok in prefix)
        evidence={j:bool(obs[kind,i,j]['passed']) for j in (first,4) if (kind,i,j) in obs}
        allowed=[]
        for result,path in paths(.1,2.5,5):
            if not all(ok for x,ok in path[:first-1]):continue
            # A missing trial that was filled in the audit may be off this search path.
            if any(any(math.isclose(x,cube[0]['tests'][j-1][0]) and ok!=flag for x,ok in path)
                   for j,flag in evidence.items()):continue
            allowed.append(result)
        actual=groups[kind][i-1]['capacity']
        assert any(math.isclose(x,actual) for x in allowed)
        possible.append(allowed)
    brackets[kind]=(median(map(min,possible)),median(map(max,possible)))
print('Conditional estimator ranges',brackets)
assert brackets['land'][0]>max(brackets['fine'][1],brackets['diag'][1])
# A sensitivity analysis. Keep the bisection and impose one additional delivery
# condition on the same histories. The tested load may be skipped altogether.
# Allow even the unchecked decisions to be chosen to maximize the new median.
for extra in ('start90','nominal90'):
    maxima=[]
    for seed in range(1,9):
        o=obs['land',seed,3]
        result=bool(o['passed'] and o[extra])
        allowed=[cap for cap,path in paths(.1,2.5,5)
                 if all(passbit==result for x,passbit in path if math.isclose(x,o['load']))]
        maxima.append(max(allowed))
    print('Upper bound on 48 m median with',extra,median(maxima))
    assert median(maxima)<table[1]['median']

# The new ranking bounds compare with the three published baselines.
assert table[0]['median']>brackets['land'][1]
assert brackets['land'][0]>max(table[i]['median'] for i in [2,5,6])
bridged=[r['capacity'] for r in hi if r['d']=='cube' and r['f']==.25]
assert len(bridged)==8 and round(median(bridged),2)==2.25
assert not any(ok for x,ok in groups['kelvin'][7]['tests'])
assert sum(recorded(cube,i,cube[0]['tests'][2][0]) for i in range(1,9))==8
print('Archived cube with 25% random bridging',median(bridged))

# The pilot is described as two seeds. Allow any pair to be the omitted pair.
leave_out=[]
for pair in combinations(range(1,9),2):
    m={k:median(r['capacity'] for r in g if r['seed'] not in pair) for k,g in groups.items()}
    assert m['cube']>m['land']>max(m[k] for k in m if k not in ('cube','land'))
    leave_out.append(m['diag']>m['fine'])
    assert m['diag']!=m['fine']
print('Cube and 48 m retain places 1 and 2 in',len(leave_out),'of 28 omissions. Diagonal above 36 m in',sum(leave_out))
