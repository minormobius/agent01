"""Read the pinned stellar release plus the raw atom4-data and A10 snapshots. The optional final argument saves all per-star diagnostics."""
from pathlib import Path
from collections import Counter
import json, sys, subprocess, math, re
import numpy as np
if not __debug__: raise RuntimeError('Run without -O')
src,data,prior=[Path(x).resolve() for x in sys.argv[1:4]]
def load(p):
    return json.loads(p.read_bytes())
def table(name):
    return load(src/'four/papers/p2/data'/(name+'.json'))
def key(x):
    return x['G'],x['s'],x['m']
def when(t,limit):
    for a,b in zip(t,t[1:]):
        if a['Xc']>limit>=b['Xc']:
            return a['tGyr']+(b['tGyr']-a['tGyr'])*(a['Xc']-limit)/(a['Xc']-b['Xc'])
    return None
def extent(x):
    return [min(x),max(x)]
def near(a,b,rtol=0.00065):
    if a is None or b is None: return a is b
    return math.isclose(a,b,rel_tol=rtol,abs_tol=.000005)
q=lambda name:load(prior/(name+'.json'))
edge=q('peaks')
log=table('hottest4-limit')
limit=edge['cold4']['in_paper_units']
assert abs(log['cold4']-limit)<.000005
endpoints=[]
for m,u in zip(edge['edge'],log['edge'],strict=True):
    assert (m['Z'],m['A'])==(u['Z'],u['A'])
    assert abs(m['T_GK']-u['TmaxGK'])<.000005 and abs(m['lr']-u['lr'])<.00005
    endpoints.append(dict(Z=m['Z'],A=m['A'],T=m['T_GK'],light=m['ignition'],
                          increase_pct=m['required_increase'],shortfall_pct=100*(1-m['T_GK']/m['ignition']),
                          cold_in_fixed_units=limit*(2*m['Z']/m['A'])**(5/3)))
assert all(m['increase_pct']>0 for m in endpoints if m['Z']>=8)
# Use the source only to determine the order of nuclides in the checkpoint vectors.
js="""import {shell4} from './four/fusion/js/shell4.js'
const S=[1.5152,1.55,1.6,1.65,1.7,1.75,1.8,1.85]
console.log(JSON.stringify(Object.fromEntries(S.map(s=>[s,shell4(s,'ladder',{screen:true}).SPEC]))))"""
species=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=src))
runs=table('lifetimes')['runs']
suns={(x['G'],x['s']):x['sun']['m'] for x in runs if x['sun']}
cores={(v['s'],v['m']):v for v in table('cores4')['stars']}
ages={key(v):v for v in table('ages4')['stars']}
br={key(v):v for v in table('bracket4')['stars']}
ash={key(v):v for v in table('ash4')['stars']}
assert len(runs)==40 and sum(len(x['stars']) for x in runs)==608 and len(suns)==32
assert len(cores)==40 and ages.keys()==br.keys()==ash.keys() and len(ages)==64
rows=[]; clocks=[]; allkeys=set()
for f in sorted(data.glob('*ld0.02-the3f.json')):
    x=load(f)
    G,s,m=x['Grel'],x['s'],float(f.name.split('-lp-')[0].split('-')[-1])
    assert abs(m/x['m']-1)<.001
    k=G,s,m
    assert k not in allkeys
    allkeys.add(k)
    alt=f.with_name(f.name.replace('ld0.02-the3f','the3fs'))
    if not alt.exists(): alt=alt.with_suffix('.ckpt.json')
    t=x['track']
    b=load(alt)['track']
    assert t[0]['Xc']==b[0]['Xc']
    X0=t[0]['Xc']
    h,life=when(t,X0/2),when(t,.001)
    h2,life2=when(b,X0/2),when(b,.001)
    for method,half,full in [('ledoux',h,life),('schwarzschild',h2,life2)]:
        r=br[k][method]
        assert near(half,r['half']) and near(full,None if r.get('bound') else r['life']),(k,method,half,full,r)
    assert near(h,ages[k]['half'],.002) or abs(h-ages[k]['half'])<.006
    change=life/life2-1 if life and life2 else None
    if change is not None: assert abs(change-br[k]['vsSchwarzschild'])<.0012
    clocks.append(dict(G=G,s=s,m=m,half=h,half2=h2,life=life,life2=life2,change=change))
    # Preserve the owner's two distinct observational times.
    profile=x['profiles'][-1]; P=profile['rows']; qp=np.array([r['q'] for r in P])
    hp=np.array([r.get('1-1',r['H']) for r in P])
    heavy=np.array([sum(v for name,v in r.items() if re.fullmatch(r'\d+-\d+',name) and int(name.split('-')[0])>=3) for r in P])
    pHeavy=np.trapezoid(heavy,qp)
    assert abs(pHeavy-ash[k]['heavyShare'])<.00006, (k,pHeavy,ash[k]['heavyShare'])
    mix=max([v['q'] for v in P if v['stir']==1 and v['q']<.6]+[0])
    coarse=max(np.max(qp[(X0-hp>.05)|(heavy>.01)],initial=0),mix)
    if G==1e-17:
        z=cores[s,m]
        assert z['file']==f.name and abs(m*coarse-z['mcore41'])<=.000051,(k,coarse,z['mcore41'])
    # Additional resolution and timing sensitivity. No extra shell evolution.
    ck=load(f.with_suffix('.ckpt.json'))
    X=np.array(ck['S'])
    Z,A=np.array([[int(v) for v in name.split('-')] for name in species[str(s)]]).T
    assert X.shape==(401,len(A)) and Z[0]==A[0]==1
    mass=X@A
    assert max(abs(mass-1))<.0001,(f.name,min(mass),max(mass))
    H=X[:,0]; U=X[:,Z>=3]@A[Z>=3]
    qgrid=(np.arange(401)/400)**1.5
    touch=(X0-H>.05)|(U>.01)
    fine=max(np.max(qgrid[touch],initial=0),mix)
    coarseState=max(np.max(qgrid[::10][touch[::10]],initial=0),mix)
    # Next sample beyond the outermost flagged one. This brackets the edge
    # only under a single local crossing assumption. Keep the stir edge fixed.
    def next_node(g,touch):
        ix=np.flatnonzero(touch)
        return max(g[min(ix[-1]+1,len(g)-1)] if ix.size else 0,mix)
    pUpper=next_node(qp,(X0-hp>.05)|(heavy>.01))
    ckUpper=next_node(qgrid,touch)
    if G==1e-17:
        for tag,val in [('mcore',fine),('mnext',ckUpper),('mnext41',pUpper),('mstir',mix)]:
            assert abs(m*val-z[tag])<=.000051,(k,tag,val,z[tag])
        assert abs(fine-z['qcore'])<.0000051
        assert (life is not None)==z['reached']
        assert z['tmax']==(life is None and t[-1]['tGyr']>=199.9)
        assert not z['cut'] and z['stopped']==(not z['tmax'] and life is None)
        for tag,val,err in [('stateGyr',ck['t']/3.15576e16,.000006),('stateXc',H[0],.0051),
                    ('profileGyr',profile['tGyr'],.000051),('tGyr',t[-1]['tGyr'],.000051),('XcEnd',t[-1]['Xc'],.0051)]:
            assert near(z[tag],val,err),(k,tag,val,z[tag])
    last=np.trapezoid(U,qgrid)
    # Compare the final stored state and profile at identical sampling resolution.
    final41=np.trapezoid(U[::10],qgrid[::10])
    assert np.max(np.abs(qp-qgrid[::10]))<1e-12
    isSun=(G,s) in suns and abs(m/suns[G,s]-1)<.001
    rows.append(dict(G=G,s=s,m=m,analogue=isSun,half=h,exhaust=life,
                     profileGyr=profile['tGyr'],trackGyr=t[-1]['tGyr'],stateGyr=ck['t']/3.15576e16,
                     Xprofile=P[0]['H'],Xtrack=t[-1]['Xc'],Xstate=H[0],
                     reportedAsh=ash[k]['heavyShare'],profileAsh=pHeavy,final41=final41,checkpointAsh=last,
                     processed=coarse*m,profileNext=pUpper*m,checkpointProcessed=fine*m,checkpointNext=ckUpper*m,checkpoint41=coarseState*m,stirred=m*mix,
                     maxMassError=float(max(abs(mass-1))),
                     centralYe=float(X[0]@Z),centralMassError=float(mass[0]-1)))
assert allkeys==ages.keys()
sun=[r for r in rows if r['analogue']]
assert len(sun)==32
def hits(field,cold):
    return [int(sum(x[field]*g>=cold for x in rows if x['G']==1e-17)) for g in (1,1.25,1.5)]
both=[r for r in clocks if r['change'] is not None]
def comparison(a,b):
    diffs=[r[a]/r[b]-1 for r in both]
    return {'n':len(diffs),'within2pct':sum(abs(y)<=.02 for y in diffs),'fractionalRange':extent(diffs)}
first=[r for r in sun if r['s']<=1.55]
brief=dict(zeroAgeStars=sum(len(r['stars']) for r in runs),analogueCount=len(sun),
           half=extent([r['half'] for r in sun if r['half']]),halved=sum(bool(r['half']) for r in sun),
           lifetime=comparison('life','life2'),sameSampleHalf=comparison('half','half2'),
           nearStrength=len(first),exhausted=sum(r['exhaust'] is not None for r in first),
           completedProfileAsh=extent([x['profileAsh'] for x in first if x['exhaust']]),
           ashByProfile=extent([x['profileAsh'] for x in first]),ashByState=extent([x['checkpointAsh'] for x in first]),
           ladderStates=Counter('completed' if x['reached'] else 'time' if x['tmax'] else 'stopped' for x in cores.values()),
           census=hits('processed',limit),profileNext=hits('profileNext',limit),checkpointNext=hits('checkpointNext',limit),
           checkpoint41=hits('checkpoint41',limit),checkpointCensus=hits('checkpointProcessed',limit),
           slopeCases=sum(r['m']>limit for r in table('collapse4')['rows']),
           cold=limit)
ladder=[r for r in rows if r['G']==1e-17]
def idx(x):return [x['s'],x['m']]
def crossing(x,field='checkpointProcessed'):
    return next((g for g in [1,1.25,1.5] if g*x[field]>=limit),None)
brief.update(groupByFirstCrossing={str(g):[idx(x) for x in ladder if crossing(x)==g] for g in [1,1.25,1.5]},
    unresolved=[idx(x) for x in ladder if crossing(x) is None and x['exhaust'] is None],
    earlyCrossers=[idx(x) for x in ladder if crossing(x) is not None and x['exhaust'] is None],
    moves=[idx(x) for x in ladder if crossing(x)!=crossing(x,'processed')],
    stateLag=[idx(x) for x in ladder if abs(x['trackGyr']-x['stateGyr'])>1e-8],
    earlyProfiles=[idx(x) for x in ladder if x['profileGyr']<x['trackGyr']-1e-8],
    nearStrengthProfileLag=[[x['G'],x['s'],x['m']] for x in first if abs(x['profileGyr']-x['trackGyr'])>1e-8],
    zeroEdge=[idx(x) for x in ladder if x['checkpointProcessed']==0])
assert len(ladder)==40 and len(first)==8 and brief['exhausted']==3
assert [round(x*100) for x in brief['ashByProfile']]==[7,39]
assert [round(x*100,1) for x in brief['completedProfileAsh']]==[10.6,27.5]
assert brief['lifetime']['n']==49 and brief['lifetime']['within2pct']==30
assert round(100*min(brief['lifetime']['fractionalRange']))==-52
assert round(limit,6)==1.520080 and round(endpoints[2]['T'],4)==2.1744
for z,increase,shortfall in [(8,20.6,17.1),(9,62.4,38.4)]:
    test=next(m for m in endpoints if m['Z']==z)
    assert round(test['increase_pct'],1)==increase and round(test['shortfall_pct'],1)==shortfall
assert brief['checkpointCensus']==[4,10,12] and brief['checkpointNext']==[4,10,12] and brief['census']==[4,7,12]
assert all(crossing(x)==crossing(x,'checkpointNext') for x in ladder)
assert len(brief['unresolved'])==6 and len(brief['earlyCrossers'])==3
assert brief['checkpoint41']==[4,8,12]
assert all(s==1.5152 for s,m in brief['unresolved'])
assert brief['ladderStates']=={'completed':31,'stopped':7,'time':2}
# Emit only the key columns. Also retain every pair of clocks and every edge locally.
if len(sys.argv)>4: Path(sys.argv[4]).write_text(json.dumps(dict(rows=rows,clocks=clocks),indent=2,default=float)+'\n')
example=[{k:x[k] for k in ['G','s','m','profileGyr','trackGyr','stateGyr','exhaust','profileAsh','checkpointAsh']} for x in first]
print(json.dumps(dict(summary=brief,endpoints=endpoints,nearStrengthProfiles=example),indent=2,default=float))
