"""Exclude whole stars despite freeing all sixth-ring positions."""

from pathlib import Path
import json

from long_straight_385 import start, repair, complete, edges
from long_straight_gates import blocked, terms, valid, collision
from long_straight_paths import joint, complement, pierces
from check import sub, dot, cross


def paired(w, rows):
    if pierces(w, rows):
        return True
    signs = {}
    for row in rows:
        for key, _ in row:
            if key not in signs:
                a, b, c, d = (w[i] for i in key)
                q = dot(sub(d, a), cross(sub(b, a), sub(c, a)))
                signs[key] = 1 if q.lo > 0 else -1 if q.hi < 0 else 0
    return bool(collision(rows, signs))


def exclude(p, f, data, *, cover=joint):
    assert (len(p), len(f)) == (617, 847)
    left, right, cases = data
    t, i, a = left[0]
    other, j, b = right[0]
    assert t == other and len({t, i, a, b, j}) == 5
    assert {tri for tri in f if t in tri} == {
        tuple(sorted(tri)) for tri in ((t, i, a), (t, a, b), (t, b, j))}
    scope = {t, i, a, b, j}
    stats = []
    for edge, tests, keep in (left, right):
        pool = f + [tuple(sorted((*edge[:2], 617)))]
        es = edges(pool)
        for case in tests:
            valid(case, pool, es)
            scope.update(case)
        stats.append(blocked(p, edge, tests, complement(keep), tip=617))
    pool = f + [tuple(sorted(tri)) for tri in
                ((t, i, 617), (t, j, 618), (t, 617, 619), (t, 618, 619))]
    es = edges(pool)
    for case in cases:
        valid(case, pool, es)
        scope.update(case)
    ends = cover(p, left, right, [terms(*c) for c in cases], test=paired, depth_limit=36)
    print("excluded, first charts, joint and empty", t, stats, ends)
    return t, scope - {617, 618, 619}


def verify(q, g):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    scopes = dict(exclude(q[:617], g[:847], d) for d in data)
    assert len(scopes) == len(data) == 17
    print("excluded centers", sorted(scopes))
    return scopes


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify(*complete(*repair(*start())))
