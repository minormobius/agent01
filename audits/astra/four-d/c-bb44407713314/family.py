"""Pair tests uniform up to zero deficit, using geometric signs for vanishing rows."""

from collections import Counter
from secant import geometry, operator, sheet, rows, function, one, zero
from locus import locus
from paths07 import plan, normal, ride, meet, aux
from paths import separate, base, pathsD, ext
from boxes import rat, box, unit, add, sub, mul, dot, cross


def family(root, one_only):
    u, t, w, r, _ = root
    if one_only:
        arg = (u, t, box(".858875", ".858900", 2), r, zero)
        inputs = [one] + [zero] * 13
        inputs[9] = rat(1, 10000)
    else:
        delta = box("0", ".000003", 2)
        arg = (u, t, w - delta, r, 4 * delta)
        inputs = [one] + [delta * rat(1, 4)] * 13
        inputs[10] = zero
        s = function(arg, (2, 4), ())
        _, a, j = sheet(arg)
        assert s.d[0].hi < -900 * unit and s.d[1].lo > -20 * unit
        assert sum(x.lo for x in a[1:]) > -900 * unit
        assert (j[3] + j[11]).lo > -3 * unit
    X = geometry(arg)
    Y = operator(X)(inputs)
    N = normal(X, "UBC")
    assert dot(N, sub(Y["C"], Y["Z"])).lo > 0
    det = dot(normal(X, "BGE"), sub(X["F"], X["B"]))
    assert det.hi < 0 or det.lo > 0
    Y["D"] = add(Y["U"], N)
    Y["S"] = sub(Y["B"], mul(N, rat(7, 100)))
    Y["V"] = ride(X, Y, "C", "S", "V", rat(58, 100))
    Y["I"] = ride(X, Y, "C", "D", "I", rat(-4))
    Y["L"] = meet(X, Y, "C", "I", "V", "L")
    aux(X, Y)
    return X, Y


def check(root, one_only):
    X, Y = family(root, one_only)
    Z = Y | {"E": add(Y["C"], normal(X, "UBC"))}
    faces = base + pathsD + ext[:4]
    signs = set(rows[1:]) | {"ARTT", "AJGA"}

    def upward(f):
        return mul(normal(X, f), -1 if f == "CLV" else 1)

    def high(f, i):
        return f + i in signs or dot(upward(f), Y[i]).lo > 0

    if not one_only:
        star = [f for f in faces if "A" in f]
        assert all(high(f, "A") for f in star) and len(star) == 7
        for i in "TJGBU":
            n = cross(sub(X["R"], X["A"]), sub(X[i], X["A"]))
            assert (dot(n, Y["A"]) * (1 if i in "TJG" else -1)).lo > 0
    count = Counter()
    fail = []
    for f, g, later, key in plan("one" if one_only else "all"):
        both, left, right, matches = key
        if not later:
            alt = Z if any({i, j} == {"C", "E"} for i, j in matches) else Y
            if not separate(key, X, alt):
                fail.append(("same", f, g))
            count["same"] += 1
            continue
        if separate(key, X, Y):
            count["strict"] += 1
            continue
        if not both:
            fail.append(("none", f, g))
            continue
        p = X[both[0]]
        if all(high(f, i) for i, j in matches) and all(
            dot(upward(f), sub(X[t], p)).lo > 0 for t in right
        ):
            count["first"] += 1
            continue
        if set(both) == set(f) & set(g) and separate((both, left, right, ()), X, Y):
            for face in [f, g, "UOA"]:
                if not set(both) <= set(face):
                    continue
                if not all(high(face, t) for t in both):
                    continue
                if all(dot(upward(face), sub(X[t], p)).hi < 0 for t in f if t not in face) and all(
                    dot(upward(face), sub(X[t], p)).lo > 0 for t in g if t not in face
                ):
                    count["support"] += 1
                    break
            else:
                if both == ("A",) and f in star and g in star:
                    count["link"] += 1
                else:
                    fail.append(("shared", f, g))
            continue
        fail.append(("other", f, g))
    print("Embedding" if one_only else "Local construction", dict(sorted(count.items())))
    assert not fail and sum(count.values()) == (325 if one_only else 1001), fail[:10]


if __name__ == "__main__":
    root = locus()[0]
    check(root, True)
    check(root, False)
