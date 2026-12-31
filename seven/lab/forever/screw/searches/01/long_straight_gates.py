"""Classify the next single face at each edge of the fourth ring."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_19 import terms, collision
from long_straight_disk4 import build, faces, edges, choose
from long_straight_slit import separated
from check import add, sub, cross, dot, norm2, scale, rat, Q, I

TIP = 232


def intersect(values):
    return I(max(z.lo for z in values), min(z.hi for z in values))


def volume(a, b, c, d):
    # Enclose the same signed volume with each possible origin.
    values = []
    for s in (1, -1, 1, -1):
        z = dot(sub(b, a), cross(sub(c, a), sub(d, a)))
        values.append(z if s == 1 else -z)
        a, b, c, d = b, c, d, a
    return intersect(values)


def valid(case, f, e):
    i, j, a, b, c = case
    assert len(set(case)) == 5
    assert tuple(sorted((i, j))) in e and tuple(sorted((a, b, c))) in f


def blocked(p, edge, cases, ranges=None, *, tip=TIP):
    t, u, v = edge
    rows = [terms(*case) for case in cases]
    keys = sorted({key for row in rows for key, _ in row})
    b, c = sub(p[u], p[t]), sub(p[v], p[t])
    r = cross(b, c)
    d = add(p[t], sub(b, c))
    coeff = {}
    for key in keys:
        i, j, k, l = key
        if l == tip:
            A = volume(p[i], p[j], p[k], p[v]) if v not in key else rat(0)
            B = rat(2)*intersect([
                dot(cross(sub(p[y], p[x]), sub(p[z], p[x])), r)
                for x, y, z in ((i, j, k), (j, k, i), (k, i, j))])
            C = volume(p[i], p[j], p[k], d)
            coeff[key] = A, B, C
        else:
            z = volume(p[i], p[j], p[k], p[l])
            coeff[key] = z, rat(0), z

    def visit(chart, side, L, H, depth):
        signs = {}
        for key, (a, b, c) in coeff.items():
            if chart == -1:
                a, b, c = c, -b, a
            if side == -1:
                b = -b
            if chart == 1 and a.lo == a.hi == 0:
                # Cancel a positive factor on this chart. Parameter zero
                # would identify the new tip with the old third vertex.
                z = [b+c*L, b+c*H]
            else:
                # Quadratic Bernstein coefficients on [L,H].
                z = [a+L*(b+L*c), a+H*(b+H*c), a+(L+H)*rat(1, 2)*b+L*H*c]
            signs[key] = 1 if min(x.lo for x in z) > 0 else -1 if max(x.hi for x in z) < 0 else 0
        hit = collision(rows, signs)
        if hit:
            return 1, int(len(hit) == 2)
        assert depth < 18, (t, u, chart, side, L.lo, H.hi)
        mid = (L+H)*rat(1, 2)
        n, m = visit(chart, side, L, mid, depth+1)
        j, k = visit(chart, side, mid, H, depth+1)
        return n+j, m+k

    if ranges is None:
        ranges = [(d, s, 0, 1000) for d in (1, -1) for s in (1, -1)]
    results = [visit(chart, side, rat(a, 1000), rat(b, 1000), 0)
               for chart, side, a, b in ranges]
    return tuple(map(sum, zip(*results)))


def pin(p, f, e, i, proof):
    if len(proof) == 4:
        assert all(tuple(sorted((i, j))) in e for j in proof)
        z = volume(*(p[j] for j in proof))
        assert z.lo > 0 or z.hi < 0
        return set(proof)
    # With these three neighbors fixed the only other position is
    # the mirror image. Certify a forbidden intersection there.
    valid(proof, f, e)
    assert i in proof
    links = sorted(j if i == k else k for j, k in e if i in (j, k))
    assert len(links) == 3
    o, a, b = [p[j] for j in links]
    n = cross(sub(a, o), sub(b, o))
    w = p.copy()
    w[i] = sub(p[i], scale(n, rat(2)*dot(n, sub(p[i], o))*norm2(n).inv()))
    values = [volume(*(w[j] for j in key))*rat(s) for key, s in terms(*proof)]
    assert all(all(z.lo > 0 for z in g) or all(z.hi < 0 for z in g)
               for g in (values[:2], values[2:]))
    return set(proof) | set(links)


def open_edge(p, f, t, u, guide, *, tip=TIP):
    assert len(p) == tip
    w = p + [choose([p[t], p[u]], guide, 10**6)]
    new = {t, u, tip}
    count = 0
    for old in f:
        common = sorted(new.intersection(old))
        for m in range(1 << len(common)):
            drop = {i for j, i in enumerate(common) if m >> j & 1}
            left = new - drop
            right = set(old) - (set(common)-drop)
            assert separated([sub(w[i], w[j]) for i in left for j in right]), (t, u, old, m)
            count += 1
    return count


def box():
    p, h, _ = build(rat(0))
    delta = 12*(Q//10**5)
    return [[I(z.lo-delta, z.hi+delta) for z in v] for v in p], faces(h)


def verify():
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    p, f = box()
    e = edges(f)
    uses = Counter(a for face in f for a in combinations(face, 2))
    assert set(uses.values()) == {1, 2}
    rim = {a for a in e if uses[a] == 1}
    assert len(rim) == 147
    pins = dict(data["pins"])
    used = set()
    scopes = []
    for edge, cases in data["blocked"]:
        t, u, v = edge
        rim.remove(tuple(sorted((t, u))))
        assert tuple(sorted(edge)) in f
        pool = f + [tuple(sorted((t, u, TIP)))]
        for case in cases:
            valid(case, pool, edges(pool))
        leaves, paired = blocked(p, edge, cases)
        scope = set(edge).union(*map(set, cases)) - {TIP}
        enlarged = scope.copy()
        for i in sorted(scope):
            enlarged.update(pin(p, f, e, i, pins[i]))
            used.add(i)
        assert 124 not in enlarged
        assert all(not s & enlarged for s in scopes)
        scopes.append(enlarged)
        print("blocked, leaves, paired, sites, enlarged", t, u, leaves, paired, len(scope), len(enlarged))
    assert len(scopes) == 4 and used == set(pins)
    count = 0
    for t, u, g in data["open"]:
        rim.remove(tuple(sorted((t, u))))
        count += open_edge(p, f, t, u, g)
    assert not rim and len(data["open"]) == 143
    print("open, pairs, partitions", len(data["open"]), len(data["open"])*len(f), count)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
