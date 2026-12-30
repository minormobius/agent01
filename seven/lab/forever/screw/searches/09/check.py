"""Exact check of the extra hypothesis of theorem 1 in README.md on certified patches: from every edge the patch can be built corner by corner,
each new corner joined to at most three earlier ones by independent edges. So the two ends of any edge move freely, apart from the edge itself. Also no corner has two edges in one straight line.
Integers only, no packages.   python3 check.py [patch.json ...]     The patches' own checks (exact edges, strict order) are in ../02/check.py and ../../../three-ring/check.py"""
import json
import os
import sys
from itertools import combinations

here = os.path.dirname(os.path.abspath(__file__)); files = sys.argv[1:] or [os.path.join(here, *p) for p in (('..', '02', 'patch.json'), ('..', '02', 'patch3.json'), ('..', '..', '..', 'three-ring', 'template.json'))]


def det(a, b, c): return a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])


for name in files:
    D = json.load(open(name)); Q, P, T = D['Q'], D['points'], D['faces']; n = len(P); near = [set() for _ in P]
    for t in T:
        for a, b in combinations(t, 2): near[a].add(b); near[b].add(a)
    E = [(a, b) for a in range(n) for b in near[a] if a < b]; used = Q**3; most = 0


    def size(v, old):                                                       # how independent the edges from v to its (at most three) earlier neighbours are, 1 = square to each other
        R = [[P[w][k] - P[v][k] for k in range(3)] for w in old]
        if len(R) > 3: return 0
        if len(R) < 2: return Q**3
        if len(R) == 3: return abs(det(*R))
        return max(abs(det(R[0], R[1], x)) for x in ([Q, 0, 0], [0, Q, 0], [0, 0, Q]))


    for a, b in E:                                                          # take the patch apart down to the edge; read backwards this builds it up
        left = set(range(n)); todo = sorted(left - {a, b})
        while todo:
            rest = []
            for v in todo:
                s = size(v, near[v] & left)
                if s * 200 >= Q**3: most = max(most, len(near[v] & left)); used = min(used, s); left.discard(v)
                else: rest.append(v)
            if len(rest) == len(todo): raise SystemExit('FAILED: %s cannot be built from edge %d-%d' % (name, a, b))
            todo = rest
    line = min(size(v, c) for v in range(n) for c in combinations(sorted(near[v]), 2))
    if line * 10**6 < Q**3:                                                 # exact corners are within 1e-10 of the listed ones, which changes this by less than 1e-8
        raise SystemExit('FAILED: %s has two edges nearly in one line' % name)
    print('%s: %d corners, %d edges; built from every edge, at most %d earlier neighbours; least independence used %.4f; no two edges at a corner in one line, least %.5f' % (os.path.relpath(name, here), n, len(E), most, used / Q**3, line / Q**3))
print('PASS')
