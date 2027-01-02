"""Exact certificate for offset334.md on the scaled frame of slide334."""

from itertools import combinations, product

from check import K, cross, dot, sub, vec, vsum
from motion import scale
from slide334 import (
    P,
    construction,
    faces,
    g,
    labels,
    neg,
    reduced,
    sign,
    split_direction,
    top,
    two,
)

# M velocity when only j gains v at rate 1/2. The code uses twice
# that velocity as a numerator vector over a positive denominator.
u, v, w = (sub(P[q], P["M"]) for q in "Azj")
l0, l1, l2 = cross(u, v)
axis = (3 * l0, 4 * l1, 4 * l2)  # covector to vector for diag(4,3,3)
num, den = g(top, w), g(axis, w)
if sign(den) < 0:
    num, den = -num, -den
dm, denom = scale(num, axis), den * 72
up = vec(0, 0, 1)
forward = vec(2, 0, 0)


def rates():
    assert sign(denom) > 0
    assert g(u, dm) == g(v, dm) == K(0)
    assert g(w, dm) == denom * g(w, up)
    # At M the displacement to the translate has speed less than one.
    d = sub(scale(denom, forward), dm)
    assert sign(g(d, d) - 16 * denom * denom) < 0
    assert g(sub(forward, up), sub(forward, up)) == K(19)
    # Back separation derivative in physical units.
    assert g(sub(P["N"], P["x"]), up) == 144 * two
    assert 2 * 100 > 19 * 9


def internal(x, y):
    if "j" in (x, y):
        assert {x, y} == {"j", "N"}
        return up if y == "j" else neg(up)
    return split_direction(x, y)


def across(x, y):
    # Twice the t rate of the second corner minus the first,
    # multiplied by a positive denominator at M.
    if x == "M":
        assert y == "M"
        return sub(scale(denom, forward), dm)
    if x == "j":
        assert y == "N"
        return sub(forward, up)
    assert x in "AVz" and y in "ByUz"
    return vec(2, 0, -4 if y == "U" else 0)


def certificate(left, right, rate):
    a, b = left.translate(labels), right.translate(labels)
    common = sorted(set(a) & set(b))
    edges = []
    if not common:
        rows = [sub(P[y], P[x]) for x, y in product(a, b)]
    else:
        p = P[common[0]]
        edges = [sub(P[x], p) for x in common[1:]]
        rows = [sub(p, P[x]) for x in a if x not in common]
        rows.extend(sub(P[y], p) for y in b if y not in common)
        for d in common:
            x, y = left[a.index(d)], right[b.index(d)]
            if x != y or rate is across:
                rows.append(rate(x, y))

    axes = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)]
    if len(edges) == 2:
        pairs = [edges]
    elif edges:
        pairs = product(edges, rows + axes)
    else:
        pairs = combinations(rows + axes, 2)
    good = []
    for r, s in pairs:
        n = cross(r, s)
        signs = [sign(dot(n, w)) for w in rows]
        if min(signs) >= 0:
            good.append(n)
        elif max(signs) <= 0:
            good.append(neg(n))
    assert good, (left, right)
    n = vsum(good)
    assert all(dot(n, w) == K(0) for w in edges)
    assert all(sign(dot(n, w)) > 0 for w in rows), (left, right)


def translates():
    affected = {f for f in faces if set(f) & set("jM")}
    assert affected == {"AMj", "AjV", "AzM"}
    vertical = 0
    for left, right in product(sorted(affected), reduced()[0]):
        if right in ("CBy", "BNy") or (
            left == "AjV" and right in ("BCY", "BYX", "BXU", "BUx", "BxN")
        ):
            assert set(left) <= set("AjVMz") and set(right) <= set("CBYyNXUx")
            assert all(sign(P[t][2]) >= 0 for t in left)
            assert all(sign(P[t][2]) <= 0 for t in right)
            vertical += 1
        else:
            certificate(left, right, across)
    assert vertical == 11


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    construction()
    rates()
    for left, right in combinations(faces, 2):
        certificate(left, right, internal)
    translates()
    print(
        "334 offset: 136 internal pairs, 25 strict supports, 11 height tests and rates pass"
    )
