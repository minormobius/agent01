"""Replay two-face completions of the exact C/D frames. See joins.md."""
from collections import Counter, defaultdict
from itertools import combinations, product
from math import isqrt
import json
import sys

from patch import HERE, LAB, H, S, cross, dot, edges, mul, normal, sub, vertices
from verify import disk, geometry, propose_inverse, separated

sys.path.insert(0, str(LAB.parent/'papers'/'p3'))
from band import band, index, location

Q = 10**100
FRAMES = LAB/'refit'/'bridges'/'complete'


def frame(name):
    folder = {'C': 'side_6', 'D': 'side_6b'}[name]
    z = json.loads((FRAMES/folder/'frame.json').read_text())
    assert z['Q'] == Q*10**120
    x, v = [[tuple(k//10**120 for k in row) for row in z[tag]] for tag in ('X', 'V')]
    return x, v, list(map(tuple, z['T']))


def links(t):
    adj = defaultdict(dict)
    for (i, j), k in index(t).items():
        adj[i][j] = k
    out = {}
    for i, arc in adj.items():
        ends = set(arc)-set(arc.values())
        if ends:
            start, = ends
        else:
            start = min(arc)
        path = [start]
        while path[-1] in arc and len(path) <= len(arc):
            path.append(arc[path[-1]])
        assert len(path) == len(arc)+1 and len(set(path[:-1])) == len(arc)
        if ends:
            assert path[-1] not in arc and len(arc) <= 5
        else:
            assert path[-1] == start and len(arc) == 7
        out[i] = path
    return out


def branches(x, i, a, b):
    """Two sphere-intersection proposals, checked by distances and determinants."""
    e, f = sub(x[a], x[i]), sub(x[b], x[i])
    span = sub(e, f)
    if dot(span, span) > 3*Q*Q:
        assert dot(span, span)-3*Q*Q > Q*Q//10**10
        return
    den = 2*(Q*Q+dot(e, f))
    r = cross(e, f)
    k = isqrt((den-Q*Q)*Q**6//(den*dot(r, r)))
    for sign in (1, -1):
        y = tuple(c+(u+v)*Q**2//den+sign*w*k//Q**2
                  for c, u, v, w in zip(x[i], e, f, r))
        steps = [sub(y, x[j]) for j in (i, a, b)]
        assert all(abs(dot(z, z)-Q**2)*10**92 < Q**2 for z in steps)
        assert sign*dot(r, steps[0])*100 > 18*Q**3
        yield sign, y


def grid(x):
    return [tuple(k*H//Q for k in row) for row in x]


def faces(i, f, k):
    return [(i, f[-1], k), (i, k, f[0])]


def target(n, t, fans):
    rim = {i: f[0] for i, f in fans.items() if f[0] != f[-1]}
    _, collar = band(n, t, rim)
    size, ball, _ = disk(7)
    src, dst = index(ball), index(collar)
    mapping = {0: 0, 1: 1}
    todo, seen = [(0, 1), (1, 0)], set()
    for i, j in todo:
        if (i, j) in seen or (i, j) not in src:
            continue
        seen.add((i, j))
        k = src[i, j]
        a = dst[mapping[i], mapping[j]]
        assert mapping.setdefault(k, a) == a
        todo.extend([(k, j), (i, k)])
    assert len(mapping) == len(set(mapping.values())) == size
    return [tuple(mapping[i] for i in f) for f in ball], dst


def sign(v):
    assert abs(v)*10**7 > H**3
    return 1 if v > 0 else -1


def piercing(p, edge, face):
    if set(edge).intersection(face):
        return False
    a, b = (p[i] for i in edge)
    x, y, z = (p[i] for i in face)
    n = normal(p, face)
    heights = [dot(n, sub(v, x)) for v in (a, b)]
    sides = [dot(sub(b, a), cross(sub(c, a), sub(d, a)))
             for c, d in ((x, y), (y, z), (z, x))]
    if any(abs(v)*10**7 <= H**3 for v in heights+sides):
        return False
    return sign(heights[0]) != sign(heights[1]) and len(set(map(sign, sides))) == 1


def relation(p, f, g):
    """Strict separator, strict piercing or a positive dependence at a shared vertex."""
    a, b = set(f), set(g)
    shared = sorted(a & b)
    if not shared:
        rows = [sub(p[i], p[j]) for i, j in product(f, g)]
        if separated(rows, H):
            return 'clear'
    else:
        u = shared[0]
        rows = [sub(p[i], p[u]) for i in a-b]+[sub(p[u], p[j]) for j in b-a]
        if len(shared) == 2:
            e = sub(p[shared[1]], p[u])
            if separated([cross(e, r) for r in rows], H*H):
                return 'clear'
        elif separated(rows, H):
            return 'clear'
        else:
            minors = [(-1)**i*dot(x, cross(y, z)) for i in range(4)
                      for x, y, z in [rows[:i]+rows[i+1:]]]
            if min(minors)*10**7 > H**3 or max(minors)*10**7 < -H**3:
                return 'sector'
    if any(piercing(p, edge, t) for s, t in ((f, g), (g, f)) for edge in combinations(s, 2)):
        return 'piercing'
    raise AssertionError((f, g, 'undecided'))


def box(p, t):
    return [(min(c), max(c)) for c in zip(*(p[i] for i in t))]


def clash(p, boxes, new):
    for f in new:
        bounds = box(p, f)
        for g, b in boxes:
            if any(x-v > 10**6 or u-y > 10**6 for (x, y), (u, v) in zip(bounds, b)):
                continue
            rel = relation(p, f, g)
            if rel != 'clear':
                return rel, f, g
    return None


def block(p, t, data):
    """Columns of M are signed bar gradients followed by positive corner normals."""
    sites, w = data
    assert sites == sorted(set(sites)) and set(sites) <= set(vertices(t))
    ids = {v: 3*i for i, v in enumerate(sites)}
    bars = [e for e in edges(t) if all(i in ids for i in e)]
    cols = [{ids[i]+k: H*d for i, j in (e, e[::-1])
             for k, d in enumerate(sub(p[i], p[j]))} for e in bars]
    for f in t:
        for i in f:
            if i in ids:
                cols.append({ids[i]+k: x for k, x in enumerate(normal(p, f))})
    assert len(cols) == len(w) and all(type(x) is int for x in w)
    assert min(w[len(bars):]) >= 9*10**7 and sum(map(abs, w)) < 120000*10**8
    rows = [{} for _ in range(3*len(ids))]
    for j, col in enumerate(cols):
        for i, x in col.items():
            rows[i][j] = x
    error = sum(abs(sum(x*w[j] for j, x in row.items())) for row in rows)
    assert error < H**2*1000, error/(H**2*10**8)
    # An untrusted floating inverse proposal. Check the column sums exactly.
    b = propose_inverse([{j: x//H for j, x in row.items()} for row in rows], len(cols))
    assert len(b) == len(cols) and all(len(r) == len(rows) for r in b)
    for j in range(len(rows)):
        assert sum(abs(r[j]) for r in b) < 90*S
        residual = sum(abs(sum(x*b[k][j] for k, x in row.items())-int(i == j)*H**2*S)
                       for i, row in enumerate(rows))
        assert residual*10 < H**2*S


def orientation_margin(p, t):
    # The same centroid order propagates through any adjacent pair.
    adj = {}
    for f in t:
        n = normal(p, f)
        for e in combinations(sorted(f), 2):
            if e in adj:
                u = sub(n, mul(-1, adj[e]))
                assert dot(u, u)*10**8 > H**4
            adj[e] = n


def velocity(x, v, t, extra, name):
    data = {int(i): tuple(row) for i, row in extra.items()}
    assert set(range(len(v), len(x))) <= data.keys() <= set(range(len(x)))
    v = v+[(0, 0, 0)]*(len(x)-len(v))
    for i, u in data.items():
        v[i] = u
    assert all(len(u) == 3 and all(type(c) is int and abs(c) < 10**6*Q for c in u)
               for u in v)
    for i, j in edges(t):
        e = sub(x[i], x[j])
        assert abs(dot(e, e)-Q**2)*10**92 < Q**2
        assert abs(dot(e, sub(v[i], v[j])))*10**88 < Q**2
    fans = links(t)
    low = 10**6
    for i, f in fans.items():
        def side(a, b):
            return dot(cross(sub(x[a], x[i]), sub(x[b], x[i])), v[i])

        assert all(abs(side(a, b))*10**25 > Q**3 for a, b in combinations(set(f), 2))
        signs = [side(f[0], b) > 0 for b in f[1:] if b != f[0]]
        assert signs == sorted(signs, reverse=True)
        for a, b in zip(f, f[1:]):
            n = normal(x, (i, a, b))
            h = dot(n, v[i])
            assert h > 0 and dot(v[i], v[i])*10**24 > Q**2
            low = min(low, isqrt((h*10**6)**2//(dot(n, n)*dot(v[i], v[i]))))
    assert low > {'C': 20000, 'D': 2000}[name]
    return low, sum(f[0] == f[-1] for f in fans.values())


def disjoint(name, groups, far):
    # A subfamily of mutually disjoint supports suffices for a lower bound.
    geometry_skip = {719, 892} if name == 'C' else set()
    joint_skip = {719, 816, 892, 953} if name == 'C' else {635, 689, 827, 885, 890, 999}
    sizes = []
    for allow_motion, skip in [(False, geometry_skip), (True, joint_skip)]:
        used = set()
        count = 0
        for i, (needs_motion, area) in sorted(groups.items()):
            if i in skip or (needs_motion and not allow_motion):
                continue
            assert not used.intersection(area)
            used.update(area)
            count += 1
        sizes.append(count)
    assert sizes == ([24, 34] if name == 'C' else [17, 26])
    assert sum(len(pair) for _, pair in far.values()) == len(set.union(
        *(pair for _, pair in far.values())))
    print('  disjoint supports, geometry / including motion', *sizes)
    print('  endpoint movement lower bounds in millionths',
          sorted((i, m) for i, (m, pair) in far.items()))


def check(name, data):
    x, v, t = frame(name)
    n = len(x)
    p = grid(x)
    fans = links(t)
    ball, dst = target(n, t, fans)
    boxes = [(g, box(p, g)) for g in t]
    counts = Counter()
    hits = {}
    duals = set()
    groups, far = {}, {}
    for i, f in sorted(fans.items()):
        if len(f) != 6:
            continue
        counts['sites'] += 1
        new = faces(i, f, n)
        k = dst[i, f[-1]]
        assert k >= n and k == dst[f[0], i]
        assert min(location(ball, new, list(range(n))+[k])) >= 2240
        choices = list(branches(x, i, f[-1], f[0]))
        area = {i, f[0], f[-1]}
        needs_motion = False
        if not choices:
            counts['far'] += 1
            h = sub(x[f[0]], x[f[-1]])
            # Lower round the span, reserve a millionth, upper round sqrt(3).
            lower = (isqrt(10**12*dot(h, h))//Q-1-1732051)//2
            assert lower > 0
            far[i] = lower, {f[0], f[-1]}
        for s, y in choices:
            pt = p+grid([y])
            r = clash(pt, boxes, new)
            if r:
                area.update(r[2])
                counts[r[0]] += 1
                continue
            geometry(pt, new)
            counts['clear'] += 1
            key = f'{i} {s}'
            if key in data['block']:
                orientation_margin(pt, t+new)
                block(pt, t+new, data['block'][key])
                active = set(data['block'][key][0])
                area.update(vertices([g for g in t if active.intersection(g)]))
                needs_motion = True
                duals.add(key)
                counts['blocked'] += 1
            else:
                hits[i, s] = (y, k)
                counts['pass'] += 1
        if not any(j == i for j, _ in hits):
            groups[i] = needs_motion, area
    assert len(groups)+len(hits) == counts['sites']
    assert set(data['block']) == duals
    assert sorted(hits) == list(map(tuple, data['pass']))
    assert len({i for i, _ in hits}) == len(hits)
    print(name, dict(counts))
    print('  closes', sorted(hits))
    disjoint(name, groups, far)
    remap, added = list(range(n)), []
    for (i, s), (y, k) in sorted(hits.items()):
        added.extend(faces(i, fans[i], len(x)))
        x.append(y)
        remap.append(k)
    assert len(set(remap)) == len(x)
    geometry(grid(x), added)
    target_ids = location(ball, t+added, remap)
    assert target_ids[:2240] == list(range(2240))
    assert min(target_ids[len(t):]) >= 2240
    occupied = [j for j in target_ids if j >= 2240]
    assert len(occupied) == len(set(occupied))
    low, complete = velocity(x, v, t+added, data['v'], name)
    v += [None]*len(hits)
    for i, u in data['v'].items():
        v[int(i)] = tuple(u)
    assert complete == 617+len(hits)
    print('  V E F', len(x), len(edges(t+added)), len(t+added), 'full stars', complete,
          'seventh', len(occupied), 'of 3647', 'margin floor ppm', low)

    return x, v, t+added, remap, dst, ball


if __name__ == '__main__':
    data = json.loads((HERE/'joins.json').read_text())
    for name in 'CD':
        check(name, data[name])
