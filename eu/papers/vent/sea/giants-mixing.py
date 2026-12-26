"""Equal masses of vent discharge and fresh seawater, at 162 MPa."""
from pathlib import Path
import json
import sys
import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / 'chemistry'))
from speciation import Parcel, data, solve, brentq

knots = sorted(data)
ocean = Parcel(c=.001, ca=.005, nacl=.05, ph=8.5)
temperatures = list(range(4, 101, 2))
for t in temperatures:
    data[t] = {k: np.interp(t, knots, [data[v][k] for v in knots]) for k in data[4]}


def potential(t, alk):
    # Both have 5 mmol Ca and 60 mmol Cl per kg. All initial DIC
    # comes from the ocean. Hot water brings sodium alkalinity.
    na = (ocean.feed['Na'] + .05 + alk * .001)/2

    def saturation(rock):
        s = solve(t, .0005 - rock, .005 - rock, .06, na,
                  initial_pH=9.8 if alk > 1.35 else 8.5)
        assert abs(s['TA'] + 2*rock - (ocean.feed['TA'] + alk*.001)/2) < 1e-9
        return s['Omega'] - 1

    if saturation(0) <= 0:
        return 0
    hi = next(r for r in (.0003, .0004, .00046) if saturation(r) <= 0)
    x = brentq(saturation, 0, hi, xtol=1e-14)
    assert abs(saturation(x)) < 1e-7 and 0 <= x < .0005
    # Two kg mixture for every kg of hot water.
    return round(200173.8 * x, 6)


rows = {str(a): [potential(t, a) for t in temperatures] for a in (0, .5, 1, 1.5, 2, 3)}
dest = here.parents[2] / 'public/vent/sea/neighborhoods/mouth/giants/mixing.mjs'
text = '// Potential mg calcite per kg of hot discharge. 4 to 100 °C in 2 K steps.\n'
text += 'export default ' + json.dumps(rows, separators=(',', ':')) + ';\n'
if '--write' in sys.argv:
    dest.write_text(text)
else:
    assert dest.read_text() == text
