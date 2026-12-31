"""Solve the fifth disk with any nearby exact inner disk held fixed."""

import json
from pathlib import Path

from long_straight_disk4 import ball, disk, edges, faces, identify
from long_straight_slit import separation, family
from long_straight_transfer import verify_inverse
from check import add, cross, dot, I, norm2, Q, rat, sub


def reference():
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    p = [tuple(rat(x, 10**24) for x in row) for row in data["coordinates"]]
    h = dict(enumerate(data["links"]))
    assert all(len(v) == 3 for v in p) and len(p) == 617
    assert all(len(row) == len(set(row)) == 7 for row in h.values())
    assert h[5] == [30, 4, 7, 6, 24, 33, 34]
    labels = identify(h, 5)
    assert set(labels) == set(labels.values()) == set(range(617))
    f = faces(h)
    assert {tuple(sorted(labels[i] for i in t)) for t in f} == set(faces(dict(enumerate(disk(5)[:232]))))
    assert len(f) == 847 and len(edges(f)) == 1463
    error = 0
    for i, j in edges(f):
        z = norm2(sub(p[i], p[j]))
        error = max(error, Q-z.lo, z.hi-Q)
    print("squared edge residual <=", error/Q)
    assert error*10**22 < Q
    return p, h


def matrices(p, h):
    for m in (4, 3, 2, 1):
        assert verify_inverse(p, h, ball(h, 5, m), bound=64, gain_bound=16) == (
            1449, 1400, 1267, 917)[m-1]


def tube(p, h, e):
    w = [[I(z.lo-e, z.hi+e) for z in v] for v in p]
    a, x, y, b, d = [sub(w[i], w[5]) for i in (30, 33, 34, 4, 24)]
    r = cross(add(a, x), y)
    assert dot(r, cross(a, y)).lo > 0
    assert dot(a, cross(d, r)).lo > 0 and dot(b, cross(d, x)).lo > 0
    assert dot(a, cross(r, b)).hi < 0 and dot(d, cross(b, a)).hi < 0
    counts = separation(w, h, r)
    print("faces, pairs, partitions, rescaled", *counts)
    return counts


def motion(p, h):
    from long_straight_collar import Jet
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    v = [tuple(rat(x, 10**10) for x in row) for row in data["velocities"]]
    assert len(v) == len(p) and all(len(row) == 3 for row in v)
    assert max(max(abs(x.lo), abs(x.hi)) for row in v for x in row)*100 < 263*Q
    err = 0
    for i, j in edges(faces(h)):
        z = dot(sub(p[i], p[j]), sub(v[i], v[j]))
        err = max(err, -z.lo, z.hi)
    print("linear residual <=", err/Q)
    assert err*10**8 < 2*Q
    # Jet with base point zero and one-sided derivative range.
    q, links, _ = family(Jet(rat(0), rat(1), I(0, Q//10**6)))
    assert links[5] == h[5]
    initial = speed = 0
    for i in ball(h, 5, 1):
        for x, y, z in zip(q[i], p[i], v[i]):
            c, d = (x.c, x.d) if isinstance(x, Jet) else (x, rat(0))
            initial = max(initial, c.hi-y.lo, y.hi-c.lo)
            speed = max(speed, d.hi-z.lo, z.hi-d.lo)
    print("initial and speed errors <=", initial/Q, speed/Q)
    assert initial*10**22 < Q and speed*10**4 < 2*Q


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    p, h = reference()
    motion(p, h)
    assert tube(p, h, 3*Q//10**6) == (847, 358281, 364910, 58)
    matrices(p, h)
