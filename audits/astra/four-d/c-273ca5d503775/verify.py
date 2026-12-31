"""Tworing audit. Import the pinned public reader via PYTHONPATH."""

from fractions import Fraction as F
from pathlib import Path
import numpy as np
import tworing_check as owner

data = np.load(Path(owner.__file__).with_name("tworing.npz"))


def edges():
    # Start with the central faces, then add the four new outer wedges per branch.
    def n(i):
        return 1 + i % 7

    def w(i):
        return 8 + 3 * (i % 7)

    fs = []
    for i in range(7):
        fs.extend([(0, n(i), n(i + 1)), (n(i), w(i + 1), n(i + 1))])
        fs.extend(
            (n(i), lft, right)
            for lft, right in zip([w(i), w(i) + 1, w(i) + 2], [w(i) + 1, w(i) + 2, w(i + 1)])
        )

    def rot(f):
        return min(f, f[1:] + f[:1], f[2:] + f[:2])

    assert sorted(map(rot, fs)) == owner.FA
    ed = sorted({tuple(sorted((f[h], f[h - 1]))) for f in fs for h in range(3)})
    assert ed == owner.ED
    links = []
    for i in range(29):
        pairs = {f[(j + 1) % 3]: f[(j + 2) % 3] for f in fs for j in range(3) if f[j] == i}
        start = next(iter(set(pairs) - set(pairs.values()))) if i >= 8 else min(pairs)
        seq = [start]
        for j in range(len(pairs)):
            seq.append(pairs[seq[-1]])
        if i < 8:
            assert seq.pop() == start and len(seq) == 7
        links.append(seq)
    mult = [sum(k in s for s in links[1:8]) for k in range(8, 29)]
    assert sorted(mult) == [1] * 14 + [2] * 7
    print("Faces, bars, outer sites, two-step paths", len(fs), len(ed), len(mult), sum(mult))
    return fs, ed, links


faces, bars, link = edges()


def exact(mat):
    return [[F(float(t)) for t in u] for u in mat]


def sub(x, y):
    return [a - b for a, b in zip(x, y, strict=True)]


def dot(x, y):
    return sum(a * b for a, b in zip(x, y, strict=True))


def cross(x, y):
    return [x[i - 2] * y[i - 1] - x[i - 1] * y[i - 2] for i in range(3)]


def over(i, p, v):
    # Three positive projected angles, each < pi. Test the two partial
    # sums against pi and 2*pi using just determinant signs.
    r = [sub(p[k], p[i]) for k in link[i]]
    if len(r) != 4:
        return None
    z = [dot(v[i], cross(r[j], r[k])) for j, k in [(0, 1), (1, 2), (2, 3), (2, 0), (0, 3)]]
    if min(z) <= 0:
        return None
    assert all(dot(x, x) < F("1.00001") for x in r)
    assert min(z) ** 2 > F("0.00005") ** 2 * dot(v[i], v[i])
    # Only for display
    a = np.array(r, float)
    d = np.array(v[i], float)
    d = d / np.linalg.norm(d)
    a -= np.outer(a @ d, d)
    return sum(np.degrees(np.arctan2(np.cross(a[:-1], a[1:]) @ d, (a[:-1] * a[1:]).sum(1))))


def scan():
    for name in ["hard", "bal_one_0.05", "bal_one_0.075"]:
        rows = data[name]
        hit = []
        for j, z in enumerate(rows):
            P, V = z[-174:].reshape(2, 29, 3)
            p, v = map(exact, [P, V])
            assert all(dot(v[k], v[k]) != dot(v[0], v[0]) > 0 for k in range(8, 29))
            for i in range(8, 29):
                angle = over(i, p, v)
                if angle is not None:
                    assert owner.faults(z[-174:]) < 1e-6
                    count = owner.crossings(P)
                    print(
                        name,
                        j,
                        i,
                        link[i],
                        f"{angle:.6f} deg, weight {z[0]:.10f}, faults {owner.faults(z[-174:]):.2e}, crossings {count}",
                    )
                    hit.append(j)
        if hit:
            s = float(name[8:])

            def row(x):
                P, V = x[1:].reshape(2, 29, 3)
                return (
                    np.minimum(1, np.linalg.norm(V[1:8], axis=1) / np.linalg.norm(V[0])) ** s
                ) @ owner.star(P, V, 0)[0]

            Y = np.array([row(x) for x in rows])
            weights = rows[:, 0]
            keep = np.delete(np.arange(len(Y)), hit)
            residual = abs(weights @ Y).max()
            retained = abs(weights[keep] @ Y[keep]).max() / weights[keep].sum()
            assert residual < 1e-12 and retained > 1e-5
            print(
                "max residual before and after deletion and renormalization",
                format(residual, ".0e"),
                format(retained, ".7f"),
            )
        print(name, len(rows), "scanned, strict three-face obstructions", len(hit))


def witness():
    P = data["bal_one_0.05"][60, 1:88].reshape(29, 3)
    V = np.loadtxt(Path(__file__).with_name("tie.txt"))
    X = np.r_[P.ravel(), V.ravel()]
    assert owner.faults(X) < 1e-9 and not owner.crossings(P)
    p, v = map(exact, [P, V])
    assert v[0] == v[8] and max(dot(a, a) for a in v) <= 3
    assert abs(dot(sub(p[8], p[0]), v[0])) > F(".016")
    for i, j, k in faces:
        n = cross(sub(p[j], p[i]), sub(p[k], p[i]))
        for a in (i, j, k):
            assert dot(n, v[a]) > F(".0019")
    for i in range(8):
        d = [cross(sub(p[j], p[i]), v[i])[0] for j in link[i]]
        assert min(map(abs, d)) > F(".000029")
        assert sum(a * b < 0 for a, b in zip(d, d[1:] + d[:1])) == 2
    # F has the half squared bar errors, velocity strains and three
    # velocity ties. Compute its rectangular Jacobian exactly.
    basis = np.eye(87, dtype=int).reshape(29, 3, -1)

    def diff(t):
        return np.array(
            [np.array(sub(t[i], t[j])) @ (basis[i] - basis[j]) for i, j in bars], object
        )

    J = np.block(
        [
            [diff(p), np.zeros((63, 87), int)],
            [diff(v), diff(p)],
            [np.zeros((3, 87), int), basis[0] - basis[8]],
        ]
    )
    residual = []
    for i, j in bars:
        x, y = sub(p[i], p[j]), sub(v[i], v[j])
        residual.extend([(dot(x, x) - 1) / 2, dot(x, y)])
    assert max(map(abs, residual)) < F("2e-12")
    # A floating SVD only proposes a right inverse. Check its norm
    # and defect after clearing every dyadic denominator.
    B = np.linalg.pinv(J.astype(float))
    b = 1 << 44
    A = np.rint(B * b).astype("int64").astype(object)
    assert max(abs(A).sum(1)) < 64 * b
    den = max(int(x.denominator) for x in J.ravel())
    JJ = np.array([[int(x * den) for x in row] for row in J], object)
    assert np.all(JJ == J * den)
    defect = JJ @ A - np.eye(129, dtype=int).astype(object) * (den * b)
    assert max(abs(defect).sum(1)) * 10**8 < den * b
    radius = F("1e-8")
    assert 64 * F("2e-12") + radius * (F("1e-8") + 24 * 64 * radius) < radius
    assert F("1e-8") + 24 * 64 * radius < 1
    print("Exact contraction, radius 1e-8, right inverse norm <64, residual <2e-12, defect <1e-8")
    print("Seed fault %.2e, crossings 0, eight positive turns of one revolution" % owner.faults(X))
    A = owner.far(P, V, 0, 8) + owner.far(P, V, 8, 0)
    assert np.flatnonzero(abs(A) > 1e-12).tolist() == [18]
    print("Only far[18] fails, sum %.12f" % A[18])
    for key in ["rule_0.05", "rule_0.075"]:
        coeff = data[key][326]
        print(key, "coefficient %.9f, paired score error %+.9f" % (coeff, coeff * A[18]))
    n = max(
        abs(owner.near(P, V, 0, j, 0.05) + owner.near(P, V, j, 0, 0.05)).max() for j in range(1, 8)
    )
    assert n < 2e-7
    print("All 196 star comparisons at the seven edges of the seed reverse within 2e-7")


if __name__ == "__main__":
    scan()
    witness()
