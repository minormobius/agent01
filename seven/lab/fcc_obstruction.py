"""Exhaustive integer check for the FCC obstruction in CONTINUATION.md.

The supplied weights are hints. No optimization solver or external package
participates in the proof. Run with python3 fcc_obstruction.py.
"""

from collections import defaultdict
from itertools import combinations, permutations, product
from pathlib import Path


def require(ok):
    if not ok:
        raise ValueError("failed certificate or enumeration check")


def add(x, y):
    return x[0] + y[0], x[1] + y[1], x[2] + y[2]


def sub(x, y):
    return x[0] - y[0], x[1] - y[1], x[2] - y[2]


def dot(x, y):
    return sum(a * b for a, b in zip(x, y))


def cross(x, y):
    a, b, c = x
    d, e, f = y
    return b * f - c * e, c * d - a * f, a * e - b * d


O = (0, 0, 0)
D = sorted(v for v in product((-1, 0, 1), repeat=3) if dot(v, v) == 2)


def cycles(path=()):
    if len(path) == 7:
        if sub(path[0], path[6]) in D:
            yield path
        return
    for v in D:
        if v not in path and (not path or sub(v, path[-1]) in D):
            yield from cycles(path + (v,))


def cyclic(s):
    return min(s[i:] + s[:i] for i in range(7))


# Labels preserve orientation, forgetting only the first element.
walks = list(cycles())
rings = sorted(set(map(cyclic, walks)))
label = {s: i for i, s in enumerate(rings)}
ids = {s: label[cyclic(s)] for s in walks}
roots = [
    tuple(D[i] for i in row)
    for row in [
        (11, 10, 8, 9, 6, 3, 7),
        (11, 10, 8, 5, 2, 3, 7),
        (11, 10, 8, 5, 2, 3, 6),
        (11, 10, 8, 5, 0, 1, 6),
    ]
]
wheel = {ids[c]: c for c in roots}


def frames():
    # Each entry maps one star to a representative. Include every way
    # of doing this, with the same order reversal for all stars.
    out = defaultdict(list)
    for perm, sign in product(permutations(range(3)), product((-1, 1), repeat=3)):
        g = {d: tuple(s * d[i] for i, s in zip(perm, sign)) for d in D}
        for step in (1, -1):
            action = [ids[tuple(g[d] for d in ring[::step])] for ring in rings]
            for i, r in enumerate(action):
                if r in wheel:
                    out[i].append((g, action))
    require(len(wheel) == 4 and set(out) == set(range(len(rings))))
    return out


def normals(ring):
    return {cross(ring[i - 1], ring[i]) for i in range(7)}


def rays(ring):
    ns = normals(ring)
    require(any(dot(a, cross(b, c)) for a, b, c in combinations(ns, 3)))
    require(
        any(
            dot(m, m) <= 4 and all(dot(m, n) >= 1 for n in ns)
            for m in product(range(-2, 3), repeat=3)
        )
    )
    vs = [
        v
        for a, b in permutations(ns, 2)
        if (v := cross(a, b)) != O and all(dot(v, n) >= 0 for n in ns)
    ]
    require(vs and all(dot(v, v) <= 9 for v in vs))
    return vs


def force_masks():
    # A bit survives at a vertex iff that rule ignores the vertex or its
    # force is strictly positive on every nonzero feasible displacement.
    directions = list(map(rays, rings))
    rules = defaultdict(list)
    for line in Path(__file__).with_name("fcc_weights.txt").read_text().splitlines():
        k, *w = map(int, line.split())
        require(1 <= k <= 4 and len(w) == 14 and 0 < sum(map(abs, w)) <= 1100)
        rules[ids[roots[k - 1]]].append(w)
    edges = [(0, i + 1) for i in range(7)] + [
        (i + 1, (i + 1) % 7 + 1) for i in range(7)
    ]
    masks = {}
    for a, c in wheel.items():
        pts = (O,) + c
        tests = [[0] * len(rings) for _ in pts]
        for bit, rule in enumerate(rules[a]):
            forces = defaultdict(lambda: O)
            for (i, j), w in zip(edges, rule, strict=True):
                if w:
                    v = tuple(w * x for x in sub(pts[j], pts[i]))
                    forces[i] = add(forces[i], v)
                    forces[j] = sub(forces[j], v)
            for i, row in enumerate(tests):
                for b, vs in enumerate(directions):
                    if i not in forces or all(dot(forces[i], v) > 0 for v in vs):
                        row[b] |= 1 << bit
        masks[a] = tests
    return masks


def neighborhoods(c):
    # The rim star starts with next, center, previous. Its fourth and
    # seventh entries are the tips over the preceding and following edges.
    choices = []
    for i, v in enumerate(c):
        prefix = (sub(c[(i + 1) % 7], v), sub(O, v), sub(c[i - 1], v))
        choices.append(
            [(add(v, s[3]), ids[s], add(v, s[6])) for s in walks if s[:3] == prefix]
        )

    def visit(p, start, end):
        if len(p) == 8:
            if start == end:
                yield p
            return
        for left, b, right in choices[len(p) - 1]:
            if end is None or left == end:
                yield from visit(p + (b,), left if start is None else start, right)

    yield from visit((ids[c],), None, None)


# For a directed edge of a star, give the opposite vertices in order.
sides = [{v: (s[i - 1], s[(i + 1) % 7]) for i, v in enumerate(s)} for s in rings]


def last_lock():
    # Use wheel 3 and the wheel around its seventh neighbor. In the
    # latter, the order starting from the old center is 0,6,8,9,10,11,1.
    c = roots[2]
    t = tuple(D[i] for i in (5, 2, 3, 6, 9, 11, 10))
    x = c[-1]
    pts = (O,) + c + tuple(add(x, d) for d in t[2:6])
    require(
        tuple(add(x, d) for d in t) == tuple(pts[i] for i in (0, 6, 8, 9, 10, 11, 1))
    )
    edges = [
        (0, 1, -1),
        (0, 2, -23),
        (0, 3, 9),
        (0, 7, -6),
        (1, 2, 12),
        (2, 3, -10),
        (7, 1, -2),
        (7, 10, 10),
        (7, 11, -25),
        (10, 11, -11),
        (11, 1, 13),
    ]
    require(sum(abs(w) for i, j, w in edges) <= 1100)
    forces = defaultdict(lambda: O)
    for i, j, w in edges:
        require(sub(pts[i], pts[j]) in D)
        v = tuple(w * z for z in sub(pts[j], pts[i]))
        forces[i] = add(forces[i], v)
        forces[j] = sub(forces[j], v)
    valid = {
        i: {b for b, s in enumerate(rings) if all(dot(v, r) > 0 for r in rays(s))}
        for i, v in forces.items()
    }

    def locked(p, j, loc):
        if j != 6 or p[0] != ids[c] or p[7] != ids[t]:
            return False
        return all(
            (p[i] if i < 8 else loc[pts[i]]) in good for i, good in valid.items()
        )

    return locked


def offers(p, frames):
    # Put each rim vertex at the origin in every representative frame.
    # The old center becomes a potential neighbor at y. Report the labels
    # on the two tips shared with the preceding and following neighbors.
    c = wheel[p[0]]
    for i, x in enumerate(c, 1):
        for g, action in frames[p[i]]:
            a = action[p[i]]
            y = g[sub(O, x)]
            j = wheel[a].index(y)
            loc = {y: action[p[0]]}
            loc.update({add(y, g[v]): action[b] for v, b in zip(c, p[1:])})
            u, w = sides[a][y]
            key = (a, j, loc[y], loc[u], loc[w])

            def tip(z, loc=loc, y=y):
                t, h = sides[loc[y]][sub(z, y)]
                require(sub(O, y) in (t, h))
                return loc[add(y, h if add(y, t) == O else t)]

            pair = (tip(u), tip(w))
            yield key, pair, loc


def requests(p):
    for i in range(7):
        yield p[0], i, p[i + 1], p[(i - 1) % 7 + 1], p[(i + 1) % 7 + 1]


def cyclic_match(options):
    # Compose relations around the seven slots, requiring a fixed point.
    if not all(options):
        return False
    pairs = options[0]
    for step in options[1:]:
        pairs = {(a, d) for a, b in pairs for c, d in step if b == c}
        if not pairs:
            return False
    return any(a == b for a, b in pairs)


def sieve(live, frames, joint, rounds):
    if joint:
        locked = last_lock()
    demand = {p: tuple(requests(p)) for p in live}
    supply = {p: tuple(offers(p, frames)) for p in live}
    for _ in range(rounds):
        available = defaultdict(list if joint else set)
        for p in live:
            for key, pair, loc in supply[p]:
                if joint:
                    available[key].append((pair, loc))
                else:
                    available[key].add(pair)

        def viable(p, available=available):
            if not joint:
                return cyclic_match([available[k] for k in demand[p]])
            options = []
            for k in demand[p]:
                pairs = set()
                for pair, loc in available[k]:
                    if pair not in pairs and not locked(p, k[1], loc):
                        pairs.add(pair)
                if not pairs:
                    return False
                options.append(pairs)
            return cyclic_match(options)

        nxt = [p for p in live if viable(p)]
        print("with joint lock" if joint else "link checks", len(nxt), flush=True)
        if len(nxt) == len(live):
            return nxt
        live = nxt
    return live


def verify():
    require(len(rings) == 240)
    require(2**288 > 7**26 * 10**33 * 13 * 240**12)
    require(2**588 > 7**26 * 10**36 * 13 * 240**12 * (3 * 10**9) ** 9)
    transforms = frames()
    masks = force_masks()
    print(
        len(walks),
        "rooted walks,",
        len(rings),
        "cyclic links,",
        len(roots),
        "representatives",
    )
    live = []
    for c in roots:
        tests = masks[ids[c]]
        total = locked = 0
        for p in neighborhoods(c):
            total += 1
            bits = tests[0][p[0]]
            for row, b in zip(tests[1:], p[1:], strict=True):
                bits &= row[b]
            if bits:
                locked += 1
            else:
                live.append(p)
        print(total, "neighborhoods,", locked, "locked")
    print("remaining", len(live), flush=True)
    live = sieve(live, transforms, False, 4)
    live = sieve(live, transforms, True, 5)
    require(not live)
    print("PASS: every radius-12 disk with simple FCC links contains a lock")


if __name__ == "__main__":
    verify()
