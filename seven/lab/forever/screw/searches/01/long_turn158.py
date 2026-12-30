"""A mandatory swing of 158 for a completion of 69 with either 71 or 58."""

from itertools import product
from long_free import (
    rat,
    half,
    sub,
    add,
    scale,
    cross,
    dot,
    volumes,
    scale_det,
    strict,
    fans,
    faces,
    rows,
    base_faces,
    verify,
    hull,
)
from long_foldpair import allowed, tip, outside, load, exclude, source
from long_link_replay import inner
from long_28 import control
from long_phase import configuration

obstacle = (-1, 157, 180)


def pierce(point, v, data):
    cert, tests = data
    assert v in (71, 58)
    i = fans[v].index(tip[v])
    assert cert[0][i][0][0] == [24, 0]
    assert cert[0][i][0][2] == allowed[v] and len(cert[0][i][0]) == 3
    return against(
        point, v, cert, tests, 194, 35, obstacle, {tip[v]: outside(*allowed[v])}
    )


def against(point, v, cert, tests, edge, apex, arc, exempt):
    """Check the four faces of a one-private-tip fan against one moving triangle."""
    o = point((v, 0))
    a, b = rows[edge]
    assert (a, (edge, 0), b) in faces
    assert any(set(f) == {a, b, (apex, 0)} for f in base_faces)
    wall = [
        (point(a), add(o, u), point(b))
        for u, w in control(point, edge, (apex, 0), *arc, 8, o)
    ]
    stream = iter(tests)

    def check(A, B):
        h, k = next(stream)
        assert 0 <= h < 4 and 0 <= k < 6
        l, r, x = fans[v]
        (other,) = set(rows[r]) - {(v, 0)}
        labels = (A.top, (l, 0), (x, 0), (r, 0), other)
        f = {(v, 0), labels[h], labels[h + 1]}
        assert any(f == set(t) for t in faces)
        assert f.isdisjoint({a, (edge, 0), b})
        link = [[A.a], [u for u, w in A.U], A.X, B.X, [B.a]]
        M, N = link[h : h + 2]

        def ok(m, n):
            return strict(
                [
                    scale_det(*t)
                    for F, a, b in product(wall, m, n)
                    for t in volumes(F, (o, add(o, a), add(o, b)), k)
                ]
            )

        assert ok([hull(M)], [hull(N)]) or ok(M, N)

    ans = verify(v, point, cert, exempt, remote=check)
    assert next(stream, None) is None
    print("against", edge, v, ans)
    return ans


def run(data):
    _, p = inner(source, 10**12)
    assert rows[194] == [(105, 0), (69, 0)] and rows[158] == [(69, 0), (90, 0)]
    assert ((35, 0), (105, 0), (69, 0)) in base_faces
    assert ((22, 0), (69, 0), (90, 0)) in base_faces
    assert ((105, 0), (194, 0), (69, 0)) in faces
    cert = data["69"]
    assert [t[0][0] for t in cert[0]] == [[35, 0], [22, 0]]
    u = verify(69, p, cert, {194: [obstacle], 158: [(1, 12, 256)]})
    print("69", u)

    def count(res):
        a, b, c = res
        return a * b + c["split"]

    total = [count(u)]
    for v in (71, 58):
        total.append(count(pierce(p, v, data[str(v)])))
    assert total == [62, 115, 28]
    print("terminal", total)
    pos, _, move, _ = configuration(load("phase")[0])
    z = pos[22]
    g = cross(sub(pos[90], pos[69]), sub(z, scale(add(pos[69], pos[90]), half)))
    assert dot(g, sub(pos[158], z)).hi < rat(-72, 1000).lo
    # For actual radius sqrt(3)/2, the squared chord is affine in
    # the target tip. Apply that affine expression to the three controls.
    m = scale(add(pos[69], pos[90]), half)

    def locate(label):
        t, k = label
        return move(pos[t], k)

    for u, _ in control(locate, 158, (22, 0), 1, 12, 256, 8, m):
        chord2 = rat(3, 2) - rat(2) * dot(sub(pos[158], m), u)
        assert chord2.lo > rat(169**2, 10**6).hi
    print("required displacement of tip 158 from A exceeds 169/1000")


if __name__ == "__main__":
    exclude(load("foldpair"))
    run(load("turn158"))
