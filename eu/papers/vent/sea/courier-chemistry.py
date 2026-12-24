"""Extend the 162 MPa calcite table from zero drawdown to added respiratory CO2."""
import json
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / 'chemistry'))
from speciation import Parcel, data, brentq

parcel = Parcel(c=.001, ca=.005, nacl=.05, ph=8.5)


def entry(temp, dose):
    def state(rock):
        # The added neutral CO2 changes DIC. Keep initial Na fixed, hence TA.
        return parcel.state(temp, -dose * 1e-6, rock * 1e-6)

    raw = state(0)

    def residual(rock):
        return state(rock)['Omega'] - 1

    # Use the original signed equilibrium extent and scan limits.
    lo, hi = (-450, 0) if raw['Omega'] < 1 else (0, 450)
    x = brentq(residual, lo, hi) if residual(lo) >= 0 >= residual(hi) else lo if hi == 0 else hi
    return [round(raw['pH'], 5), round(raw['Omega'], 6), round(x, 4)]


rows = [[entry(t, u) for u in range(0, 101, 10)] for t in data]
path = here.parents[2] / 'public/vent/sea/neighborhoods/mouth/couriers/added.mjs'
out = '// 5 mmol Ca/kg, added CO2 from 0 to 100 µmol/kg. See courier-chemistry.py.\n'
out += 'export default ' + json.dumps(rows, separators=(',', ':')) + ';\n'
if '--write' in sys.argv:
    path.write_text(out, encoding='utf-8')
else:
    assert out == path.read_text(encoding='utf-8')

# Verify both sides of the 5% comparison by interpolating log K before
# solving each 3 mm band instead of interpolating final extents.
if '--verify' in sys.argv:
    import subprocess
    import numpy as np
    script = """
    import {freeze} from './model.mjs';
    import {parse} from '../insulation/profile.mjs';
    import fs from 'node:fs';
    const rows=parse(fs.readFileSync('./budget.csv','utf8'));
    console.log(JSON.stringify(rows.map(r=>{
      const t=freeze(r);
      return [r.test,r.seed,t.bands,t.scenario(5).dose,r.mineral_g_day,r.co2_5_g_day];
    })));
    """
    cases = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', script], cwd=path.parent))
    knots = sorted(data)
    for test, seed, bands, dose, base, loaded in cases:
        totals = [0., 0.]
        for b in bands:
            t = b['T']
            data[t] = {k: np.interp(t, knots, [data[u][k] for u in knots]) for k in data[4]}
            for j, added in enumerate((0, dose)):
                x = entry(t, added - b['draw'])[2]
                totals[j] += b['flow'] * .0001000869 * x * (.23 * .88 if x > 0 else .16)
        print(test, seed, 'Atlas', base, loaded, 'band solve', *totals, flush=True)
        assert totals[1] < totals[0]
