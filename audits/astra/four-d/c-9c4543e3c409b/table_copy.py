"""Write a comparison table only to a new scratch file. Never replace the source."""
from pathlib import Path
import csv, json, sys
src=Path(sys.argv[1])/'four/fusion/eps4.json'
dst=Path(sys.argv[2])
law=json.loads(src.read_text())
seen=set()
for r in csv.DictReader(open('ladder.csv')):
    s,i,j=r['s'],int(r['i']),int(r['j'])
    assert (s,i,j) not in seen
    seen.add((s,i,j))
    assert float(r['T'])==law['T'][i] and float(r['rho'])==float(law['rho'][j])
    m=law['models']['ladder'][s]
    assert float(r['rho_ref'])==float(m['rhoRef'][i])
    cell=m['grid'][i][j]
    assert float(r['posted_eps_Wkg'])==cell['eps']
    cell['th']=float(r['half_s']) if r['half_s'] else None
    cell['eps']=float(r['eps_Wkg'])
assert len(seen)==len(law['models']['ladder'])*len(law['T'])*len(law['rho'])==2728
law['about']='Astra A9 fixed-network sensitivity with BDF and exact half events. Published rhoRef retained.'
dst.parent.mkdir(parents=True,exist_ok=True)
with dst.open('x') as f: json.dump(law,f,separators=(',',':'))
