"""Independent interpolated bars and tip rates, using earlier path and plane utilities."""

from sys import argv
from itertools import combinations, product
from boxes import (
    a,
    b,
    zero,
    add,
    sub,
    cross,
    dot,
    mul,
    norm2,
    half,
    tip,
    exit_tip,
    frame,
    velocity,
    rat,
    box,
    cover,
    literals,
)
from paths import turn, base, pathsD, ext, separate, label_map


def normal(X, f):
    i, j, k = f
    return cross(sub(X[j], X[i]), sub(X[k], X[i]))


def plan(which):
    old = base + pathsD
    new = ext[:4]
    reduced = label_map(True)

    def indices(f):
        return {reduced.get(t, t): t for t in f}

    faces = old if which == "old" else old + new
    for later, ordered in [(False, combinations(faces, 2)), (True, product(faces, repeat=2))]:
        if later and which in ("one", "new"):
            return
        for f, g in ordered:
            if which == "new" and g not in new:
                continue
            F, G = indices(f), indices(g)
            assert len(F) == len(G) == 3
            same = tuple(sorted(F.keys() & G.keys()))
            gaps = tuple((F[k], None if later else G[k]) for k in same if later or F[k] != G[k])
            yield (
                f,
                g,
                later,
                (
                    same,
                    tuple(sorted(F.keys() - G.keys())),
                    tuple(sorted(G.keys() - F.keys())),
                    gaps,
                ),
            )


def aux(X, V):
    def hinge(axis, source, target, sign):
        i, j = axis
        X[target] = X[source]
        V[target] = add(V[source], mul(cross(sub(X[j], X[i]), sub(X[source], X[i])), rat(sign, 4)))

    for axis, source, target, s in [
        ("DE", "B", "X", -1),
        ("DX", "E", "Y", 1),
        ("DY", "X", "W", -1),
        ("DI", "C", "w", -1),
        ("Dw", "I", "y", 1),
        ("Dy", "w", "x", -1),
    ]:
        hinge(axis, source, target, s)
    assert all(X[t] is X[s] for t, s in label_map(True).items())


def ride(X, V, i, j, m, spin):
    d = sub(X[j], X[i])
    dd = sub(V[j], V[i])
    z = sub(X[m], X[i])
    return add(V[i], mul(dd, half), mul(d, -dot(dd, z)), mul(cross(d, z), spin))


def meet(X, V, i, j, k, m):
    return add(
        V[i], velocity(*(sub(X[t], X[i]) for t in (j, k, m)), sub(V[j], V[i]), sub(V[k], V[i]))
    )


def motion(r, s, ends, low):
    w = (854000 + 4875 * s if low else 858875 + 1569 * s) * rat(1, 10**6)
    u = rat(34167 if low else 33946, 10**5)
    rate = [
        (i + (j - i) * s) * rat(1, 10 ** (9 if low else 10)) for i, j in zip(*ends, strict=True)
    ]
    c, o = frame(r, w)
    p = tip(c, o, -1)
    f = exit_tip(c, u)
    g = add(b, tip(sub(a, b), sub(f, b), -1))
    end = add(c, tip(sub(p, c), sub(f, c), 1))
    X = dict(U=zero, O=o, A=a, B=b, C=c, G=g, P=p, F=f, L=end)
    V = {i: add(tuple(rate[:3]), cross(tuple(rate[3:6]), z)) for i, z in X.items()}

    def spoke(i, j):
        return sub(X[j], X[i])

    def hinge(axis, source, target, speed):
        i, j = axis
        X[target] = X[source]
        V[target] = add(V[source], mul(cross(spoke(i, j), spoke(i, source)), speed))

    for axis, source, target, j in [
        ("UA", "O", "O", 6),
        ("UB", "C", "C", 7),
        ("BA", "G", "G", 12),
        ("UC", "B", "S", 8),
        ("US", "C", "Z", -9),
        ("BC", "U", "D", 10),
        ("DB", "C", "E", 11),
    ]:
        hinge(axis, source, target, rate[abs(j)] * (1 if j > 0 else -1))
    V["P"] = meet(X, V, "U", "O", "Z", "P")
    V["F"] = meet(X, V, "B", "G", "E", "F")
    X.update(I=p, V=f)
    V["I"] = ride(X, V, "C", "D", "I", rate[13])
    V["V"] = ride(X, V, "C", "S", "V", rate[14])
    V["L"] = meet(X, V, "C", "I", "V", "L")
    R = turn(spoke("A", "O"), spoke("A", "U"), rat(466, 1000) if low else rat(9, 20))
    J = turn(spoke("A", "G"), spoke("A", "B"), rat(-409, 100) if low else rat(-47, 10))
    X.update(R=add(a, R), J=add(a, J), T=add(a, tip(R, J, -1)))

    def extend(v, x, y):
        v["R"] = ride(X, v, "A", "O", "R", x)
        v["J"] = ride(X, v, "A", "G", "J", y)
        v["T"] = meet(X, v, "A", "R", "J", "T")
        return tuple(dot(normal(X, f), v[f[-1]]) for f in ext[:3])

    aux(X, V)
    if low:
        extend(V, *rate[15:])
    else:
        # The outside rows have only one nonzero angular coefficient each.
        p = extend(V, rat(0), rat(0))
        z = dict.fromkeys(X, zero)
        m = extend(z, rat(1), rat(0))
        n = extend(z, rat(0), rat(1))
        assert m[0].lo > 0 and m[1].hi < 0 < n[1].lo and n[2].hi < 0
        assert (p[1] * m[0] * n[2] - p[0] * m[1] * n[2] - p[2] * n[1] * m[0]).lo > 0
        v = V["A"]
        ell, g = spoke("A", "O"), spoke("A", "G")
        for f in ext[:4] + ["AGB", "UAB", "UOA"]:
            assert dot(v, normal(X, f)).lo > 0
        for t in "RTJGBU":
            assert (dot(v, cross(ell, spoke("A", t))) * (1 if t in "RTJG" else -1)).lo > 0
        t = dot(cross(ell, v), cross(g, v))
        assert (17 * t + 10 * dot(v, cross(ell, g)) * norm2(v).sqrt()).hi < 0
    return X, V


def check(path, low):
    ends = literals(path, "ENDS") if low else [literals(path, t) for t in ["START", "END"]]
    tests = list(plan("all")) if low else list(plan("old")) + list(plan("new"))

    def test(r, s, todo):
        X, V = motion(r, s, ends, low)
        return [k for k in todo if not separate(k, X, V)]

    domain = (box("-.37235901", "-.37235899", 1), box(0, 1, 2))
    cells = cover(domain, test, (1, 0.005), list(dict.fromkeys(k for _, _, _, k in tests)))
    print(
        "Lower" if low else "Middle and corners",
        len(tests),
        "pairs, parameter cells",
        cells,
        flush=True,
    )


if __name__ == "__main__":
    for low in [True, False]:
        check(argv[1], low)
