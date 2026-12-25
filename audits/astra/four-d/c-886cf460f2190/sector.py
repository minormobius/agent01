"""P17 section 7. Pull the disk into the line tiling and test ancestry in reverse."""

from collections import defaultdict
from csv import DictReader, writer
import sys
from fractions import Fraction as F
from functools import lru_cache

from score import base, cut, err, groups, scales, shells
from geometry import graph, read, dot
from lines import base as parent, neighbors, root, shared

assert __debug__
unit = 10**12


@lru_cache(None)
def link(site):
    # Infer the cyclic order from adjacency in the bilateral tiling.
    # Orient by the left lateral neighbor. Slot zero is the assigned parent.
    h, i = site
    adj = neighbors(site)
    order = [(h - 1, parent(i)), (h, i - 1)]
    assert set(order) <= adj and order[0] in neighbors(order[1])
    while len(order) < 7:
        (nxt,) = adj.intersection(neighbors(order[-1])) - {order[-2]}
        order.append(nxt)
    assert set(order) == adj and order[0] in neighbors(order[-1])
    assigned = [k for k, (j, p) in enumerate(order) if j == h + 1 and parent(p) == i]
    assert assigned == ([3, 4] if shared(i) else [3, 4, 5])
    assert [shared(order[k][1]) for k in assigned] == [False] * (len(assigned) - 1) + [True]
    return tuple(order)


def ancestry(vertex, origin, n):
    h, i = vertex
    if h != n:
        return ()
    out = []
    for j in range(n - 1, -1, -1):
        i = parent(i)
        out.append((j, i))
    return out if out[-1] == origin else ()


def term(x, y):
    def floor(a, b):
        if a >= b:
            return unit
        lo, hi = 0, unit
        w = a * unit**8
        while hi - lo > 1:
            m = (lo + hi) // 2
            if b * m**8 <= w:
                lo = m
            else:
                hi = m
        return lo

    return floor(x - err, y + err), min(unit, 1 + floor(x + err, y - err))


def inverse(fans, dist, r, origin, sign, slot):
    # Develop all known neighbors through six, even ones outside
    # the assigned tree. Each incoming dart fixes the local rotation.
    image = {r: origin}
    for h in range(6):
        for i in dist[h]:
            row = link(image[i])
            f = fans[i]
            if i == r:
                offset = slot
            else:
                p = next(v for v in f if v in dist[h - 1])
                offset = row.index(image[p]) - sign * f.index(p)
            for j, v in enumerate(f):
                w = row[(offset + sign * j) % 7]
                assert image.setdefault(v, w) == w
    inv = {value: key for key, value in image.items()}
    assert len(inv) == len(image) == sum(map(len, dist[:7]))
    # Membership is decided backwards by floor(i alpha).
    levels = {}
    partial = set()
    for depth in (4, 5, 6):
        whole = set()
        for v in dist[depth]:
            chain = ancestry(image[v], origin, depth)
            if chain:
                assert all(w in inv for w in chain)
                whole.add(v)
                if depth == 4 and all(len(fans[inv[w]]) == 7 for w in chain):
                    partial.add(v)
        levels[depth] = whole
    return partial, levels


def forward(fans, r, origin, sign, slot):
    # Independent direct iteration of the proposed slot rule.
    # Only use occupied slots. Leave unknown slots in their cyclic positions.
    layer = [(r, (-sign * slot) % 7, 2 if shared(origin[1]) else 3, True)]
    seen = {r}
    levels = {}
    for depth in range(1, 7):
        nxt = []
        for i, zero, size, unbroken in layer:
            for k in range(size):
                j = (zero + sign * (3 + k)) % 7
                if j < len(fans[i]):
                    v = fans[i][j]
                    assert v not in seen
                    seen.add(v)
                    nxt.append(
                        (
                            v,
                            fans[v].index(i),
                            2 if k + 1 == size else 3,
                            unbroken and len(fans[i]) == 7,
                        )
                    )
        layer = nxt
        if depth == 4:
            partial = {v for v, _, _, ok in layer if ok}
        if depth >= 4:
            levels[depth] = {v for v, _, _, _ in layer}
    return partial, levels


def trials(G, fans, r, centers, S):
    dist = shells(G, [r], 7)
    assert all(c in dist[n] for n, c in centers)
    balls = {c: shells(G, [c], 2)[2] for n, c in centers if n == 6}
    prices = {}

    def cost(row):
        for i in row:
            if i not in prices:
                prices[i] = term(S[i], S[r])
        return tuple(sum(prices[i][j] for i in row) for j in (0, 1))

    old = defaultdict(list)
    extra = defaultdict(list)
    for origin in [(0, 0), (0, 2)]:
        for sign in (-1, 1):
            for slot in range(7):
                partial, levels = inverse(fans, dist, r, origin, sign, slot)
                assert (partial, levels) == forward(fans, r, origin, sign, slot)
                for n, c in centers:
                    if n == 6 and len(fans[r]) == 7 and partial & balls[c]:
                        old[c].append(cost(partial))
                    # Necessary even for the open boundary root. At seven
                    # allow any adjacent sixth site, ignoring the final turn.
                    compatible = c in levels[6] if n == 6 else bool(G[c] & levels[6])
                    if compatible:
                        if n == 6 and len(fans[r]) == 7:
                            assert partial & balls[c]
                        for depth in levels:
                            extra[n, c, depth].append(cost(levels[depth]))
    return cost(G[r]), old, extra


def minimum(bounds):
    assert bounds
    return tuple(min(row[j] for row in bounds) for j in (0, 1))


def compare(interval, data, prefix):
    assert interval == tuple(F(data[prefix + "_" + side]) * unit for side in ("lower", "upper"))


sixth = []
csv = list(DictReader((base / "papers/p17/sectors.csv").read_text().splitlines()))
assert len(csv) == 139
for tag, folder in [("C", "side_6"), ("D", "side_6b")]:
    z = read(base / "lab/refit/bridges/complete" / folder / "frame.json")
    V = read(base / "papers/p17" / (tag + ".json"))
    S = [dot(u, u) for u in V]
    assert min(S) > 10**412
    G, _, rings, links = graph(1625, z["T"][:2240])
    rim = rings[-1]
    fans = [row if i in rim else row[:-1] for i, row in enumerate(links)]
    assert all(len(row) == len(G[i]) <= 7 for i, row in enumerate(fans))
    published = {(int(t["root"]), int(t["center"])): t for t in csv if t["frame"] == tag}
    tests = defaultdict(list)
    for n, c, paths in groups(G, rim):
        vals = [max(S[i] for i in paths[h]) for h in range(n - 1)]
        a, b = [max(scales[n - h] * (v + e) for h, v in enumerate(vals)) for e in (-err, err)]
        for i in paths[n]:
            if b < cut * (S[i] - err):
                tests[i].append((n, c))
            else:
                assert a > cut * (S[i] + err)
    assert set(published) == {(r, c) for r in tests if r not in rim for n, c in tests[r]}
    before = []
    winners = []
    extended = defaultdict(list)
    for r, queries in sorted(tests.items()):
        first, old, extra = trials(G, fans, r, queries, S)
        for n, c in queries:
            if r not in rim:
                t = published[r, c]
                idx = int(t["viewer_index"])
                compare(first, t, "T1")
                ok = F(first[1], unit) < 7 - root
                assert ok or F(first[0], unit) > 7 - root
                assert ok == (t["first_ring_pass"] == "yes")
                if ok:
                    winners.append(idx)
                values = old[c]
                assert len(values) == int(t["orientations"])
                interval = minimum(values)
                compare(interval, t, "level4")
                before.append((*interval, idx, r, c, len(values)))
            for depth in (4, 5, 6):
                more = extra[n, c, depth]
                extended[n, r in rim, depth].append((*minimum(more), r, c, len(more)))
    print(
        tag,
        "all CSV costs and orientation counts matched",
        len(before),
        "retained trials",
        sum(x[-1] for x in before),
    )
    print("first-ring passes", sorted(winners))
    print("paper minimum bounds in 1e-12, index, root, center, trials", min(before))
    assert minimum(before)[0] * 100 > (129 if tag == "C" else 204) * unit
    print("roots", len(tests), "cross-checked orientations", 28 * len(tests))
    for (n, bdy, depth), values in sorted(extended.items()):
        below = sum(b * 10000 < 10001 * unit for a, b, *_ in values)
        above = sum(a * 10000 > 10001 * unit for a, b, *_ in values)
        assert below + above == len(values)
        assert min(values)[1] == minimum(values)[1]
        if depth == 6:
            assert below == 0
            for a, b, r, c, k in values:
                sixth.append((tag, n, "rim" if bdy else "full", r, c, k, a, b))
        print(
            n,
            "rim" if bdy else "full",
            "level",
            depth,
            "pairs",
            len(values),
            "trials",
            sum(v[-1] for v in values),
            "minimum in 1e-12, root, center, trials",
            min(values),
            "below 1.0001",
            below,
        )

assert len(sixth) == 1031 and sum(row[5] for row in sixth) == 8762
assert len(set(row[:5] for row in sixth)) == 1031
if len(sys.argv) > 2:
    # Optional fresh destination. Never replace an existing table.
    with open(sys.argv[2], "x", newline="") as out:
        w = writer(out, lineterminator="\n")
        w.writerow(
            (
                "frame",
                "depth",
                "star",
                "root",
                "center",
                "trials",
                "minimum_lower_x1e12",
                "minimum_upper_x1e12",
            )
        )
        w.writerows(sorted(sixth))
