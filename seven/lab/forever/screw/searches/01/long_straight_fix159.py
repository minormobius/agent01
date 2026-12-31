"""A sharp two-site fourth-ring refit for 159 with all 45 earlier fans."""

import json
from itertools import combinations
from pathlib import Path

from long_straight_fans import (
    build, choose, cross, dot, edges, exclusion, faces, norm2, pad,
    positive, Q, rat, refit, scale, separated, sub, terms, valid, volume,
)
from long_straight_gates import pin


def flip159(w):
    o, a, b = [w[j] for j in (57, 58, 158)]
    n = cross(sub(a, o), sub(b, o))
    return sub(w[159], scale(n, rat(2)*dot(n, sub(w[159], o))*norm2(n).inv()))


def necessary(w, f, sites, pins):
    # Work first on just the fourth disk. At least two old sites change.
    e = edges(f[:315])
    assert set(pins) == sites
    for i, row in pins.items():
        pin(w[:232], f[:315], e, i, row)

    # If only 159,160 change there, the first position is forced.
    assert {j if i == 159 else i for i, j in e if 159 in (i, j)} == {57, 58, 158, 160}
    assert {j if i == 160 else i for i, j in e if 160 in (i, j)} == {58, 159, 161}
    q = list(w)
    q[159] = flip159(w)
    for j in (362, 363):
        assert (159, j) in edges(f)
        assert norm2(sub(q[159], w[j])).lo > Q
    assert (160, 361) in edges(f)
    for s in (1, -1):
        x = choose([q[i] for i in (58, 159, 161)], s, 1)
        assert norm2(sub(x, w[361])).lo > Q
    for case in ((57, 159, 155, 156, 366), (57, 159, 154, 155, 367)):
        valid(case, f, edges(f))
        z = [volume(*(q[j] for j in key))*rat(s) for key, s in terms(*case)]
        assert all(all(x.lo > 0 for x in g) or all(x.hi < 0 for x in g)
                   for g in (z[:2], z[2:]))


def repair(w, f, tape):
    q = list(w) + [None]
    g = f + [(159, 362, 424), (159, 363, 424)]
    second = len(tape) == 10
    if second:
        q.append(None)
        g.extend([(154, 367, 425), (154, 368, 425)])
    e = edges(g)
    assert (len(q), len(e), len(g)) == (425+second, 978+3*second, 554+2*second)
    active = {159} | {i for i, _, _ in tape}
    assert len(active) == len(tape)+1
    extras = {7: set(), 8: {368}, 10: {368, 369, 425}}
    assert active == {159, 160, 361, 362, 363, 366, 367, 424} | extras[len(tape)]
    done = set(range(len(q))) - active
    q[159] = flip159(w)
    done.add(159)
    for i, anchors, guide in tape:
        assert {j for j in done if tuple(sorted((i, j))) in e} == set(anchors)
        assert len(anchors) == len(set(anchors)) in (2, 3)
        q[i] = choose([q[j] for j in anchors], guide, 10**10)
        done.add(i)
    assert all(norm2(sub(q[i], w[i])).lo > 0 for i in active if i < len(w))
    for i, j in e:
        d = norm2(sub(q[i], q[j]))
        assert d.lo <= Q <= d.hi
    pairs = 0
    for u, v in combinations(g, 2):
        if active.isdisjoint(u+v):
            continue
        pairs += 1
        common = sorted(set(u) & set(v))
        for mask in range(1 << len(common)):
            drop = {z for j, z in enumerate(common) if mask >> j & 1}
            left, right = set(u)-drop, set(v)-(set(common)-drop)
            assert separated([sub(q[i], q[j]) for i in left for j in right]), (u, v)
    # The only other shared site with a changed incident bridge is 154.
    span = norm2(sub(q[367], q[368]))
    assert span.lo > 3*Q if len(tape) == 7 else 0 < span.lo <= span.hi < 3*Q
    print("changes, additional pairs, squared span at 154",
          len(active)-1-second, pairs, span.lo/Q, span.hi/Q)
    return q, g


def initial():
    here = Path(__file__)
    data = json.loads(here.with_suffix(".json").read_text())
    base = json.loads(here.with_name("long_straight_sprout.json").read_text())
    fans = json.loads(here.with_name("long_straight_fans.json").read_text())
    p, h, _ = build(rat(0))
    f = faces(h)
    q = refit(p, f, base["changes"])
    sample = refit(build(rat(1, 10**6))[0], f, base["changes"])
    return data, base, fans, q, sample, h, f


def verify():
    data, base, fans, q, sample, h, f = initial()
    sites = exclusion(q, sample, h, f, fans)
    for disk in (sample, pad(q, Q//10**8)):
        w, g = positive(disk, f, base, fans)
        necessary(w, g, sites, dict(data["pins"]))
        for name in ("seven", "eight", "nine"):
            repair(w, g, data[name])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
