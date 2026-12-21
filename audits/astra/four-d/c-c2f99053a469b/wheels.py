"""Independent FCC check. Input data are the integer rows, no owner code.
Use slots and changes of frame in the requested direction (center to neighbor).
"""

from collections import defaultdict, Counter
from itertools import combinations, permutations, product
from functools import lru_cache
from pathlib import Path
from math import gcd
import hashlib
import sys
import json
from fans import add, sub, dot, cross, det, scale, cyclic

D = sorted({v for x, y in product((-1, 1), repeat=2) for v in permutations((0, x, y))})
origin = (0, 0, 0)
reps = [
    (11, 10, 8, 9, 6, 3, 7),
    (11, 10, 8, 5, 2, 3, 7),
    (11, 10, 8, 5, 2, 3, 6),
    (11, 10, 8, 5, 0, 1, 6),
]
special = (5, 2, 3, 6, 9, 11, 10)
two_edges = [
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
wheel_edges = [(0, i) for i in range(1, 8)] + list(cyclic(tuple(range(1, 8))))


def make_labels():
    # Fix the smallest number at slot zero, exhaust every permutation of the other six.
    adj = {(i, j) for i, u in enumerate(D) for j, v in enumerate(D) if dot(u, v) == 1}
    for first, *rest in combinations(range(12), 7):
        for tail in permutations(rest):
            a = (first, *tail)
            if all(edge in adj for edge in cyclic(a)):
                yield a


rings = list(make_labels())
assert len(set(rings)) == len(rings) == 240
tag = {s[k:] + s[:k]: i for i, s in enumerate(rings) for k in range(7)}
root = [tag[t] for t in reps]
assert len(tag) == 1680


def frames():
    # Build maps in both directions. Order reversal acts simultaneously on every star.
    table = [[] for s in rings]
    orbits = [set() for s in reps]
    for perm in permutations(range(3)):
        for signs in product((-1, 1), repeat=3):
            rot = tuple(D.index(tuple(x * v[k] for x, k in zip(signs, perm))) for v in D)
            for flip in (-1, 1):
                labels = tuple(tag[tuple(rot[j] for j in s[::flip])] for s in rings)
                assert len(set(labels)) == 240
                inv = [None] * 240
                for i, r in enumerate(labels):
                    inv[r] = i
                for rep, r in enumerate(root):
                    old = inv[r]
                    orbits[rep].add(old)
                    table[old].append((rep, rot, flip, labels, inv))
    assert sum(map(len, orbits)) == len(set().union(*orbits)) == 240
    return table, list(map(len, orbits))


def dual(s):
    N = set(cross(D[i], D[j]) for i, j in cyclic(s))
    assert all(set(map(abs, n)) == {1} for n in N)
    assert any(det(*t) for t in combinations(N, 3))
    assert any(
        dot(m, m) <= 4 and min(dot(m, n) for n in N) >= 1 for m in product(range(-2, 3), repeat=3)
    )
    # For +/-1 normals every nonparallel pair has a primitive cross in D.
    for n, m in combinations(N, 2):
        x = cross(n, m)
        if any(x):
            assert tuple(a // gcd(*x) for a in x) in D
    rays = tuple(d for d in D if min(dot(d, n) for n in N) >= 0)
    assert rays
    return rays


cones = list(map(dual, rings))


@lru_cache(None)
def passing(f):
    return frozenset(i for i, rays in enumerate(cones) if all(dot(f, v) > 0 for v in rays))


def force_rule(pts, edges):
    assert 0 < sum(abs(w) for i, j, w in edges) <= 1100
    force = defaultdict(lambda: origin)
    for i, j, w in edges:
        edge = sub(pts[j], pts[i])
        assert edge in D
        if w:
            force[i] = add(force[i], scale(w, edge))
            force[j] = sub(force[j], scale(w, edge))
    return {i: passing(f) for i, f in force.items()}


def joint():
    p = [origin] + [D[x] for x in reps[2]]
    q = [add(p[7], D[x]) for x in special]
    p.extend(q[2:6])
    # Vertex numbers refer to slots even if two *sites* in different wheels coincide.
    ids = [0, 6, 8, 9, 10, 11, 1]
    assert q == [p[i] for i in ids]
    edges = {frozenset(e) for e in wheel_edges + [(7, i) for i in ids] + list(cyclic(ids))}
    assert all(frozenset((i, j)) in edges for i, j, w in two_edges)
    rule = force_rule(p, two_edges)
    assert set(rule) == {0, 1, 2, 3, 7, 10, 11}
    return rule, p


def neighborhoods(c):
    # A rim star rooted at the back direction reads
    # center, preceding, tip_before, private, private, tip_after, following.
    rows = []
    for j, v in enumerate(c):
        a, b = D[c[j - 1]], D[c[(j + 1) % 7]]
        row = []
        for k, s in enumerate(rings):
            ray = scale(-1, D[v])
            if D.index(ray) not in s:
                continue
            z = s.index(D.index(ray))
            t = [add(D[v], D[i]) for i in s[z:] + s[:z]]
            if t[1] == a and t[6] == b:
                row.append((t[2], k, t[5]))
        rows.append(row)

    def join(block):
        paths = [(a, (k,), b) for a, k, b in block[0]]
        for row in block[1:]:
            paths = [(a, ks + (k,), d) for a, ks, b in paths for c, k, d in row if c == b]
        return paths

    right = defaultdict(list)
    for a, q, b in join(rows[3:]):
        right[a, b].append(q)
    for a, p, b in join(rows[:3]):
        for q in right[b, a]:
            yield (tag[c],) + p + q


@lru_cache(None)
def outgoing(s, v):
    # Three distance-two vertices per oriented rim slot. Include the first of
    # the two tips here, and the other as the first tip of the next slot.
    z = rings[s].index(D.index(scale(-1, D[v])))
    return tuple(add(D[v], D[rings[s][(z + t) % 7]]) for t in (2, 3, 4))


def distinct(p, c):
    positions = [origin] + [D[i] for i in c]
    for s, v in zip(p[1:], c):
        positions.extend(outgoing(s, v))
    assert len(positions) == 29
    return len(set(positions))


def start(path):
    raw = path.read_bytes()
    assert (
        hashlib.sha256(raw).hexdigest()
        == "56e38d336b1ce041124d69ee38270e9bf9ad6dfb72b6f4533edaa5183d48dcdf"
    )
    rules = [[] for _ in reps]
    norms = []
    for line in raw.splitlines():
        k, *w = map(int, line.split())
        assert 1 <= k <= 4 and len(w) == 14
        edges = [(*e, z) for e, z in zip(wheel_edges, w)]
        pts = [origin] + [D[x] for x in reps[k - 1]]
        rules[k - 1].append(force_rule(pts, edges))
        norms.append(sum(map(abs, w)))
    assert len(norms) == 174
    live = []
    counts = []
    different = []
    for c, tests in zip(reps, rules):
        all_p = list(neighborhoods(c))
        assert len(set(all_p)) == len(all_p)
        different.append(dict(sorted(Counter(distinct(p, c) for p in all_p).items())))
        # Direct set membership per rule, with no bit masks.
        unlocked = [
            p for p in all_p if not any(all(p[i] in ok for i, ok in rule.items()) for rule in tests)
        ]
        live.extend(unlocked)
        counts.append([len(tests), len(all_p), len(all_p) - len(unlocked)])
    return live, counts, max(norms), different


def has_cycle(rel):
    if any(not r for r in rel):
        return False
    # Walk the seven layers from each possible starting label.
    pos = min(range(7), key=lambda k: len(rel[k]))
    for start in {a for a, b in rel[pos]}:
        reach = {start}
        for t in range(7):
            reach = {b for a, b in rel[(pos + t) % 7] if a in reach}
            if not reach:
                break
        if start in reach:
            return True
    return False


def step(live, table, rule=None):
    # Index the neighbor wheel in its *own* representative frame by the back slot
    # and the three labels at the back and its two immediate neighbors.
    index = defaultdict(list)
    for w in live:
        rim = w[1:]
        for z, x in enumerate(rim):
            index[w[0], z, x, rim[(z + 1) % 7], rim[z - 1]].append(rim)

    @lru_cache(None)
    def allowed(X, v, Y, L, R, check):
        back = D.index(scale(-1, D[v]))
        pairs = set()
        for rep, rot, flip, forward, inverse in table[Y]:
            z = reps[rep].index(rot[back])
            A, B = (L, R) if flip == 1 else (R, L)
            for rim in index[root[rep], z, forward[X], forward[A], forward[B]]:
                # Recover abstract slots by offset. No position-based lookup.
                left = inverse[rim[(z + flip * 2) % 7]]
                right = inverse[rim[(z + flip * 5) % 7]]
                if check:
                    assert rep in range(4) and Y == tag[special]
                    ten = inverse[rim[(z + flip * 4) % 7]]
                    if ten in rule[10] and right in rule[11]:
                        continue
                pairs.add((left, right))
        return pairs

    viable = []
    for p in live:
        c = reps[root.index(p[0])]
        rim = p[1:]
        rel = []
        for j, v in enumerate(c):
            check = (
                rule is not None
                and j == 6
                and c == reps[2]
                and rim[6] == tag[special]
                and all(p[k] in rule[k] for k in (0, 1, 2, 3, 7))
            )
            rel.append(allowed(p[0], v, rim[j], rim[j - 1], rim[(j + 1) % 7], check))
        if has_cycle(rel):
            viable.append(p)
    return viable


def count():
    # Integer comparisons only. A greedy choice deletes at most an entire 24-ball.
    B = [1, 8]
    a, b = 7, 21
    for k in range(2, 601):
        B.append(B[-1] + b)
        a, b = b, 3 * b - a
    f0, f1 = 0, 1
    for k in range(601):
        assert B[k] == 7 * f1 - 6
        f0, f1 = f0 + f1, f0 + 2 * f1
    codes = 13 * 240**12
    assert B[24] < 7**26
    frame = (3 * 10**9) ** 9
    assert 3 * 10**9 >= 2 * 10**9 + 2
    results = []
    for n, width, space, f in [(300, 850, 10**33, 1), (600, 1700, 10**36, frame)]:
        assert (width // 2) ** 2 > 2 * n * n and (width * 10**8 + 2) ** 3 < space
        claimed = 7**26 * space * codes * f
        assert B[n - 12] > 2 ** (n - 12) > claimed

        def fits(k):
            return B[k - 12] > B[24] * space * codes * f

        first = next(k for k in range(25, n + 1) if fits(k))
        assert fits(first) and not fits(first - 1)
        assert first == {300: 186, 600: 398}[n]
        results.append(
            dict(
                n=n,
                ratio_floor=2 ** (n - 12) // claimed,
                first_with_exact_balls=first,
                root_choices=B[first - 12],
                needed_to_exceed=B[24] * space * codes * f,
            )
        )
    return dict(ball24=B[24], codes=codes, bounds=results)


def main(lab):
    table, orbits = frames()
    live, pre, maxw, different = start(lab / "fcc_weights.txt")
    rule, sites = joint()
    sizes = [len(live)]
    survivors = []
    for k in range(9):
        if k == 4:
            control = len(step(live, table))
            assert control == len(live)
        live = step(live, table, rule if k >= 4 else None)
        sizes.append(len(live))
        survivors.append([sum(p[0] == r for p in live) for r in root])
    assert sizes == [32571, 3818, 2890, 2544, 2516, 2410, 2238, 668, 18, 0]
    return dict(
        distinct_sites_of_29_by_rep=different,
        label_count=len(rings),
        orbit_sizes=orbits,
        frame_multiplicities=dict(Counter(map(len, table))),
        rule_rows_total_removed_by_rep=pre,
        max_weight_sum=maxw,
        joint_sites=sites,
        joint_weight_sum=sum(abs(w) for i, j, w in two_edges),
        live=sizes,
        survivors_by_rep=survivors,
        round5_without_joint=control,
        packing=count(),
    )


if __name__ == "__main__":
    print(json.dumps(main(Path(sys.argv[1])), indent=2))
