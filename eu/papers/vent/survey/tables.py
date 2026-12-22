"""Export the actual 1,008 sites and thermochemical response to a native include."""
from pathlib import Path
import json, subprocess, sys
here=Path(__file__).resolve().parent
lab=here.parents[2]/'public/vent'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import t from './carbonate.mjs';
import {sites} from './shape.mjs';
console.log(JSON.stringify([t,sites.map(({a,r,area,j,near})=>[r,area,Math.cos(a-1.1),
  near.length,j===23?[...near.slice(1),near[0]]:near])]));
"""],cwd=lab))
chem,sites=data
extra=here/'calcium.json'
if '--solve' in sys.argv:
    sys.path.insert(0,str(here.parent/'chemistry'))
    from speciation import Parcel,brentq
    new={}
    for ca in [3,4]:
        parcel=Parcel(c=.001,ca=ca*.001,nacl=.05,ph=8.5)
        rows=[]
        for T in chem['temps']:
            r=[]
            for u in chem['uptake']:
                s=parcel.state(T,u*1e-6)
                def sat(x): return parcel.state(T,u*1e-6,x*1e-6)['Omega']-1
                lo,hi=(-450,0) if s['Omega']<1 else (0,450)
                x=brentq(sat,lo,hi) if sat(lo)>=0>=sat(hi) else lo if hi==0 else hi
                r.append([round(s['pH'],5),round(s['Omega'],6),round(x,4)])
            rows.append(r)
        new[str(ca)]={'alkalinity':parcel.feed['TA']*1e6,'rows':rows}
    extra.write_text(json.dumps(new,separators=(',',':'))+'\n')
chem['calcium'].update(json.loads(extra.read_text()))
def literal(x):
    return json.dumps(x,separators=(',',':')).replace('[','{').replace(']','}')
with open('grid.h','w') as out:
    print('static constexpr Site S[M]=',literal(sites),';',file=out)
    print('static constexpr double temperatures[13]=',literal(chem['temps']),';',file=out)
    print('static constexpr double TA[5]=',literal([chem['calcium'][str(c)]['alkalinity'] for c in range(1,6)]),';',file=out)
    print('static constexpr Pair table[5][13][31]=',literal([[[row[1:] for row in line] for line in chem['calcium'][str(c)]['rows']] for c in range(1,6)]),';',file=out)
