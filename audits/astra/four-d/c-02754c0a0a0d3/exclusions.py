"""Integer check. The only input from repair_cost.py is the list of candidate minors."""

from collections import Counter, defaultdict
from functools import lru_cache
from itertools import combinations, product
from pathlib import Path
import ast
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-1c57e2bdefc3c"))
from extended import build, paths, adj, pack, sub, norm
from covers import D, R, arc, size, solve, mag, tri, sign

p, a, q, t = 565, 918, 1491, 1490
small = {p, a, q, 128, 212, 347, 7, 13, 27}
core = small | {346, 919, 28, 48, 47, 77, 1489, 1492, 920, 566, 1495, 1496, 567}
support = core.union(*(adj[i] for i in core)) - {t}
assert len(support) == 53
tree = ast.parse((pack / "lab/refit/fanlimit/repair_cost.py").read_text())
[rows] = [
    ast.literal_eval(s.value)
    for s in tree.body
    if isinstance(s, ast.Assign) and getattr(s.targets[0], "id", None) == "WITNESSES"
]


def validate(w):
    assert len(set(w)) == 5 and w[0] in adj[w[1]] and tuple(sorted(w[2:])) in tri


for row in rows:
    validate(row)
    assert set(row) <= support | {t}


def enclose(m, sites, ppm):
    balls = {}
    for i in sites:
        j = m[i]
        z = tuple(A[0] for A in C[0][j])
        d = max(mag([[A[0] - b, *A[1:]] for b, A in zip(z, c[j])]) for c in C)
        balls[i] = (tuple(x * (D // R) for x in z), d * (D // R) + (ppm + 10) * (D // 10**6))
    return balls


@lru_cache(32768)
def cut(b):
    s = sign(*b[1:])
    return s != 0 and all(
        sign(*(b[:i] + b[i + 1 :])) == d * s for i, d in enumerate((-1, -1, 1, -1), 1)
    )


@lru_cache(65536)
def place(o, u, v):
    return solve(o, [u], [v])


def both(m, root, tip, ppm, ws):
    u, v = sorted(adj[tip] - {root})
    assert adj[root] - m.keys() == {tip} and adj[tip] == {root, u, v} and {u, v} <= adj[root]
    b = enclose(m, set.union(*(set(w) for w in ws), {root, u, v}) - {tip}, ppm)
    roots = place(b[root], b[u], b[v])
    assert roots and len(roots) == 2
    for w in ws:
        validate(w)
    out = [[cut(tuple((b | {tip: x})[i] for i in w)) for w in ws] for x in roots]
    assert all(map(any, out))
    print("root, missing, ppm, piercing matrix", root, tip, ppm, out)


def witness(b, ws):
    for w in ws:
        if cut(tuple(b[i] for i in w)):
            return set(w)
    return None


def impossible(b, u, v, w, first, second):
    hit = witness(b, first)
    if hit:
        return hit
    try:
        roots = place(b[p], b[u], b[v])
    except AssertionError:
        return None
    used = {p, u, v}
    for x in roots or ():
        h = witness(b | {w: x}, second)
        if not h:
            return None
        used.update(h - {w})
    return used


def tests(keys, w):
    return (
        [r for r in rows if set(r) <= keys],
        [r for r in rows if w in r and set(r) <= keys | {w}],
    )


def disk(b, u, j, k):
    assert j in adj[p] and {k, u} <= adj[p] & adj[j]
    controls = arc(b[p], b[j], b[k])

    @lru_cache(None)
    def bound(box):
        xyz = [x for x, _ in controls(box)]
        o = xyz[1][0]
        return o, max(r + size(sub(x, o)) for x, r in xyz)

    return bound


def sweep(b, frames, u, v, w):
    assert {u, v} <= adj[p] and {p, u, v} <= adj[w]
    dims = len(frames)
    for proof in reuse[frames]:
        if all(b.get(i) == x for i, x in proof):
            count["reuse", dims] += 1
            return True
    variables = {i: disk(b, i, j, k) for i, j, k in frames}
    f, g = tests(b.keys() | variables.keys(), w)
    used = {i for _, j, k in frames for i in (p, j, k)}
    stack = list(product([(k, 0, 1) for k in range(4)], repeat=dims))
    n = high = 0
    while stack:
        boxes = stack.pop()
        trial = b | {i: fn(z) for (i, fn), z in zip(variables.items(), boxes)}
        hit = impossible(trial, u, v, w, f, g)
        if hit:
            used.update(hit - variables.keys())
            n += 1
            high = max(high, *(m for _, _, m in boxes))
            continue
        # Split a widest parameter, choosing the last on ties.
        j = min(reversed(range(dims)), key=lambda i: boxes[i][2])
        k, h, m = boxes[j]
        if m >= 8192:
            return False
        stack.extend(boxes[:j] + ((k, h * 2 + d, 2 * m),) + boxes[j + 1 :] for d in (1, 0))
    reuse[frames].append([(i, b[i]) for i in sorted(used)])
    count["sweeps", tuple(variables)] += 1
    count["leaves", dims] += n
    count["max", dims] = max(count["max", dims], high)
    return True


def consistent(x, y):
    d = norm(sub(x[0], y[0]))
    e = x[1] + y[1]
    return max(0, D - e) ** 2 <= d <= (D + e) ** 2


def recover(i, b):
    known = adj[i] & b.keys()
    options = []
    for j in sorted(known):
        for k, third in combinations(sorted(adj[j] & known), 2):
            try:
                roots = place(b[j], b[k], b[third])
            except AssertionError:
                continue
            ok = [x for x in roots or () if all(consistent(x, b[h]) for h in known)]
            if not ok:
                return []
            options.append(ok)
    return min(options, key=lambda r: (len(r), max(x[1] for x in r)), default=None)


fq = (q, 919, 347)
fa = (a, 346, 128)


def reject(b, free):
    missing = {p, a, q} - b.keys()
    if not missing:
        if impossible(b, a, q, t, *tests(b.keys(), t)):
            return True
    elif len(missing) == 1 and p not in missing:
        frame = fa if a in missing else fq
        if set(frame[1:]) <= b.keys() and sweep(b, (frame,), a, q, t):
            return True
    options = []
    for i in sorted(core & free):
        r = recover(i, b)
        if r is None:
            continue
        if not r:
            return True
        options.append((len(r), i not in missing, max(x[1] for x in r), i, r))
    for _, _, _, i, r in sorted(options):
        if all(reject(b | {i: x}, free - {i}) for x in r):
            return True
    if {a, q} <= free and {p, 346, 128, 919, 347} <= b.keys():
        return sweep(b, (fa, fq), a, q, t)
    if {919, q} <= free and {p, 347, 128, a, 346} <= b.keys():
        return sweep(b, ((919, 347, 128), (t, a, 346)), 919, t, q)
    return False


H, *_ = build()
C = paths()
print("witnesses", len(rows))
both(H[384], p, t, 7000, [(1490, 1491, 128, 212, 347), (918, 1490, 7, 13, 27)])
both(H[567], 567, 1496, 100, [(922, 1496, 212, 213, 348), (567, 1496, 346, 918, 1489)])
both(H[566], 566, 1494, 200, [(921, 1494, 212, 347, 566), (921, 1494, 347, 919, 1492)])
for k, ppm, total in [(2, 100, 432), (3, 25, 10182)]:
    count = Counter()
    reuse = defaultdict(list)
    full = enclose(H[384], support, ppm)
    for r in combinations(sorted(support), k):
        if not small.intersection(r):
            continue
        assert reject({i: x for i, x in full.items() if i not in r}, set(r)), r
        count["proofs"] += 1
    assert count["proofs"] == total
    print(ppm, count)
