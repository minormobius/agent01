"""Check the pinned frames, new witnesses, and paper supports with integers only."""

from collections import Counter
from fractions import Fraction
from hashlib import sha256
import json
from pathlib import Path
import sys

if not __debug__:
    raise RuntimeError("Enable assertions")
HERE = Path(__file__).resolve().parent


def pin(f, digest):
    raw = f.read_bytes()
    assert sha256(raw).hexdigest() == digest
    return raw


for directory, filename, digest in [
    (
        "c-c2f99053a469b",
        "patch.py",
        "8c3ad4908067a6b391c17638f64c74d1ae914de57c4eb1e897b4aaa2b85727a5",
    ),
    (
        "c-70d9ea5c60b8e",
        "surface.py",
        "bd5626295ebc1dbfe7e06018aa177c89adff2737114e454314de02f9cdd84fde",
    ),
]:
    root = HERE.parent / directory
    pin(root / filename, digest)
    sys.path.insert(0, str(root))

from patch import gram_dual, sub, dot  # noqa: E402
from surface import Mesh, distances  # noqa: E402

H = 10**220
G = 10**32
S = G**3
DATA = {
    "side_6": "4c92fe84f3ec8b419319f53384651e29da591a8f15803d54bf2f370b52de3929",
    "side_6b": "4be35075599beea6b0bb6db5e700ca3f3ad7f4d23655dd382ecd6afb5256a9bd",
}
SHEETS = {
    "side_6": "711f42d241eed02a3f99dc72bc2988d201f80e77a4a9fc85e17e595670f667f5",
    "side_6b": "27575dcf55204c4b220a3cdf0cd78291eda49a7b5a0b714454be3c7fd3e03602",
}
# Radius in component norm is 1/B about the 1/G grid.
B = 10**10
# The three integer positive tests stated in check.py. Used only for comparison.
REFERENCE = {
    "side_6": {1: [-11, -4, -11, 165, -97, 171]},
    "side_6b": {1: [0, 0, 0, 18, -15, 25], 2: [-2, -3, 3, 29, -30, 55]},
}


def cross(a, b):
    x, y, z = a
    u, v, w = b
    return y * w - z * v, z * u - x * w, x * v - y * u


def wedge(rows):
    # Coordinates of the exterior product in increasing column order.
    # Bitmask with column k omitted gives the k-th maximal minor.
    h = {0: 1}
    for row in rows:
        out = Counter()
        for mask, c in h.items():
            for j, v in enumerate(row):
                bit = 1 << j
                if mask & bit:
                    continue
                sign = -1 if (mask >> (j + 1)).bit_count() % 2 else 1
                out[mask | bit] += sign * c * v
        h = out
    return h


def det(rows):
    return wedge(rows)[(1 << len(rows)) - 1]


def positive_relation(rows):
    n = len(rows[0])
    assert len(rows) == n + 1 and all(len(row) == n for row in rows)
    # Wedge columns of the tall matrix in dimension n+1.
    minors = wedge(zip(*rows))
    full = (1 << (n + 1)) - 1
    v = [(-1) ** j * minors[full ^ (1 << j)] for j in range(n + 1)]
    assert all(q * v[0] > 0 for q in v)
    assert all(dot(v, c) == 0 for c in zip(*rows))
    smallest = min(map(abs, v))
    assert smallest * G > 10**12 * S**n
    assert smallest * B > n * 40 * 3 ** (n - 1) * S**n
    return smallest


def frame(z):
    X, U = z["X"], z["V"]
    assert z["Q"] == H and len(X) == len(U)
    assert all(len(v) == 3 and all(type(c) is int and abs(c) < 10**6 * H for c in v) for v in X + U)
    m = Mesh(list(map(tuple, z["T"])))
    assert m.v == set(range(len(X)))
    # Peel by rounds. Compute a Gram right inverse at each reverse step.
    live = set(m.v)
    order = []
    while live:
        group = sorted(i for i in live if len(m.adj[i] & live) <= 3)
        assert group
        order.extend(group)
        live.difference_update(group)
    bounds = {}
    used = 0
    for i in reversed(order):
        prev = sorted(m.adj[i] & bounds.keys())
        used += len(prev)
        if not prev:
            bounds[i] = 0
            continue
        rows = [sub(X[i], X[j]) for j in prev]
        dual, q = gram_dual(rows)
        rhs = [H + sum(map(abs, r)) * bounds[j] for r, j in zip(rows, prev)]
        bound = max(dot(tuple(map(abs, c)), rhs) for c in dual)
        bounds[i] = (bound + q - 1) // q
    K = max(bounds.values())
    assert used == len(m.edges) and K < 10**40
    err = tan = 0
    for i, j in m.edges:
        b = sub(X[j], X[i])
        err = max(err, abs(dot(b, b) - H**2))
        tan = max(tan, abs(dot(b, sub(U[j], U[i]))))
    assert max(err, tan) * 10**180 < H**2
    R = H // 10**120
    assert K * (err + 12 * R**2) < 2 * R * H and 24 * K * R < H
    assert 2 * K * (tan + 12 * 10**6 * R * H) * 10**71 < H**2
    # Oriented normals at every corner. Also give a constant positive
    # translation on each radius-one disk by fixing the central velocity.
    least = min(
        dot(cross(sub(X[j], X[i]), sub(X[k], X[i])), U[i])
        for i, fan in m.fan.items()
        for j, k in zip(fan, fan[1:])
    )
    assert least * 10**30 > H**3
    return dict(
        vef=[len(m.v), len(m.edges), len(m.t)],
        right_inverse=K,
        squared_residual_ceiling_e180=(err * 10**180 + H**2 - 1) // H**2,
        field_residual_ceiling_e180=(tan * 10**180 + H**2 - 1) // H**2,
        corner_floor_e18=least * 10**18 // H**3,
    )


def disk(z):
    d = Mesh(list(map(tuple, z["T"][:2240])))
    assert len(d.rims) == 1 and d.chi == 1 and d.v == set(range(1625))
    dist = distances(d.adj, 0)
    assert Counter(dist.values()) == dict(enumerate([1, 7, 21, 56, 147, 385, 1008]))
    assert d.full == set(range(617)) == {i for i in d.v if dist[i] < 6}
    assert {len(d.fan[i]) - 1 for i in d.start} == {2, 3}
    # Verify the successive rings by parent adjacency, without disk labels.
    for k in range(1, 7):
        layer = {i for i in d.v if dist[i] == k}
        assert all(len(d.adj[i] & layer) == 2 for i in layer)
        assert set(distances({i: d.adj[i] & layer for i in layer}, min(layer))) == layer
        if k == 1:
            continue
        prev = {i for i in d.v if dist[i] == k - 1}
        parents = Counter(tuple(sorted(d.adj[i] & prev)) for i in layer)
        assert all(len(p) in (1, 2) for p in parents)
        assert {p: n for p, n in parents.items() if len(p) == 2} == {
            p: 1 for p in d.edges if set(p) <= prev
        }
    return d


def patch(d, i, r):
    inner = {i}
    for _ in range(r - 1):
        inner.update(set.union(*(d.adj[v] for v in inner)))
    assert inner <= d.full
    faces = {j for j, f in enumerate(d.t) if not inner.isdisjoint(f)}
    assert len(faces) == {2: 35, 3: 112}[r]
    return {3 * j + k for j in faces for k in range(3)}


def at_center(d, P, i):
    def row(code):
        face, k = divmod(code, 3)
        x = [sub(P[v], P[i]) for v in d.t[face]]
        n = tuple(map(sum, zip(cross(x[0], x[1]), cross(x[1], x[2]), cross(x[2], x[0]))))
        result = cross(x[k], n) + tuple(g * G for g in n)
        assert max(map(abs, x[k])) < 4 * G and max(map(abs, result)) < 9 * S
        return result

    return row


def strict(rows, v):
    assert len(v) == 6 and all(type(x) is int for x in v)
    low = min(dot(r, v) for r in rows)
    assert low * G > 1000 * sum(map(abs, v)) * S
    assert low * B > 40 * sum(map(abs, v)) * S
    return low * 10**12 // S


def box(rows, supports):
    # For z=b_z, prove lo*z < 100*x < hi*z for each other coordinate x.
    # Each target normal is a positive combination of six independent rows.
    limits = [(-8, -5), (-4, 0), (-8, -4), (90, 100), (-60, -55)]
    assert len(supports) == 10
    smallest = S**6
    for j, (lo, hi) in enumerate(limits):
        for side, n in enumerate((lo, hi)):
            codes = supports[2 * j + side]
            assert len(set(codes)) == len(codes) == 6
            M = [rows[c] for c in codes]
            target = [0] * 6
            target[j] = (-1) ** side * S
            target[5] = -n * target[j] // 100
            D = det(M)
            ds = [det(M[:i] + [target] + M[i + 1 :]) for i in range(6)]
            assert all(q * D > 0 for q in ds)
            assert all(dot(ds, col) == D * t for col, t in zip(zip(*M), target))
            smallest = min(smallest, abs(D), *map(abs, ds))
    assert smallest * G > 10**12 * S**6
    assert smallest * B > 6 * 40 * 3**5 * S**6
    return dict(bounds=limits, min_cramer_abs_floor_e16=smallest * 10**16 // S**6)


def verify(name, z, own, prior, sheet):
    report = frame(z)
    d = disk(z)
    centers = sorted(i for i in d.full if d.adj[i] <= d.full)
    assert centers == list(range(232))
    assert set(map(str, centers)) == set(own) and len(prior) == len(centers)
    P = [tuple(x * G // H for x in p) for p in z["X"]]
    assert sheet["T"] == z["T"][:2240] and len(sheet["P"]) == 1625
    assert all(len(q) == 3 for q in sheet["P"])
    gap = max(abs(Fraction(v, G) - x) for p, q in zip(P, sheet["P"]) for v, x in zip(p, q))
    assert gap * B < 1
    report["sheet_grid_difference_ceiling_e20"] = -(-gap * 10**20 // 1)
    stats = Counter()
    least_new = least_ref = S**6
    exceptions = {}
    for i in centers:
        test = own[str(i)]
        r = test["radius"]
        assert r in (2, 3)
        stats[r] += 1
        row = at_center(d, P, i)
        if r == 3:
            data = {code: row(code) for code in patch(d, i, 2)}
            info = dict(
                motion=test["positive"],
                strict_floor_e12=strict(data.values(), test["positive"]),
                paper_floor_e12=strict(data.values(), REFERENCE[name][i]),
            )
            if "translation" in test:
                u = test["translation"]
                info.update(
                    translation=u, translation_floor_e12=strict(data.values(), [0, 0, 0] + u)
                )
            else:
                assert (name, i) == ("side_6", 1)
                vectors = [data[3 * f][3:] for f in test["no_translation"]]
                scalar = positive_relation(vectors)
                info.update(
                    no_translation_minor_floor_e16=scalar * 10**16 // S**3,
                    screw=box(data, test["box"]),
                )
            exceptions[i] = info
        allowed = patch(d, i, r)
        new, old = test["support"], prior[i]
        for codes in (new, old):
            assert len(codes) == len(set(codes)) == 7 and set(codes) <= allowed
        assert set(new) != set(old)
        least_new = min(least_new, positive_relation([row(k) for k in new]))
        least_ref = min(least_ref, positive_relation([row(k) for k in old]))
    assert set(exceptions) == set(REFERENCE[name])
    assert least_ref * 10**5 > S**6
    report.update(
        radius_one_strict=len(d.full),
        eligible=len(centers),
        excluded=dict(sorted(stats.items())),
        paper_minor_floor_e16=least_ref * 10**16 // S**6,
        new_minor_floor_e16=least_new * 10**16 // S**6,
        exceptions=exceptions,
    )
    return report


def main(seven):
    own = json.loads((HERE / "witnesses.json").read_bytes())
    prior = json.loads(
        pin(
            seven / "papers/p4/certificates.json",
            "2bdafee492d955ec2572ed404c07621697e49dab2b530308df179f8ff44badd1",
        )
    )
    assert own.keys() == prior.keys() == DATA.keys()
    out = {}
    for name, digest in DATA.items():
        f = seven / "lab/refit/bridges/complete" / name / "frame.json"
        sheet = json.loads(
            pin(seven / "lab/sheets" / (name + ".json"), SHEETS[name]), parse_float=Fraction
        )
        out[name] = verify(name, json.loads(pin(f, digest)), own[name], prior[name], sheet)
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
