"""Position-only obstructions to closing one-tip gaps."""

import ledger
from passage import links, stable_faces
from frontier import box, tipdata, nearby
from seal import S, one, two, half, add, sub, mul, dot, cross, pierce

from band import orientation
from stages import load
from verify import triangulation


def blocked_by(z, x, free, i, a, b):
    O = x[i]
    u, v = sub(x[a], O), sub(x[b], O)
    d = sub(x[a], x[b])
    d2 = dot(d, d)
    if d2.a > 3 * S:
        return "distance"
    c = one - half * d2
    den = two * (one + c) * (one - c * c)
    if den.a <= 0 or (one + two * c).b < 0:
        return None
    m = add(O, mul(add(u, v), (two * (one + c)).inv()))
    n = mul(cross(u, v), ((one + two * c) * den.inv()).root())
    candidates = [h for h in nearby(z, i) if free.isdisjoint(z["T"][h])]
    hits = []
    for p in (sub(m, n), add(m, n)):
        pair = [(O, x[a], p), (O, p, x[b])]
        options = []
        for h in candidates:
            old = z["T"][h]
            other = tuple(x[k] for k in old)
            for j, triangle in enumerate(pair):
                if i in old or (a, b)[j] in old:
                    continue
                if pierce(triangle, other) or pierce(other, triangle):
                    options.append((j, h))
        if not options:
            return None
        hits.append(options)
    return hits


def scan(z, r):
    x = box(z["X"], z["Q"], r)
    ids = z["ids"]
    faces = stable_faces(z)
    placed = {orientation(f) for f in faces}
    wanted = {orientation(f) for f in triangulation(load("before"))}
    fans = links(z)
    free = {j for j, f in enumerate(fans) if len(f) == 2}
    result = {}
    for i in range(232, 617):
        f = fans[i]
        if len(f) != 7:
            continue
        _, loose = tipdata(fans, i)
        if len(loose) > 1:
            continue
        tip = loose[0]
        a, b = (f[-1], f[1]) if f[0] == tip else (f[-2], f[0])
        pair = [(ids[i], ids[a], ids[tip]), (ids[i], ids[tip], ids[b])]
        gap = orientation((ids[i], ids[f[-1]], ids[f[0]]))
        assert gap in wanted and {orientation(t) for t in pair} - placed == {gap}
        assert free.isdisjoint((i, a, b))
        hit = blocked_by(z, x, free, i, a, b)
        if hit == "distance":
            result[i] = hit
        elif hit:
            result[i] = [(pair[branch[0][0]], faces[branch[0][1]]) for branch in hit]
    return result


def obstruction(z):
    fans = links(z)
    assert z["ids"][:617] == list(range(617))
    assert [z["ids"][v] for v in fans[251]] == [1977, 1829, 662, 411, 153, 152, 410]
    assert len(fans[z["ids"].index(1977)]) == 2
    assert (410, 1977, 251) in triangulation(load("before"))
    faces = stable_faces(z)
    assert orientation((251, 1977, 1829)) in {orientation(t) for t in faces}
    free = {j for j, f in enumerate(fans) if len(f) == 2}
    hits = blocked_by(z, box(z["X"], z["Q"], 16 * S // 1000), free, 251, 410, 1829)
    pairs = [(choices[0][0], faces[choices[0][1]]) for choices in hits]
    assert pairs == [(1, (410, 1976, 2014)), (1, (189, 507, 311))]
    return [t for _, t in pairs]


if __name__ == "__main__":
    print(obstruction(ledger.history()[-1]))
