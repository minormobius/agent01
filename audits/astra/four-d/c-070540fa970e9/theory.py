"""A10. Zero-offset cycle cuts, IDM inverse spacing, and a control with finite acceleration."""
import math, sys, csv, json
from pathlib import Path
import numpy as np
from scipy.optimize import minimize_scalar,brentq
from scipy.integrate import solve_ivp

L,U,C,J=72.,13.9,44.,1/6.5
def spacing(v):
    return 4.5+(2+1.2*v)/math.sqrt(1-(v/U)**4)
vp=minimize_scalar(lambda v:-v/spacing(v),bounds=(0,U),method='bounded',options={'xatol':1e-13}).x
qm=vp/spacing(vp)
w=qm/(J-qm/U)
def uniform(k):
    return k*brentq(lambda v:spacing(v)-1/k,0,U-1e-10)
def lines(qb):
    # An observer starting at green traverses j streets then waits until
    # the next cycle. Enumerate the possible first stops, no epsilon sweep.
    G=qb*C/qm
    result=[('S',qb,0.)]
    for tag,speed in [('F',U),('B',w)]:
        for j in range(1,math.ceil(G*speed/L)+1):
            span=L*j
            time=span/speed
            assert time<C
            left=qm*max(0,G-time)
            intercept=(left+(span*J if tag=='B' else 0))/C
            slope=span/C*(1 if tag=='F' else -1)
            result.append((tag+str(j),intercept,slope))
    return result
def envelope(k,cuts):
    return min((a+b*k,label) for label,a,b in cuts)
def peak(cuts):
    knots=[(a-x)/(y-b) for _,a,b in cuts for _,x,y in cuts if b!=y]
    return max((envelope(k,cuts)[0],k) for k in knots if 0<=k<=J)
def travel():
    sol=solve_ivp(lambda t,p:(p[1],1.5*(1-(p[1]/U)**4)),(0.,32.),[0.,0.],
                  dense_output=True,rtol=2e-12,atol=1e-13)
    return [brentq(lambda t:sol.sol(t)[0]-i*L,0,32) for i in range(1,5)]

def write_csv(name,rows):
    with open(name,'w',newline='') as f:
        wr=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator='\n')
        wr.writeheader()
        wr.writerows(rows)

def analyze(root):
    src=Path(root)/'ana/papers/p1/data'
    archived=json.loads((src/'runs/mfdring.json').read_text())['results']
    P=json.loads((src/'mfd-theory.json').read_text())
    records=[json.loads(x) for x in open('windows.jsonl')]
    counts={(r['mode'],r['nominal']):r for r in records}
    assert len(counts)==len(records)==len(archived)==34
    for a in archived:
        r=counts[a['part'],a['kNominal']]
        assert r['count']==a['cars'] and r['cold']['grants']==round(a['q']*57600)
    print("All 34 archived flows reproduced as cold starts")
    results={}
    allrows=[]
    for tag,field in [('cold','grants'),('warm','grants'),('floating','grants'),('warm','entries')]:
        name=tag+'_'+field
        def flow(mode,k):
            return counts[mode,k][tag][field]/57600
        one=[flow('one',k) for k in [.02,.05,.08,.11]]
        qb=np.mean(one[1:3])
        cuts=lines(qb)
        mx,kstar=peak(cuts)
        G=C*qb/qm
        rows=[]
        for a in P['rows']:
            k0=a['kNominal']
            k=counts['lit',k0]['count']/3456
            bound,cut=envelope(k,cuts)
            q=flow('lit',k0)
            unlit=flow('unlit',k0)
            eq=uniform(k)
            rows.append(dict(window=name,nominal=k0,k=k,lit=q,unlit=unlit,idm=eq,unlit_error=unlit/eq-1,
                             T=bound,cut=cut,T_error=q/bound-1,include=int(bound>=.2*mx),published_T=a['T']))
        sel=[r for r in rows if r['include']]
        rms=math.sqrt(np.mean([r['T_error']**2 for r in sel]))
        ctrl=max(abs(r['unlit_error']) for r in rows)
        m=max(r['lit'] for r in rows)
        results[name]=dict(one=one,qB=qb,G=G,cap_T=mx,peak_k=kstar,capacity=m,capacity_error=m/mx-1,
                 RMS=rms,included=len(sel),control=ctrl,free_speed=rows[0]['lit']/rows[0]['k'],
                 max_abs_dT=max(abs(r['T']-r['published_T']) for r in rows))
        allrows.extend(rows)
    print('equilibrium',qm,w,'IDM from rest',travel())
    for key,row in results.items():
        print(key,*(f'{k}={row[k]:.7g}' for k in ('qB','G','capacity','cap_T','capacity_error','RMS','control','free_speed','included')))
    write_csv('curve.csv',allrows)
    Path('theory.json').write_text(json.dumps(dict(qm=qm,vp=vp,w=w,arrival=travel(),windows=results),indent=2)+'\n')
if __name__=='__main__':
    analyze(sys.argv[1])
