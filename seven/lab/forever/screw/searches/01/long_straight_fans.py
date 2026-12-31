"""Twenty more one-point gaps and a two-angle obstruction at 159."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_gates import blocked, terms, valid, volume
from long_straight_19 import circle
from long_straight_sprout import (
    add, build, choose, cross, dot, edges, faces, I, Jet, norm2, Q,
    rat, refit, separated, sub, DEN,
)
from check import scale


def pad(p, m):
    return [[I(z.lo-m, z.hi+m) for z in v] for v in p]


def positive(p, f, base, data):
    changes = dict(data["bridges"])
    choices = dict(data["choices"])
    assert len(changes) == len(data["bridges"]) == 40
    assert len(choices) == len(data["choices"]) == 45
    gaps = json.loads(Path(__file__).with_name("long_straight_gaps.json").read_text())
    old = {t: 1 if a is None else -1 for t, a, b in gaps if a is None or b is None}
    assert len(old) == 25 and old.items() <= choices.items()
    w, g = list(p), list(f)
    for a, b, guide in base["tips"]:
        k = len(w)
        if k in changes:
            w.append(choose([p[a], p[b]], changes[k], 10**10))
        else:
            w.append(choose([p[a], p[b]], guide, DEN))
        g.append(tuple(sorted((a, b, k))))
    degree = Counter(i for v in f for i in v)
    shared = {i for i, d in degree.items() if d == 3}
    assert len(shared) == 56 and set(choices) <= shared
    used = set()
    for t in sorted(shared):
        a, b = [v[-1] for v in g[len(f):len(f)+147] if t in v]
        d = norm2(sub(w[a], w[b]))
        assert d.lo > 0 and d.hi < 3*Q
        if t in choices:
            if t not in old:
                used.update((a, b))
            k = len(w)
            w.append(choose([w[t], w[a], w[b]], choices[t], 1))
            g.extend([(t, a, k), (t, b, k)])
    assert used == set(changes)
    assert (len(w), len(edges(g)), len(g)) == (424, 975, 552)
    # The original disk and unchanged bridges have already been checked
    # in the sprout replay. Compare everything involving a replacement
    # or any private point, including the original 25 private points.
    fresh = set(changes) | set(range(379, len(w)))
    pairs = count = 0
    for u, v in combinations(g, 2):
        if fresh.isdisjoint(u+v):
            continue
        pairs += 1
        common = sorted(set(u) & set(v))
        for mask in range(1 << len(common)):
            drop = {z for j, z in enumerate(common) if mask >> j & 1}
            left, right = set(u)-drop, set(v)-(set(common)-drop)
            assert separated([sub(w[i], w[j]) for i in left for j in right]), (u, v)
            count += 1
    print("new pairs, partitions, remaining", pairs, count, sorted(shared - choices.keys()))
    assert pairs == 63245
    return w, g


LEFT = (160, 159, 58)
RIGHT = (159, 158, 57)
TESTS = {1: (159, 234, 62, 84, 89), -1: (57, 158, 159, 233, 234)}


def tip(p, edge, sign, lo, hi):
    # The two left intervals use (chart, side) = (+,+) or (-,-).
    # The right interval uses (+,+). Enclose the derivative in this
    # single variable, with all old points independent of it.
    assert (lo+hi) % 2 == 0
    d = (hi-lo)//2
    t = Jet(I(lo+d, lo+d), rat(1), I(-d, d))
    i, j, k = edge
    x = circle(sub(p[j], p[i]), sub(p[k], p[i]), sign, t, sign)
    return tuple(z.plain() for z in add(p[i], x))


def both(p, chart, x, y, u, v, depth=0):
    a = tip(p, LEFT, chart, x, y)
    b = tip(p, RIGHT, 1, u, v)
    A, B = sub(a, p[159]), sub(b, p[159])
    q = dot(A, B)
    assert 2*q.lo > -Q and q.hi < Q
    r = ((rat(2)+rat(4)*q)*(rat(1)-q).inv()).root()
    for s, case in TESTS.items():
        z = add(add(A, B), scale(cross(A, B), rat(s)*r))
        final = add(p[159], scale(z, (rat(2)*(rat(1)+q)).inv()))
        w = p + [a, b, final]
        z = [volume(*(w[j] for j in key))*rat(sign) for key, sign in terms(*case)]
        if all(all(t.lo > 0 for t in g) or all(t.hi < 0 for t in g)
               for g in (z[:2], z[2:])):
            continue
        assert depth < 16
        if y-x >= v-u:
            mid = (x+y)//2
            return (both(p, chart, x, mid, u, v, depth+1) +
                    both(p, chart, mid, y, u, v, depth+1))
        mid = (u+v)//2
        return (both(p, chart, x, y, u, mid, depth+1) +
                both(p, chart, x, y, mid, v, depth+1))
    return 1


def exclusion(p, sample, h, f, data):
    assert set(h[57]) >= {158, 159, 58} and set(h[58]) >= {159, 160, 57}
    assert {tri for tri in f if 159 in tri} == {
        (57, 158, 159), (57, 58, 159), (58, 159, 160)}
    w = pad(p, 20*Q//10**6)
    sites = set()
    for edge, key, ranges in (
            (LEFT, "left", [(1, 1, 0, 925), (1, -1, 0, 1000),
                            (-1, 1, 0, 1000), (-1, -1, 0, 925)]),
            (RIGHT, "right", [(1, 1, 0, 855), (1, 1, 895, 1000),
                              (1, -1, 0, 1000), (-1, 1, 0, 1000), (-1, -1, 0, 1000)])):
        t, u, v = edge
        assert tuple(sorted(edge)) in f
        pool = f + [tuple(sorted((t, u, 232)))]
        sites.update(edge)
        for case in data[key]:
            valid(case, pool, edges(pool))
            sites.update(case)
        print("angle filter, intervals and paired tests", key, blocked(w, edge, data[key], ranges))
    pool = f + [(159, 160, 232), (158, 159, 233), (159, 232, 234), (159, 233, 234)]
    for case in TESTS.values():
        valid(case, pool, edges(pool))
        sites.update(case)
    sites -= {232, 233, 234}
    assert all(max(a.hi-b.lo, b.hi-a.lo)*10**6 <= 20*Q
               for i in sites for a, b in zip(sample[i], p[i]))
    m = Q//1000
    leaves = [both(w, s, 925*m, Q, 855*m, 895*m) for s in (1, -1)]
    print("joint leaves, old sites", leaves, sorted(sites))
    return sites


def verify():
    here = Path(__file__)
    base = json.loads(here.with_name("long_straight_sprout.json").read_text())
    data = json.loads(here.with_suffix(".json").read_text())
    p, h, _ = build(rat(0))
    f = faces(h)
    q = refit(p, f, base["changes"])
    sample = refit(build(rat(1, 10**6))[0], f, base["changes"])
    exclusion(q, sample, h, f, data)
    positive(sample, f, base, data)
    positive(pad(q, Q//10**8), f, base, data)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
