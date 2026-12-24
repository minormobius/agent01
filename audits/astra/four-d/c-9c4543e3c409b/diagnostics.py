"""Endpoint diagnostics and conditional (not fitted) plasma-density stress tests."""
import json, sys
import numpy as np
from burn import inputs, points, solve, table, MU

root=sys.argv[1]
data=inputs(root)
_,nets,law,_=data
trace={q['name']:q for q in json.load(open('trace.json'))}
# Initial electron fraction for 75% hydrogen and 25% 4He by mass.
YE0=.875
# Illustrative central normalization from dmmap4.mjs CORE, not a measured EC reference.
ANCHOR=5.e17*YE0/MU

def thresholds():
    for s,net in nets.items():
        B={x['key']:x['B'] for x in net['species']}
        if '5-9' not in B or '4-9' not in B: continue
        rates={r['kind']:r['lam'] for r in net['reactions'] if r['r']==['5-9'] and r['p']==['4-9']}
        delta=B['4-9']-B['5-9']
        q=delta-1.29333236+.51099895
        ec,beta=rates.get('ec',0.),rates.get('beta',0.)
        yield dict(s=s,B59=B['5-9'],B49=B['4-9'],EC_MeV=q,beta_plus_MeV=q-2*.51099895,
                   lambda_EC=ec,lambda_beta=beta,EC_over_beta=ec/beta if beta else None)

def ash():
    for pt,rep,_ in points(root,data):
        _,fractions=solve(data,pt)
        archived=rep['now']['ash']
        for sp,x in zip(nets[str(pt['s'])]['species'],fractions):
            key=sp['key']
            if x>=.01 or key in archived:
                yield dict(name=pt['name'],species=key,half_mass_fraction=x,
                           posted_mass_fraction=archived.get(key))

def checks():
    for pt,rep,_ in points(root,data):
        ref,_=solve(data,pt)
        a=trace[pt['name']]
        same,_=solve(data,pt,target=a['stop_H'])
        # Limit where identical p+p pairs are the bottleneck, with four protons
        # consumed per p+p initiation after 3He electron capture and 1-3+p.
        rx=next(r for r in nets[str(pt['s'])]['reactions'] if r['r']==['1-1','1-1'])
        k=np.exp(np.interp(np.log(pt['T']),data[0],np.log(rx['k'])))*pt['rho']/pt['rhoRef']
        approx=1/(2*k*.75)
        yield dict(name=pt['name'],last_H=a['stop_H'],owner_s=a['stop_s'],correct_s=ref['t'],
                   exact_s_at_owner_H=same['t'],overshoot_time_pct=100*(same['t']/ref['t']-1),
                   integration_time_pct=100*(a['stop_s']/same['t']-1),
                   interpolated_time_pct=100*(a['linear_s']/ref['t']-1),
                   interpolated_eps_pct=100*(a['linear_eps']/ref['eps']-1),
                   pp_limit_s=approx,pp_limit_pct=100*(approx/ref['t']-1))

def variants():
    pts=[pt for pt,_,_ in points(root,data)]
    pts.append(dict(name='max_corner',s=1.5152,T=law['T'][-1],rho=law['rho'][-1],
                     rhoRef=law['models']['ladder']['1.5152']['rhoRef'][-1]))
    for pt in pts:
        ne=pt['rho']*YE0/MU
        modes={'as_specified':{},'no_added':{'remove':'added'},'no_He3_EC':{'remove':'2-3'},
               'no_59_EC':{'remove':'5-9'},'Ye_only':{'ne_ref':ne},'ne_CORE':{'ne_ref':ANCHOR}}
        for mode,options in modes.items():
            r,_=solve(data,pt,**options)
            if mode=='as_specified': ref=r
            yield dict(name=pt['name'],mode=mode,ne_initial_per_m4=ne,t=r['t'],eps=r['eps'],
                       time_ratio=r['t']/ref['t'],eps_ratio=r['eps']/ref['eps'],final_Ye=r['Ye'])

if __name__=='__main__':
    table('thresholds.csv',thresholds())
    table('ash.csv',ash())
    table('endpoints.csv',checks())
    table('sensitivity.csv',variants())
