"""Sharp compatibility bounds for the tip choices in the 147 individual proofs."""

from long_straight_all147 import together, complete, repair, start, read, witnesses
from long_straight_compat6 import partition, check_pairs, choose, third
from long_straight_gaps6 import volume, edges, collision


def choices(q, g):
    # A positive label uses the original witness. Its negative uses the
    # opposite intersection of the same three spheres.
    p = list(q)
    groups = {}
    links = {i: (u, v, i) for u, v, i in g[847:1232]}
    singles = partition(g)
    for k, t in enumerate(read("all147")["centers"]):
        a, b = singles[t]
        groups[t] = [links[a], links[b]] + g[1232+2*k:1234+2*k]
    for t, sign, arms in witnesses():
        assert t not in groups
        a, b, c = range(len(p), len(p)+3)
        groups[t] = []
        for i, j, guide in arms:
            groups[t].append((i, j, len(p)))
            p.append(choose([p[i], p[j]], guide, 10**10))
        p.append(third(p[t], p[a], p[b], sign))
        groups[t].extend([(t, a, c), (t, b, c)])
    assert set(groups) == set(singles)
    seen = set()
    for t in list(groups):
        faces = groups[t]
        assert {e[:2] for e in faces[:2]} == {links[i][:2] for i in singles[t]}
        a, b = (e[2] for e in faces[:2])
        c = faces[2][2]
        assert {tuple(sorted(e)) for e in faces[2:]} == {(t, a, c), (t, b, c)}
        assert len({a, b, c}) == 3 and min(a, b, c) >= 617
        assert seen.isdisjoint({a, b, c})
        seen.update((a, b, c))
        v = volume(p[t], p[a], p[b], p[c])
        assert v.lo > 0 or v.hi < 0
        i = len(p)
        p.append(third(p[t], p[a], p[b], -1 if v.lo > 0 else 1))
        groups[-t] = faces[:2]+[(t, a, i), (t, b, i)]
    return p, groups


def independent(vertices, edges):
    adj = {i: set() for i in vertices}
    for i, j in edges:
        if i in adj and j in adj:
            adj[i].add(j)
            adj[j].add(i)

    def solve(pool):
        if not pool:
            return set()
        x = max(sorted(pool), key=lambda i: len(adj[i] & pool))
        comp, frontier = {x}, [x]
        while frontier:
            fresh = (adj[frontier.pop()] & pool)-comp
            comp.update(fresh)
            frontier.extend(fresh)
        if comp != pool:
            return solve(comp) | solve(pool-comp)
        keep = {x} | solve(pool-{x}-adj[x])
        if len(adj[x] & pool) <= 1:
            return keep
        drop = solve(pool-{x})
        return max([keep, drop], key=lambda a: (len(a), sum(i > 0 for i in a)))
    return solve(set(vertices))


def verify(q, g):
    p, groups = choices(q, g)
    data = read("roots6")
    old = g[:847]
    es = edges(old)
    singles = set(range(232, 379))
    allowed = set(groups)
    for i, case in data["invalid"]:
        assert i < 0
        allowed.remove(i)
        collision(p, old, es, groups[i], case)
    assert len(allowed) == 180

    def conflicts(rows, size):
        result = []
        for i, j, case in rows:
            assert i in allowed and j in allowed and abs(i) != abs(j)
            collision(p, [], set(), groups[i][:size]+groups[j][:size], case)
            result.append((i, j))
        return result

    arms = conflicts(data["arms"], 2)
    clashes = conflicts(data["clashes"], 4)
    clashes.extend((t, -t) for t in singles if -t in allowed)

    def sharp(pool, graph, size, n, skip=(), extra=()):
        # The upper bound needs only proven conflicts. Break ties and avoid
        # delicate contacts freely in the separate lower-bound construction.
        upper = independent(pool, graph)
        kept = independent(pool-set(skip), graph+list(extra))
        assert len(upper) == len(kept) == len(set(map(abs, kept))) == n
        print("faces per choice, maximum, flipped", size, n, sum(i < 0 for i in kept))
        patch = old + [e for i in sorted(kept) for e in groups[i][:size]]
        check_pairs(p, patch, set(range(617, len(p))))

    sharp(singles, arms, 2, 110)
    sharp(singles, clashes, 4, 93, extra=[(279, 282)])
    sharp(allowed, clashes, 4, 97, skip=[-277, -280, -357], extra=[(279, 282)])


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify(*together(*complete(*repair(*start()))))
