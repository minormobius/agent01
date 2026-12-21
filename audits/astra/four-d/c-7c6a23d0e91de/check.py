"""Recompute the reported decisions without the paper's table generator. Python 3.11+."""
from collections import defaultdict
import json
import math
from pathlib import Path
from statistics import median, mean, correlation, linear_regression
import sys


def rows(name):
    return json.loads((root/'ana/papers/p1/data/runs'/(name+'.json')).read_text())['results']


def summary(values):
    return [min(values),median(values),max(values)]


def patterns():
    data, roads, rankings, flips = {}, {}, [], []
    for i in (0,1):
        for r in rows('patterns-a'+str(i)):
            name = r['design']
            key = (name,r['centres'],r['load'])
            steady = r['done']>=.9*r['demand'] and r['grow']<r['active']/50+r['demand']/600
            assert steady == r['steady']
            if i and r['load']<=1 and data[(0,*key)]['steady']!=steady:
                flips.append(key)
            data[(i,*key)] = r
            length = r['shape']['road']
            assert roads.setdefault(name,length)==length
        for c in (1,4):
            peak = [v for (s,_,k,x),v in data.items() if (s,k,x)==(i,c,1)]
            fast = [min((r for r in peak if ('rings' in r['design'])==ring),
                        key=lambda r:r['fast'])['design'] for ring in (False,True)]
            passes = sorted(v['design'] for v in peak if v['steady'])
            assert all('Voronoi' in s for s in fast) and not any('Voronoi' in s for s in passes)
            diamond = data[(i,'diamond',c,1)]
            rankings.append(dict(rule=i,centres=c,pass_peak=passes,fast=fast,
                                 diamond_fraction=diamond['done']/diamond['demand']))
    assert len(data)==120
    return dict(roads_m=roads,flips=sorted(flips),ranking=rankings)


def inverted(tests):
    low = min((x for x,y in tests if not y),default=math.inf)
    high = max((x for x,y in tests if y),default=-math.inf)
    return [low,high] if low<high else []


def capacities():
    chosen, all_pass, rev = {}, [], []
    for f,lo,hi in [('capacity',.1,2.5),('capacity-hi',1,8)]:
        for r in rows(f):
            key = (r['d'],r['f'],r['mode'],r['seed'])
            l,h = lo,hi
            assert len(r['tests'])==5
            for x,ok in r['tests']:
                assert math.isclose(x,math.sqrt(l*h),rel_tol=1e-12)
                if ok:
                    l=x
                else:
                    h=x
            assert (l,h)==(r['lo'],r['hi']) and math.isclose(r['capacity'],math.sqrt(l*h))
            if f=='capacity' and key[:2]==('cube',0) and all(y for _,y in r['tests']):
                all_pass.append(r['seed'])
            if f=='capacity-hi':
                prior = chosen[key]
                assert all(r[k]==prior[k] for k in ['road','perConflict','detour','redraws'])
                pair = inverted(r['tests']+prior['tests'])
                if pair:
                    rev.append([r['f'],r['seed'],*pair])
            chosen[key]=r
    groups=defaultdict(list)
    for key,r in sorted(chosen.items()):
        groups[key[:3]].append(r)
    table=[]
    for g,rs in groups.items():
        assert len(rs)==8
        table.append(dict(group=g,cap=summary([r['capacity'] for r in rs]),
                          hourly_per_km=summary([r['capacity']*r['peak']*1000/r['road'] for r in rs]),
                          hourly_per_lane_km=median(r['capacity']*r['peak']*500/r['road']/r['lanes'] for r in rs),
                          mean_spacing=mean(r['perConflict'] for r in rs),
                          no_pass=sum(not any(y for _,y in r['tests']) for r in rs)))
    def corr(rs):
        return correlation([math.log(r['perConflict']) for r in rs],[math.log(r['capacity']) for r in rs])
    within={d:corr([r for r in chosen.values() if r['d']==d]) for d in ['cube','diamond','kelvin']}
    pooled=[r for r in chosen.values() if r['dim']==3]
    z=[math.log(r['detour']) for r in pooled]
    def residuals(field):
        values=[math.log(r[field]) for r in pooled]
        m,b=linear_regression(z,values)
        return [y-m*x-b for y,x in zip(values,z)]
    partial=correlation(residuals('capacity'),residuals('perConflict'))
    return dict(first_cube_all_pass=sorted(all_pass),inversions=sorted(rev),table=table,
                n=len(pooled),log_correlation=corr(pooled),partial=partial,within=within)


def trace(r,j):
    # A fixed-step bisection's final midpoint determines every branch that was taken.
    if j:
        c=r['rounds'][j-1]['capacity']
        lo,hi=c/1.8,c*1.8
    else:
        lo,hi=.25,2.5
    final=r['rounds'][j]['capacity']
    tests=[]
    for _ in range(4 if j else 5):
        mid=math.sqrt(lo*hi)
        tests.append((mid,final>mid))
        if final>mid:
            lo=mid
        else:
            hi=mid
    assert abs(math.log(math.sqrt(lo*hi)/final)) < 1e-12
    return tests


def retrofit():
    idx={}
    edge=[]
    for rule in (0,1):
        for r in rows('retrofit-a'+str(rule)):
            key=(rule,r['d'],r['kind'],r['pick'],r['seed'])
            assert key not in idx
            idx[key]=r
            for j,q in enumerate(r['rounds']):
                count=[0,2,8,24][j]
                assert q['count']==count==q['rings' if r['kind']=='ring' else 'bridged']
                t=trace(r,j)
                if all(b==t[0][1] for _,b in t) and (j or key[2:4]==('ring','random')):
                    edge.append([*key,count,'high' if t[0][1] else 'low'])
    assert len(idx)==64
    table=[]
    for rule in (0,1):
        for d in ('cube','diamond'):
            for kind in ('bridge','ring'):
                line=[]
                for j in range(4):
                    worst,random=[[idx[rule,d,kind,pick,s]['rounds'][j]['capacity']
                                   for s in range(1,5)] for pick in ('need','random')]
                    line.append([median(worst),median(random),sum(a>b+1e-10 for a,b in zip(worst,random))])
                table.append(dict(rule=rule,design=d,retrofit=kind,medians_and_worst_wins=line))
    rev,changed,detail=[],0,[]
    for d in ('cube','diamond'):
        for seed in range(1,5):
            u,v=[idx[i,d,'ring','random',seed] for i in (0,1)]
            assert u['sites']==v['sites']
            for j in (1,2,3):
                q,w=u['rounds'][j],v['rounds'][j]
                assert all(q[k]==w[k] for k in ['count','rings','perConflict','detour'])
                changed+=int(abs(q['capacity']-w['capacity'])>1e-10)
                pair=inverted(trace(u,j)+trace(v,j))
                if pair:
                    rev.append([d,seed,q['count'],*pair])
                if d=='diamond' and j==3:
                    detail.append([seed,v['rounds'][0]['capacity'],w['capacity'],q['capacity']])
    return dict(table=table,censored=sorted(edge),changed=changed,inversions=rev,diamond24=detail)


def replay(file):
    runs=[json.loads(row) for row in Path(file).read_text().splitlines()]
    assert len(runs)==33
    pairs=defaultdict(dict)
    outcomes=[]
    for r in runs:
        samples=r.pop('series')
        assert all(n==starts-done-aborts for n,starts,done,aborts in samples)
        if r['id'].startswith('A7'):
            assert len(samples)==72
            name={'grid':'grid, six-way','diamond':'diamond','lights':'Voronoi, random',
                  'rings':'Voronoi random, rings'}[r['id'][3:]]
            src=next(q for q in rows('patterns-a'+str(int(r['pullAway'])))
                     if (q['design'],q['load'],q['centres'])==(name,1,1))
            assert src['steady']==r['ok'] and abs(src['done']-r['perHour']) < 1e-5
            assert r['perHour']==15*(samples[-1][2]-samples[47][2])
            assert r['growth']==(samples[-1][0]-samples[47][0])/4
            assert r['ok']==(r['perHour']>=.9*11520 and r['growth']<samples[-1][0]/50+19.2)
        else:
            assert len(samples)==60
            fit=linear_regression(range(30),[x[0] for x in samples[30:]])
            assert abs(fit.slope*6-r['slope'])<1e-9
            assert r['starts']==samples[-1][1]-samples[29][1]
            early=2*(samples[35][2]-samples[11][2])<samples[35][1]-samples[11][1]
            nominal=960*r['load']
            assert early==r['early']
            assert r['ok']==(not early and fit.slope*6<r['starts']/50
                             and r['starts']>=nominal-3*math.sqrt(nominal))
            if r['id'].startswith('A9-grid'):
                pairs[(r['seed'],r['load'])][r['rings']]=r['ok']
                assert r['pullAway']
        outcomes.append(r)
    counts=[]
    for load in [.8,.9,1.]:
        a,b=zip(*[(pairs[s,load][0],pairs[s,load][24]) for s in range(1,5)])
        counts.append([load,sum(a),sum(b),sum(x and not y for x,y in zip(a,b)),sum(y and not x for x,y in zip(a,b))])
    return dict(runs=outcomes,grid=counts)


if __name__=='__main__':
    root=Path(sys.argv[1])
    result=dict(A7=patterns(),A8=capacities(),A9=retrofit())
    if len(sys.argv)>2:
        result['control']=replay(sys.argv[2])
    print(json.dumps(result,indent=2))
