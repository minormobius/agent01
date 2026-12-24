"""Regenerate theory and compare the cuts, finite volumes and the recorded test."""
from theory import analyze
from pathlib import Path
from statistics import mean
import json, csv, sys, math

def read(name):
    with open(name) as f:
        return list(csv.DictReader(f))
def rms(x):
    return math.sqrt(mean(r*r for r in x))
def bounds(x):
    return [min(x),max(x)]

def compare(root):
    analyze(root)
    raw=Path(root)/'ana/papers/p1/data'
    published=json.loads((raw/'mfd-theory.json').read_text())['rows']
    data=list(map(json.loads,open('windows.jsonl')))
    worker=json.loads(Path('worker_probe.json').read_text())
    observed=next(r for r in data if r['mode']=='one' and r['nominal']==.05)
    assert worker['grants']==observed['cold']['grants']
    wave=read('wave.csv')
    curves=read('curve.csv')
    summary=json.loads(Path('theory.json').read_text())['windows']
    results={}
    for tag,dt in [('cold',.025),('warm',.025),('warm',.0125)]:
        values=[r for r in wave if r['window']==tag and float(r['dt'])==dt]
        rows=[r for r in curves if r['window']==tag+'_grants']
        assert len(values)==len(rows)==15
        assert all(abs(float(x['k'])-float(y['k']))<1.e-10 for x,y in zip(values,rows))
        actual=[float(r['lit']) for r in rows]
        tri=[float(r['triangle']) for r in values]
        idm=[float(r['idm_fd']) for r in values]
        target=[float(r['T']) for r in rows]
        cap=max(tri)
        selection=[i for i in range(15) if tri[i]>=.2*cap]
        low=[float(r['T_error']) for r in rows if float(r['nominal'])<=.04]
        branch=[actual[i]/idm[i]-1 for i in range(15) if .08<=float(rows[i]['nominal'])<=.12]
        # An independent, continuous-density upper limit is the mean
        # service of the signal. A sampled maximum brackets the true peak
        # from below up to discretization error.
        exact=summary[tag+'_grants']['qB']
        vals=dict(capacity_on_sweep=cap,capacity_relative_to_sweep=max(actual)/cap-1,
            capacity_relative_to_service=max(actual)/exact-1,
            included=len(selection),RMS_vs_triangle=rms([actual[i]/tri[i]-1 for i in selection]),
            RMS_vs_idm_on_same_range=rms([actual[i]/idm[i]-1 for i in selection]),
            max_difference_triangle_vs_T=max(abs(x/y-1) for x,y in zip(tri,target)),
            low_density_vs_T=bounds(low),congested_vs_idm=bounds(branch))
        if tag=='cold':
            for key,data_key in [('triangle','Q'),('idm_fd','Qidm')]:
                vals[key+'_vs_published_max_rel']=max(abs(float(r[key])/x[data_key]-1) for r,x in zip(values,published))
        results[tag+str(dt)]=vals
    # Separate the transient in the measured flow from the change in qB.
    for signal in ('cold','warm'):
        q=[float(r['lit']) for r in curves if r['window']==signal+'_grants']
        for calibration in ('cold','warm'):
            key=calibration+'_grants'
            cap=summary[key]['cap_T']
            targets=[float(r['T']) for r in curves if r['window']==key]
            results[signal+'_flow_vs_'+calibration+'_T']={
                'capacity_error':max(q)/cap-1,
                'shape_rms':rms([x/t-1 for x,t in zip(q,targets) if t>=.2*cap])}
    one=sorted((x for x in data if x['mode']=='one'),key=lambda r:r['nominal'])
    results['signal_entries']={key:[x[key]['signalEntries'] for x in one] for key in ('cold','warm')}
    results['max_grants_vs_entries_after_warm']=max(abs(x['warm']['grants']/x['warm']['entries']-1) for x in data)
    results['clamps']=sum(x['warm']['squeezed'] for x in data)
    Path('checks.json').write_text(json.dumps(results,indent=2)+'\n')
    print(json.dumps(results,indent=2))

if __name__=='__main__':
    compare(sys.argv[1])
