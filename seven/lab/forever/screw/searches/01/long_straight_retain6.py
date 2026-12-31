"""Two sharp bounds on keeping bridge tips while closing one-vertex gaps."""

from collections import Counter
from itertools import combinations
import json
from pathlib import Path

from long_straight_gaps6 import (
    start, repair, complete, structure, third, collision, disjoint, edges, norm2, sub, Q,
)


def candidates(p, f, data):
    core = f[:847]
    es = edges([tuple(sorted(t)) for t in core])
    tips = {v: (a, b, v) for a, b, v in f[847:]}
    links = structure(f)
    owned = {i: {a, b} for i, (n, a, b) in links.items() if n == 1}
    pool = set().union(*owned.values())
    assert len(owned) == 147 and len(pool) == 294
    outside = set(tips) - pool
    assert len(outside) == 91
    w = p.copy()
    sites = {}
    fans = {}
    todo = set(owned)
    for t, row in data["sites"]:
        todo.remove(t)
        _, a, b = links[t]
        if not row:
            assert norm2(sub(p[a], p[b])).lo > 3*Q
            continue
        assert len(row) == 2
        for sign, case in zip((1, -1), row):
            i = len(w)
            w.append(third(p[t], p[a], p[b], sign))
            new = [(t, a, i), (t, b, i)]
            if case:
                # This sign fails even after removing ALL other bridges.
                assert 1002 in case
                collision(w, core, es, new+[tips[a], tips[b]],
                          [i if j == 1002 else j for j in case])
                w.pop()
            else:
                sites[i] = t
                fans[i] = new
    assert not todo and len(sites) == 118 and len(set(sites.values())) == 77
    avoid = {i: set() for i in sites}
    for i, j, case in data["tips"]:
        assert j not in owned[sites[i]]
        collision(w, [], set(), fans[i]+[tips[j]], case)
        avoid[i].add(j)
    conflicts = {i: set() for i in sites}
    for i, j, case in data["pairs"]:
        assert sites[i] != sites[j]
        collision(w, [], set(), fans[i]+fans[j], case)
        conflicts[i].add(j)
        conflicts[j].add(i)
    for i, j in combinations(sites, 2):
        a, b = sites[i], sites[j]
        if a == b or owned[a] & avoid[j] or owned[b] & avoid[i]:
            conflicts[i].add(j)
            conflicts[j].add(i)
    return w, tips, owned, outside, sites, fans, avoid, conflicts


def bounds(owned, outside, sites, avoid, conflicts):
    # Keep every term of the score inside a single connected component.
    graph = {i: links.copy() for i, links in conflicts.items()}
    for i, j in combinations(sites, 2):
        if outside & avoid[i] & avoid[j] or any(
                a & avoid[i] and a & avoid[j] for a in owned.values()):
            graph[i].add(j)
            graph[j].add(i)
    left = set(sites)
    sizes = Counter()
    count = score = 0
    while left:
        component = {min(left)}
        while any(graph[i]-component for i in component):
            component |= set().union(*(graph[i] for i in component))
        left -= component
        assert len(component) <= 7
        sizes[len(component)] += 1
        local_count = local_score = 0
        for n in range(1, len(component)+1):
            for group in combinations(component, n):
                if any(conflicts[i].intersection(group) for i in group):
                    continue
                lost = set().union(*(avoid[i] for i in group))
                penalty = len(lost & outside) + sum(a <= lost for a in owned.values())
                local_count = max(local_count, n)
                local_score = max(local_score, n-penalty)
        count += local_count
        score += local_score
    print("components by size", sorted(sizes.items()))
    print("fan upper bound, score upper bound, deletions required", count, score, len(owned)-score)
    assert (count, score) == (66, 61)


def verify(p, f):
    data = json.loads(Path(__file__).with_suffix(".json").read_text())
    w, tips, owned, outside, sites, fans, avoid, conflicts = candidates(p, f, data)
    bounds(owned, outside, sites, avoid, conflicts)
    selected = data["choice"]
    dropped = set(data["drop"])
    assert len(dropped) == 86 and dropped <= set(tips)
    chosen = {sites[i] for i in selected}
    assert len(chosen) == len(selected) == 66
    assert chosen == {t for t, a in owned.items() if a.isdisjoint(dropped)}
    assert len(dropped & outside) == 4
    assert sum(a <= dropped for a in owned.values()) == 1
    # Check the actual geometry of the retained patch independently of
    # whether all possible conflicts were included in the upper bound.
    g = f[:847] + [tri for i, tri in tips.items() if i not in dropped]
    tests = 0
    for i in selected:
        for tri in fans[i]:
            for other in g:
                disjoint(w, tri, other)
                tests += 1
            g.append(tri)
    print("retained, completed, faces, new pairs", len(tips)-len(dropped), len(chosen), len(g), tests)
    return {sites[i]: i for i in selected}, dropped


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify(*complete(*repair(*start())))
