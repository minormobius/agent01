"""Robust edge/face crossings in the five unconstrained outward examples."""
from pathlib import Path
import json
from fractions import Fraction

if not __debug__:
    raise RuntimeError("Run without -O")

samples = [
    ("outward_4", 50, 85, 182),
    ("outward_4_quarter", 37, 64, 82),
    ("outward_5", 76, 77, 95),
    ("outward_5_low", 37, 65, 69),
    ("outward_5_plain", 24, 74, 99),
]


def orientation(p, q, r, s):
    (a, b, c), (d, e, f), (g, h, i) = [[x-y for x,y in zip(t,p)] for t in (q,r,s)]
    return a*(e*i-f*h) + b*(f*g-d*i) + c*(d*h-e*g)


def check(name, i, j, f):
    source = Path(__file__).resolve().parents[2] / "lab/sheets" / (name + ".json")
    z = json.loads(source.read_text(), parse_float=Fraction)
    t = z["T"]
    assert any(i in u and j in u for u in t)
    assert len(set(t[f]+[i,j])) == 5
    # Verify graph distance from the center using the actual stored faces.
    neighbors = [set() for _ in z["P"]]
    for tri in t:
        for v in tri:
            neighbors[v].update(tri)
    ball = {0}
    depth = 0
    while not set(t[f]+[i,j]) <= ball:
        assert depth < 5
        ball = set.union(*(neighbors[u] for u in ball))
        depth += 1
    a, b, c, p, q = [z["P"][v] for v in t[f]+[i,j]]
    assert max(abs(x-y) for v in (a,b,c,p,q) for w in (a,b,c,p,q)
               for x,y in zip(v,w)) < 2
    plane = [orientation(a,b,c,v) for v in (p,q)]
    edge = [orientation(p,q,u,v) for u,v in ((a,b),(b,c),(c,a))]
    assert plane[0]*plane[1] < 0 and all(h*edge[0] > 0 for h in edge)
    lo = min(map(abs, plane+edge))
    # For sup-coordinate changes r <= .01, six monomials each cost
    # at most 3 * (2r) * 3^2, so the full change is at most 324r.
    assert lo > Fraction(324,10**6)
    print(name, "within", depth, "rings, edge", i, j, "triangle", t[f],
          "least absolute determinant in millionths", int(lo*10**6))


if __name__ == "__main__":
    for row in samples:
        check(*row)
