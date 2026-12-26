"""Minimum over necessary conditions via disjoint components and branching."""

from functools import lru_cache
from bounds import (
    bars,
    load,
    obstruction_table,
    patch,
    volume,
    B,
    D,
    sub,
    cross,
    dot,
    norm2,
    faces,
)
from remaining import hits


def implication(i, s, centers, Y):
    # An edge is still required even when the third vertex of each
    # incident triangle is free. Only use the five labels in the contact.
    a, b, c = centers[:3]
    allowed = set(range(617)) | set(s) | {i}
    es = [e for e in bars if set(e) <= allowed]
    ts = [t for t in faces if set(t) <= allowed]
    pairs = [(e, t) for e in es if i in e for t in ts if i not in t]
    pairs.extend((e, t) for t in ts if i in t for e in es if i not in e)
    for y in Y:
        if len(centers) == 4:
            assert abs(volume(*(y[k] for k in centers))) * 10**5 > B**3
            continue
        n = cross(sub(y[b], y[a]), sub(y[c], y[a]))
        u, v = dot(sub(y[i], y[a]), n), norm2(n)
        assert v * 10**6 > B**4
        x = [tuple(p * D // B for p in row) for row in y]
        x[i] = tuple((t * v - 2 * u * h) * D // (B * v) for t, h in zip(y[i], n))

        def plausible(e, t):
            return all(
                max(x[j][d] for j in e) >= min(x[j][d] for j in t)
                and max(x[j][d] for j in t) >= min(x[j][d] for j in e)
                for d in range(3)
            )

        assert any(plausible(e, t) and hits(x, e, t) for e, t in pairs), i


def components(rows):
    groups = []
    for row in rows:
        i, targets = row
        sites = targets | ({i} if i else set())
        part = {row}
        for used, block in groups[:]:
            if used & sites:
                groups.remove((used, block))
                sites = sites | used
                part.update(block)
        groups.append((sites, part))
    return [frozenset(block) for _, block in groups]


@lru_cache(None)
def minimum(rows):
    # (0,S) requires hitting S. (i,S) requires hitting S if i changes.
    todo = [s for i, s in rows if not i]
    if not todo:
        return 0
    groups = components(rows)
    if len(groups) > 1:
        return sum(map(minimum, groups))

    # Any repair changes some v in this set. Charge one for v.
    # Delete satisfied rows and activate every implication out of v.
    def after(v):
        return frozenset((0 if i == v else i, s) for i, s in rows if v not in s)

    return 1 + min(
        minimum(after(v)) for v in min(todo, key=lambda t: (len(t), sorted(t)))
    )


def check_cost(Y, tri, guards):
    cert = load("cost")
    present = {i for f in tri for i in f if i >= 617}
    rows = {(0, frozenset(guards[i])) for i in cert["labels"]}
    for i, s, centers in cert["rules"]:
        assert set(centers) <= set(range(617)) | set(s)
        assert len(set(centers)) == len(centers) and len(centers) in (3, 4)
        assert all(tuple(sorted([i, j])) in bars for j in centers)
        assert i in present and i not in s
        implication(i, s, centers, Y)
        rows.add((i, frozenset(s)))
    sol = set(cert["solution"])
    assert len(sol) == 81 and sol <= present
    for i, s in rows:
        assert s and s <= present and (i and i not in sol or s & sol)
    groups = components(rows)
    costs = sorted(minimum(part) for part in groups)
    print(len(rows), "constraints,", len(groups), "components", costs)
    assert costs == [1] * 30 + [2] * 18 + [3] + [4] * 3
    assert sum(costs) == 81
    print("81 changes necessary, sharp for these inequalities alone")


if __name__ == "__main__":
    Y, _, _, _, _, tri, _ = patch()
    guards, _ = obstruction_table(Y, tri)
    check_cost(Y, tri, guards)
