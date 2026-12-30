# A sheet for the lab's tools: python3 -I tojson.py SHEET.bin OUT.json writes {"P": corners, "T": triangles} as ../lab/sheets/*.json have it.
# Absent corners of a patch keep their number and are given as null.
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))
from disk import disk
f, o = sys.argv[1:3]; n = int(np.fromfile(f, dtype=np.int32, count=1)[0]); x = np.fromfile(f, dtype=np.float64, offset=8).reshape(-1, 3); on = np.isfinite(x).all(1)
json.dump({'P': [p.tolist() if q else None for p, q in zip(x, on)], 'T': [list(map(int, t)) for t in disk(n)[1] if on[list(t)].all()]}, open(o, 'w'))
