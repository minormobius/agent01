"""Validate the sweep, print the main contrasts and build the portable range calculator."""
from collections import defaultdict
from pathlib import Path
import csv, math, json, statistics as st,sys
here=Path(__file__).resolve().parent
rows=defaultdict(list)
with (here/'runs.csv').open() as f:
    for r in csv.DictReader(f):
        tag=r.pop('case')
        v={k:float(x) for k,x in r.items()}
        assert all(math.isfinite(x) and x>=0 for x in v.values())
        rows[(tag,int(v['gain']),v['flow'],v['rate'])].append(v)
assert len(rows)==70
result=[]
for (tag,gain,q,p),a in rows.items():
    assert sorted(s['seed'] for s in a)==[976+7919*i for i in range(64)]
    m=lambda k:st.mean(s[k] for s in a)
    catch=m('catchC')/100
    orig=rows[tag,gain,q,0]
    pct=st.quantiles([x['catchC']/100 for x in a],n=10,method='inclusive')
    d=dict(tag=tag,gain=gain,q=q,rate=p,wet=m('meanKrill')/1000,food=m('eatenC')/1000,growth=m('newC')/100,catch=catch,
           p10=pct[0],p90=pct[-1],stock0=st.mean(s['meanKrill'] for s in orig)/1000,
           annual0=st.mean(s['newC'] for s in orig)/100,dead=sum(s['final']==0 for s in a),supply=4.19203436*q,
           input=m('input')/1e6,output=m('output')/1e6,heat=m('extractedW')/1e3,carbon=m('grossC')/1000,spare=m('surplusC')/1000,
           o2=m('oxygenForCatch')/1000,early=m('earlyCatch')/100,late=m('lateCatch')/100)
    assert d['supply']>=d['input']>=d['output']>=d['heat']/1000
    assert abs(d['o2']-catch*.238)<1e-7
    assert d['carbon']>=d['spare']>=d['food']
    result.append({k:round(x,9) if type(x)==float else x for k,x in d.items()})
    if p==.25 or (tag=='standard'):
        print('%11s %3g %4g %4g  %5.2f MW, stock %6.2f kg, catch %7.3f kg  world at 1%% %8.3f t, lost %2d/64'%(tag,gain,q,p,d['output'],d['wet'],catch,catch/q,d['dead']))
assert rows['standard',1,1,.25][0]['rate']==.25
assert all(r['final']==0 for r in rows['standard',1,1,.6])
assert sum(r['final']==0 for r in rows['fixed',1,.1,.25])==58
assert abs(st.median(r['originalGrowth'] for r in rows['standard',1,1,0])/100-5.153)<.01
with (here/'summary.csv').open('w') as f:
    w=csv.DictWriter(f,fieldnames=list(result[0]),lineterminator='\n');w.writeheader();w.writerows(result)
if '--site' in sys.argv:
    data=[{k:(v if k=='tag' else float(v)) for k,v in row.items()} for row in result]
    dest=here.parents[2]/'public/vent/sea/range/scenarios.mjs'
    dest.write_text('// 64 field histories per condition. Reproduce with papers/vent/range/build.py.\nexport default '+json.dumps(data,indent=1)+';\n')
elif len(sys.argv)>1:
    content=(here/'page.html').read_text().replace('/*SUMMARIES*/',json.dumps(result,separators=(',',':')))
    Path(sys.argv[1]).write_text(content)
