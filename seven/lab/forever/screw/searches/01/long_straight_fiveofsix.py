"""Four old-site changes attain two different five-of-six objectives."""

from long_straight_twomove import (verify, read, together, complete, repair, start,
                                   repair_pair, requirements, exclude_small, choose, third,
                                   identify6, check_pairs, rat, add, sub, norm2, circle)
from long_straight_repair6 import reflected, edges
from long_straight_gates import intersect
from check import I, Q, cross, dot, scale


def refine(x, a, b, c):
    # Tighten an existing enclosure of a point unit from all three anchors.
    # Write the exact point m+e. Then 2(m-a).e = 1-|m-a|^2-|e|^2.
    m = [I((z.lo+z.hi)//2, (z.lo+z.hi)//2) for z in x]
    rows = [sub(m, u) for u in (a, b, c)]
    det = dot(rows[0], cross(rows[1], rows[2]))
    inv = det.inv() if det.lo > 0 else -(-det).inv()
    axis = [scale(cross(rows[i-2], rows[i-1]), inv*rat(1, 2)) for i in range(3)]
    for _ in range(3):
        error = norm2(sub(x, m))
        y = m
        for r, n in zip(rows, axis):
            y = add(y, scale(n, rat(1)-norm2(r)-error))
        x = [intersect([u, v]) for u, v in zip(x, y)]
    return x


def root(t, a, b, sign):
    u, v = sub(a, t), sub(b, t)
    q = intersect([dot(u, v), rat(1)-rat(1, 2)*norm2(sub(a, b)),
                   rat(1, 2)*norm2(add(u, v))-rat(1)])
    assert -Q < 2*q.lo and q.hi < Q and sign in (-1, 1)
    k = ((rat(2)+rat(4)*q)*(rat(1)-q).inv()).root()
    return add(t, scale(add(add(u, v), scale(cross(u, v), rat(sign)*k)),
                        (rat(2)*(rat(1)+q)).inv()))


def four(q, g, scopes):
    p, f = repair_pair(q, g, scopes)
    rules = requirements(p=q[:617], f=g[:847],
                         data={"reflections": read("paircost")+read("fivepins")})
    print("exclude one change for 291/345", exclude_small([scopes[0]], rules, 1))
    print("exclude three changes for four centers", exclude_small(scopes[:2], rules, 3))
    assert {r for r in f if {292, 385}.intersection(r)} == {
        (106, 107, 292), (106, 291, 385), (106, 292, 385), (107, 292, 434)}
    p = reflected(p, 292, [106, 107, 434], edges(f))
    p[292] = refine(p[292], p[106], p[107], p[434])
    p[385] = refine(root(p[106], p[292], p[291], -1), p[106], p[292], p[291])
    assert all(norm2(sub(p[i], q[i])).lo > 0 for i in (292, 385))

    for t, instructions in [
            (291, [(385, 106, -1, 3020465), (551, 105, 1, 495070)]),
            (345, [(566, 175, 1, -7310833), (569, 176, -1, 77967)])]:
        for i, j, d, z in instructions:
            assert tuple(sorted((t, i, j))) in f
            u, v = sub(p[i], p[t]), sub(p[j], p[t])
            f.append((t, i, len(p)))
            p.append(add(p[t], circle(u, v, d, rat(abs(z), 10**7), 1 if z >= 0 else -1)))
        k = len(p)
        p.append(root(p[t], p[k-2], p[k-1], 1))
        if t == 291:
            p[k] = refine(p[k], p[t], p[k-2], p[k-1])
        f.extend([(t, k-2, k), (t, k-1, k)])
    counts = identify6(p, f)
    assert all(counts[i] == 7 for i in (235, 236, 291, 345))
    check_pairs(p, f, {292, 385, 552, 553, *range(617, len(p))})
    assert scopes[2].isdisjoint({292, 385, 552, 553})
    # Undo the first repair and discard its two stars. Recheck incidence
    # and geometry for the two changes at 292 and 385 alone.
    assert (len(p), len(f)) == (629, 863)
    w = p[:617] + p[623:]
    w[552:554] = q[552:554]
    h = f[:847] + [tuple(i-6 if i >= 623 else i for i in r) for r in f[855:]]
    assert all(max(r) < len(w) for r in h)
    counts = identify6(w, h)
    assert counts[291] == counts[345] == 7
    check_pairs(w, h, {292, 385, *range(617, len(w))})
    return p, f


def alternatives(p, f):
    for t, guides in [
            (311, [(531, [32690975998, 9183976184, -14178874529]),
                   (532, [25772009811, 12154477010, -19995515986])]),
            (344, [(568, [32677728615, 9789057250, -7568918103]),
                   (407, [26277068458, 5722925165, -20076566928])])]:
        w, h = p.copy(), f.copy()
        for i, r in guides:
            h.append((t, i, len(w)))
            w.append(choose([p[t], p[i]], r, 10**10))
        k = len(w)
        w.append(third(w[t], w[k-2], w[k-1], 1))
        h.extend([(t, k-2, k), (t, k-1, k)])
        assert identify6(w, h)[t] == 7
        check_pairs(w, h, {k-2, k-1, k})
        print("additional center", t)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    alternatives(*four(q, g, verify(q, g)))
