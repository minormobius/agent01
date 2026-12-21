# Write a sheet out as the page's data file:  python3 export_page.py sheets/grown_6.json > ../grown.js
import json, sys, numpy as np
from disk import disk
m=json.load(open(sys.argv[1])); x=np.array(m['P']); x=x-x[0]
n=next(k for k in range(1,12) if disk(k)[0]==len(x))
assert [tuple(t) for t in m['T']]==[tuple(t) for t in disk(n)[1]], 'corners must be numbered as disk(n) numbers them'
flat=','.join(f'{v:.9f}'.rstrip('0').rstrip('.') for v in x.ravel())
print(f'''// seven/grown.js: a sheet that never joins up with itself, off the lattice, {n} layers deep.
// Made by seven/lab (grow2.py and finish.py): each layer is budded from the boundary of the one before as small
// triangles and enlarged to unit size while a solver keeps every edge on length and lets nothing
// cross. Nothing here is trusted: fold.js audits it on the page and in the selftest.
//
// Corners are listed in the order lattice.js's disk(n) numbers them, as three coordinates each.

export const GROWN_LAYERS = {n};
const flat = '{flat}'.split(',').map(Number);
export const GROWN = []; for (let i = 0; i < flat.length; i += 3) GROWN.push([flat[i], flat[i + 1], flat[i + 2]]);''')
