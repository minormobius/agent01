"""Two independent frame checks using Astra's earlier affine-circuit predicates."""

from collections import Counter
from itertools import combinations
from hashlib import sha256
import sys
from pathlib import Path
from flint import ctx, arb
import surface

prior = Path(__file__).resolve().parent.parent / "c-c2f99053a469b"
assert (
    sha256((prior / "patch.py").read_bytes()).hexdigest()
    == "8c3ad4908067a6b391c17638f64c74d1ae914de57c4eb1e897b4aaa2b85727a5"
)
sys.path.insert(0, str(prior))
from patch import Circuits, box, dot, gram_dual, sub, sweep  # noqa: E402

if not __debug__:
    raise RuntimeError("enable assertions")
H = 10**220


def cross(x, y):
    a, b, c = x
    d, e, f = y
    return b * f - c * e, c * d - a * f, a * e - b * d


def det(x, y, z):
    return dot(cross(x, y), z)


def inverse(mesh, X, reverse):
    # Synchronous rounds of vertices removable at degree <=3, owner tie order.
    # Use Gram adjugates instead of edge cross products for the local inverses.
    todo = set(mesh.v)
    gone = []
    while todo:
        group = [i for i in todo if len(mesh.adj[i] & todo) <= 3]
        assert group
        gone += sorted(group, key=lambda i: len(X) + 7 - i if reverse and i >= 8 else i)
        todo.difference_update(group)
    bounds = {}
    counts = Counter()
    for i in reversed(gone):
        earlier = sorted(mesh.adj[i] & bounds.keys())
        counts[len(earlier)] += 1
        if not earlier:
            bounds[i] = 0
            continue
        rows = [sub(X[i], X[j]) for j in earlier]
        inv, den = gram_dual(rows)
        rhs = [H + sum(map(abs, r)) * bounds[j] for r, j in zip(rows, earlier)]
        magnitude = max(dot(list(map(abs, t)), rhs) for t in inv)
        bounds[i] = (magnitude + den - 1) // den
    assert sum(i * n for i, n in counts.items()) == len(mesh.edges)
    K = max(bounds.values())
    assert K == (845381802464315 if reverse else 3220141438849890)
    return dict(predecessors=[counts[k] for k in range(4)], bound=K)


def residuals(mesh, X, V, K):
    err = tan = 0
    for i, j in mesh.edges:
        r = sub(X[i], X[j])
        err = max(err, abs(dot(r, r) - H**2))
        tan = max(tan, abs(dot(r, sub(V[i], V[j]))))
    assert max(err, tan) * 10**180 < H**2
    # Units 1/H. Fixed-point, contraction and velocity correction bounds.
    R = H // 10**120
    assert K * (err + 12 * R**2) < 2 * R * H and 24 * R * K < H
    assert 2 * K * (tan + 1200 * R * H) * 10**99 < H**2
    return dict(length2_numerator=err, tangency_numerator=tan, denominator="10^440")


def signs(mesh, X, V):
    pos = least = H**3 * 1000
    for i, f in mesh.fan.items():
        w = [sub(X[j], X[i]) for j in f]
        pos = min(pos, *(det(a, b, V[i]) for a, b in zip(w, w[1:])))
        if i in mesh.full:
            w.pop()
        least = min(least, *(abs(det(a, b, V[i])) for a, b in combinations(w, 2)))
        # A negative-to-positive change would cross the starting ray again.
        signs = [det(w[0], b, V[i]) > 0 for b in w[1:]]
        assert signs[0] and not any(not p and q for p, q in zip(signs, signs[1:]))
        if i in mesh.full:
            assert not signs[-1]
    slope = 2 * dot(sub(X[2], X[7]), sub(V[2], V[7]))
    assert mesh.opp[0, 1] == 2 and mesh.opp[1, 0] == 7
    assert min(least, pos) * 10**10 > H**3 and slope * 10**8 > 572 * H**2
    return dict(
        corner_floor_e15=pos * 10**15 // H**3,
        ray_pair_floor_e15=least * 10**15 // H**3,
        chord_slope_floor_e15=slope * 10**15 // H**2,
    )


def intersections(mesh, X):
    G = 10**32
    P = [tuple(x * G // H for x in u) for u in X]
    assert G < 10**120
    boxes = [box(f, P, 2) for f in mesh.t]
    pred = Circuits(P, 2)
    overlap = Counter()
    for i, j in sweep(boxes, boxes, True):
        a, b = mesh.t[i], mesh.t[j]
        overlap[len(set(a) & set(b))] += 1
        assert pred.compare(a, b) is None, (i, j)
    n = len(mesh.t)
    assert (
        sum(overlap[k] for k in [1, 2])
        == sum((len(f) - 1) * (len(f) - 2) // 2 for f in mesh.fan.values()) - overlap[2]
    )
    return dict(
        pairs=n * (n - 1) // 2,
        box_survivors_by_shared=[overlap[k] for k in range(3)],
        minor_count=pred.tests,
        minimum_abs=pred.minabs,
        error=pred.error,
        units="10^-96",
    )


def flux(mesh, X, V, ext):
    ctx.prec = 256

    def balls(table, pad):
        radius = arb(0, pad)
        assert arb(pad) in radius and -arb(pad) in radius
        return [tuple(arb(x) / H + radius for x in v) for v in table]

    P = balls(X, "1e-120")
    U = balls(V, "1e-99")

    def odd(x):
        def f(a):
            m = (abs(a) ** 19).root(12)
            return -m if a < 0 else m

        return f(x.lower()).union(f(x.upper()))

    def current(i, j):
        # Previous and next tips L,R around axis B, all three unit.
        # atan2 arguments are the signed sine and cosine times 3/4.
        B = sub(P[j], P[i])
        L = sub(P[mesh.opp[j, i]], P[i])
        R = sub(P[mesh.opp[i, j]], P[i])
        theta = arb.atan2(-det(B, L, R), arb(1) / 4 - dot(L, R))
        assert abs(theta) < arb.pi()
        return -theta * odd(dot(B, U[i]))

    net = arb(0)
    exposed = arb(0)
    by_vertex = {}
    inside = rim = 0
    for i in sorted(mesh.full):
        total = arb(0)
        for j in sorted(mesh.adj[i]):
            flow = current(i, j)
            total += flow
            if i < j or j not in mesh.full:
                cancel = flow + current(j, i)
                assert 0 in cancel and abs(cancel) < arb("1e-50")
            if j not in mesh.full:
                exposed += flow
                rim += 1
            else:
                inside += 1
        net += total
        by_vertex[i] = total / ((dot(U[i], U[i]) ** 19).root(24))
        assert by_vertex[i] * 1000 > 7
    k = min(by_vertex, key=lambda i: by_vertex[i].lower())
    assert all(v > by_vertex[k] for i, v in by_vertex.items() if i != k)
    assert inside % 2 == 0 and 0 in net - exposed and abs(net - exposed) < arb("1e-50")
    if ext:
        assert (
            abs(net * 10000 - 328822) < arb(1) / 2 and abs(by_vertex[k] * 10000 - 5519) < arb(1) / 2
        )
    return dict(
        interior_edges=inside // 2,
        spokes=rim,
        min_index=k,
        min_ratio=by_vertex[k].str(20),
        net=net.str(20),
        outgoing=exposed.str(20),
    )


def evaluate(z, m, ext):
    X, V = z["X"], z["V"]
    assert z["Q"] == H and len(X) == len(m.v)
    assert all(len(p) == 3 and all(type(x) is int and abs(x) < 100 * H for x in p) for p in X + V)
    report = surface.check(m)
    report["inverse"] = inverse(m, X, ext)
    report["errors"] = residuals(m, X, V, report["inverse"]["bound"])
    report["projection"] = signs(m, X, V)
    report["separation"] = intersections(m, X)
    report["flow"] = flux(m, X, V, ext)
    return report


if __name__ == "__main__":
    import json
    import returns

    result = {}
    for name, z, m in surface.inputs(sys.argv[1]):
        result[name] = evaluate(z, m, name == "lab/refit")
        result[name]["returns"] = returns.check(m)
    print(json.dumps(result, indent=2))
