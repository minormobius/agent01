"""A3–A6. Aggregate event counts, test published tolerances and compare by city."""
from pathlib import Path
import sys, csv, json
from statistics import mean
from math import sqrt
from collections import Counter

root=Path(sys.argv[1])/'ana/papers/p1/data/runs'
def raw(tag):
    return json.loads((root/(tag+'.json')).read_text())['results']
def output(name,rows):
    with open(name,'w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
def event_rows():
    rows=list(map(json.loads,open('events.jsonl')))
    ids=sorted(r['id'] for r in rows)
    assert ids==list(range(116))
    return rows

def lights(data):
    result=[]
    for part in (3,4):
        for K in ([2] if part==3 else [3,6,9]):
            by_design={}
            for d in (['flat','six'] if part==3 else ['six','four','through','flat']):
                rows=[r for r in data if r['K']==K and r['design']==d and r['part']==part]
                assert sorted(r['seed'] for r in rows)==list(range(5,9 if part==3 else 8))
                def summed(k): return sum(r[k] for r in rows)
                grants=summed('grants')
                wait=summed('delay')/grants
                trips=summed('end')
                x=dict(part=part,K=K,design=d,seeds=len(rows),demand_h=summed('demand')/len(rows),
                       grants=grants,wait=wait,completed=trips,trip_s=summed('seconds')/trips,
                       trip_m=summed('metres')/trips,km=summed('roads')*.072/len(rows))
                if d!='through':
                    C=22*(3 if d=='six' else 2)
                    web=(C-18)**2/(2*C)
                    x.update(webster=web,delta_pct=100*(wait/web-1))
                if part==4:
                    old,=[a for a in raw('fourway') if a['K']==K and a['junction']==d]
                    assert old['trips']==trips
                    for a,b in [('trip','trip_s'),('dist','trip_m'),('wait','wait'),('km','km')]:
                        assert abs(old[a]-x[b])<1e-7
                result.append(x)
                by_design[d]=x
            if part==4:
                six,four,through,flat=[by_design[k] for k in ('six','four','through','flat')]
                print('A4',K,'trip gain, wait ratio, extra m, through excess, flat/four',
                       *[round(x,6) for x in [1-four['trip_s']/six['trip_s'],four['wait']/six['wait'],
                         four['trip_m']-six['trip_m'],through['trip_m']/six['trip_m']-1,flat['wait']/four['wait']]])
                assert four['trip_s']<six['trip_s'] and .4<four['wait']/six['wait']<.6
                assert 60<four['trip_m']-six['trip_m']<120 and 1.35<through['trip_m']/six['trip_m']<1.5
                assert abs(flat['wait']/four['wait']-1)<.2
    for r in result:
        if r['part']==3 or r['design'] in ('six','four'): assert abs(r['delta_pct'])<15
    output('lights.csv',result)

def classify(done,demand,slope,n):
    if done>.9*demand and slope<.02*n+demand/600: return 'steady'
    if done/demand>=.9-2/sqrt(demand/15) and slope<.05*n: return 'borderline'
    return 'locking'

def storage(data):
    names=dict(six='six-way, lights',four='woodpile, lights',crown='crown',gap='gap rings')
    summary=[]
    for x in data:
        if x['part']!=5: continue
        K,B,d=x['K'],x['B'],x['design']
        src='microland-a1' if K==4 else f'blocks{B}-a1'
        rec,=[r for r in raw(src) if r['design']==names[d] and r['centres']==x['centres'] and r['load']==x['load']]
        ref=classify(rec['done'],rec['demand'],rec['grow'],rec['active'])
        active=x['n4'][-1]
        slope=(active-x['n4'][0])/4
        done=15*x['completed']
        assert 4*slope==x['requestsStarted']-x['completed']-x['aborts']
        assert sum(x['perMinute'])==x['completed']
        trip=x['seconds']/x['completed']
        tag=classify(done,x['demand'],slope,active)
        delta_cnt=x['completed']-round(rec['done']/15)
        if x['seed']==5:
            assert x['landSeed']==rec['seed'] and x['demand']==rec['demand']
        summary.append({**{k:x[k] for k in ('K','B','design','centres','load','seed','landSeed','demand')},
                   'completed_h':done,'delivered':done/x['demand'],'trip_s':trip,'active':active,'grow':slope,
                   'threshold':.02*active+x['demand']/600,'clamps':x['squeezed'],'verdict':tag,'published':ref,
                   'delta_count':delta_cnt,'delta_trip_s':trip-rec['trip'],'delta_active':active-rec['active']})
    base=[r for r in summary if r['seed']==5]
    assert len(base)==56
    print('A5 seed 5',len(base),'exact counts',sum(r['delta_count']==0 for r in base),
          'exact verdicts',sum(r['verdict']==r['published'] for r in base),
          'max trip diff',max(abs(r['delta_trip_s']) for r in base))
    for r in summary:
        if (r['verdict']=='steady') != (r['published']=='steady'):
            print('changes vs archive',*[r[k] for k in ('seed','K','B','design','centres','load','delivered','published','verdict')])
    output('storage.csv',summary)

def controls():
    with open('equal.jsonl') as f: runs=list(map(json.loads,f))
    with open('lights.csv') as f: grid=list(csv.DictReader(f))
    for k in (3,6,9):
        obs=[x for x in runs if x['K']==k]
        assert sorted(x['seed'] for x in obs)==[5,6,7]
        six,=[r for r in grid if r['design']=='six' and int(r['K'])==k]
        assert abs(mean(x['demand'] for x in obs)-float(six['demand_h']))<1e-7
        time=sum(x['tripTime'] for x in obs)/sum(x['trips'] for x in obs)
        print('A4 equal demand',k,time,'gain',1-time/float(six['trip_s']))
    with open('storage.csv') as f: storage_rows=list(csv.DictReader(f))
    with open('paired.csv') as f: fixed=list(csv.DictReader(f))
    assert len(fixed)==5
    for r in fixed:
        baseline,=[x for x in storage_rows if x['design']==r['design'] and x['centres']==r['centres']
                   and x['K']=='3' and x['B']=='60' and x['seed']=='5' and x['load']=='1.5']
        if r['B']=='60':
            for a in ('completed_h','active','grow','trip_s'): assert abs(float(baseline[a])-float(r[a]))<1e-6
        print('A5 short-street OD weights',r['design'],r['centres'],r['B'],r['completed_h'],r['steady'])
    with open('demand.csv') as f: tv=[float(x['OD_TV']) for x in csv.DictReader(f)]
    print('Offered demand total variation',min(tv),max(tv))

def static():
    stored={r['seed']:r['runs']['1'] for r in raw('robust')}
    names=dict(six='six-way, lights',four='four-way woodpile, lights',crown='crown roundabouts',
               gap='flat rings, third street through')
    calc=list(csv.DictReader(open('assignment.csv')))
    assert len(calc)==480
    obs={(r['design'],int(r['seed'])):float(r['mean_seconds']) for r in calc}
    ordered=[sorted((obs[d,i],d) for d in names) for i in range(1,121)]
    for d in names:
        times=sorted(obs[d,i] for i in range(1,121))
        changes=[abs(obs[d,i]-stored[i][names[d]]['commute']) for i in range(1,121)]
        print('A6',d,'mean/worst tenth/max delta',mean(times),mean(times[-12:]),max(changes))
    print('A6 first, last',Counter(row[0][1] for row in ordered),Counter(row[-1][1] for row in ordered))
    print('min winning margin',min(r[1][0]-r[0][0] for r in ordered))
    print('worst absolute gap',max(abs(float(r['gap'])) for r in calc))
    assert all(abs(float(r['gap']))<.001 for r in calc)
if __name__=='__main__':
    static()
    data=event_rows()
    lights(data)
    storage(data)
    controls()
