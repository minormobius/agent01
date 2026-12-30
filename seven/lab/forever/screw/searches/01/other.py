"""Free Y, keeping only R beyond the original frame."""
import json

from gate import sphere_pair
from joins import HERE, grid, links, block, branches
from patch import H, sub, vertices
from turn import G, bounds, add

SITES = [335, 546, 888, 1441, 1442, 1700, 1701, 1702, 2161, 2162]


def check(x, t):
    # Exact old positions and R can move within 1e-13 of the Q-grid values.
    o, r, d = (bounds(x[i], G//10**13) for i in (888, 2161, 1441))
    first, second = sphere_pair(sub(r, o), sub(d, o))
    alt = dict(branches(x, 888, 2161, 1441))[1]
    p = grid(x)
    for i in [888, 2161, 1441]:
        for a, b in zip(bounds(x[i], G//10**13), p[i]):
            assert max(abs(a.lo-b*G//H), abs(a.hi-b*G//H)) <= G//10**11
    for ray, ref in [(first, grid([alt])[0]), (second, p[2162])]:
        for a, b in zip(add(o, ray), ref):
            assert max(abs(a.lo-b*G//H), abs(a.hi-b*G//H)) <= G//10**11
    p[2162] = grid([alt])[0]
    partial = t[:-8]
    assert links(partial)[2161] == [1702, 888, 2162]
    block(p, partial, (SITES, json.loads((HERE/'other.json').read_text())))
    print('Free Y, first branch force, second inside the joint exclusion')
    return set(vertices([g for g in partial if set(SITES).intersection(g)]))
