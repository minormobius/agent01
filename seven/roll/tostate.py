# A finished sheet, or a part_n / voids.cpp file, as a state for `roll --resume`: python3 tostate.py SHEET.bin OUT.bin
# From a whole sheet of n layers it makes a state for layer n+1 with nothing of that layer there yet; from a file with holes, one for the same layer.
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))
from disk import disk
n = int(np.fromfile(sys.argv[1], np.int32, 1)[0]); x = np.fromfile(sys.argv[1], np.float64, offset=8).reshape(-1, 3); there = np.isfinite(x).all(1); n += bool(there.all())
V, T = disk(n)[:2]; E = V + len(T) - 1; X = np.zeros((V, 3)); X[:] = x[0]; X[:len(x)][there] = x[there]; on = np.zeros(V, np.uint8); on[:len(x)] = there; tv = on.astype(float)
with open(sys.argv[2],'wb') as f:
    np.array([n, V, E],np.int32).tofile(f); np.array([3e-5, .1]).tofile(f); X.tofile(f); tv.tofile(f); on.tofile(f); np.ones(2*E).tofile(f)
