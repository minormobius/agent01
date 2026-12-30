"""Read just the certificate data from a pinned three-ring source directory."""

import json
from pathlib import Path
import sys
from lift import complex_check
from inverse import bounds
from planes import check

if not __debug__:
    raise RuntimeError("Assertions are required")
D = json.loads((Path(sys.argv[1]) / "template.json").read_bytes())
Q, P, U, T = [D[k] for k in ("Q", "points", "rates", "faces")]
assert Q == 10**15 and len(P) == len(U) == 63
for key, width in [("points", 3), ("rates", 3), ("faces", 3), ("order", 5), ("apart", 5)]:
    assert all(len(r) == width and all(type(k) is int for k in r) for r in D[key])
edges = complex_check(T)
rho, M, (delta, err) = bounds(P, U, Q, edges)
check(D, Q, P, U, T, rho, M, delta, err)
