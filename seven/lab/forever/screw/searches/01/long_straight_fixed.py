"""Which old gaps could be completed while retaining the entire 188 placement?"""

from long_straight_lens import link, shortcuts, Counter, sub, dot, Q, rat, fans, req
from long_straight_refits import endpoint, realize, changes, here, json
from long_straight_restore import rows, faces
from long_rim import add, scale, cross, one
from long_edge import volumes, scale_det
from long_rim import strict

from long_straight_restore import base, move
from long_edge import locate, polynomials, bisect, find, dual
from long_rim import I


def cycle(ext, v):
    verts = set(i for g in ext if (v, 0) in g for i, m in g) | set(fans[v])
    return link([g for g in faces if (v, 0) in g and all(i in verts for i, m in g)], v)


def lens(p, path):
    for i in range(7):
        distances = [sub(p[a], p[b]) for a, b in shortcuts((path * 2)[i : i + 5])]
        if all(dot(x, x).hi < Q for x in distances):
            return True
    return False


def crossing(first, second, j):
    assert j in range(6)
    return strict([scale_det(*v) for v in volumes(first, second, j)])


def single(p, ext, v, t, path, book):
    assert len(rows[t]) == 3 and all(m == 0 for i, m in rows[t])
    o, a, b = parents = [p[i] for i, m in rows[t]]
    assert rows[t][0] == (v, 0)
    c = dot(sub(a, o), sub(b, o))
    if 2 * c.hi < -Q:
        return ("shape", "shape")
    assert 2 * c.lo > -Q and c.hi < Q
    out = []
    for sign in (-1, 1):
        q = p[:]
        u, w = sub(a, o), sub(b, o)
        h = (rat(2) * (one + c)).inv()
        r = ((one - h) * (one - c * c).inv()).root()
        q[t] = add(o, add(scale(add(u, w), h), scale(cross(u, w), rat(sign) * r)))
        if f"{v}_{sign}" not in book:
            assert lens(q, path)
            out.append("lens")
            continue
        new, old, j = book.pop(f"{v}_{sign}")
        new, old = [tuple(map(tuple, f)) for f in (new, old)]
        assert old in ext and new in faces and (t, 0) in new and (v, 0) in new
        assert all(m == 0 for i, m in old + new)
        assert {i for i, m in new} <= set(path) | {v}
        assert crossing([q[i] for i, m in new], [p[i] for i, m in old], j)
        out.append("meet")
    return tuple(out)


def circle(p, ext, v, book, pad):
    point = locate(p, move, pad)
    l, r, x, y = fans[v]
    side, t = (r, y) if v == 15247 else (l, x)
    edge = [(v, 0), (side, 0)]
    assert any(set(g) == {*edge, (t, 0)} for g in faces)
    (top,) = [a for f in ext if set(edge) < set(f) for a in f if a not in edge]
    allowed = set(ext) | {tuple((u, m - 2) for u, m in f) for f in base()}
    tests = [(tuple(map(tuple, g)), j) for g, j in book.pop(str(v))]
    for f, j in tests:
        assert f in allowed and j in range(6)
        first, second = (f, (*edge, None)) if j < 3 else ((*edge, None), f)
        assert not {first[j % 3], first[j % 3 - 1]} <= set(second)
    polys = list(polynomials(point, edge, top, tests))
    stats = Counter()

    def visit(P, initial, n):
        if find(P, initial) is not None:
            stats["single"] += 1
            return
        if dual(P, initial, tests, edge) is not None:
            stats["paired"] += 1
            return
        assert n < 20
        left, right = bisect(P)
        visit(left, initial, n + 1)
        visit(right, False, n + 1)

    for sign in (1, -1):
        visit(
            [[(a, b if sign > 0 else -b, c) for a, b, c in row] for row in polys],
            True,
            0,
        )
    return stats


def run(pad=Q // 10000):
    p, ext, full, _ = realize(changes(endpoint(6)))
    book = json.loads((here / "long_straight_fixed.json").read_text())
    two = []
    counts = Counter()
    q = [tuple(I(x.lo - pad, x.hi + pad) for x in z) if z else None for z in p]
    for v in sorted(set(req[11]) - full):
        path = cycle(ext, v)
        missing = [t for t in path if p[t] is None]
        if len(missing) == 2:
            assert set(missing) == set(fans[v][2:])
            print(v, circle(p, ext, v, book, pad))
            two.append(v)
            continue
        (t,) = missing
        counts[single(q, ext, v, t, path, book)] += 1
    assert not book and two == [15247, 15262]
    assert counts == {
        ("lens", "meet"): 11,
        ("meet", "meet"): 12,
        ("meet", "lens"): 11,
        ("lens", "lens"): 5,
        ("shape", "shape"): 4,
    }
    print("excluded with one vertex free", sum(counts.values()), counts)
    print("also excluded with two vertices free", two)


if __name__ == "__main__":
    run()
