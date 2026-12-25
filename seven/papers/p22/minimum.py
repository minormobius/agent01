"""Certify the minimum number of additional moving sites for the fitted disks."""

from itertools import combinations

from verify22 import D, disk, independent, norm2, pins, read, row, sub, transpose


def blocks(edges, active, pinned, survivors=None):
    """Branch over moving supports, recording any unblocked sets at budget 14."""
    budget = 13 if survivors is None else 14
    neighbors = [set() for _ in range(85)]
    for i, j in edges:
        neighbors[i].add(j)
        neighbors[j].add(i)

    checks = set()
    seen = set()

    def block(group, anchors):
        assert group and group.isdisjoint(anchors) and anchors.isdisjoint(active)
        checks.add((tuple(sorted(group)), tuple(sorted(anchors))))

    def dense(group, fixed):
        # Heuristic only. Each returned block must pass the geometric tests.
        best = None
        group = group.copy()
        while group:
            f = {i: len(neighbors[i] & fixed) for i in group}
            d = {i: len(neighbors[i] & group) + f[i] for i in group}
            if min(d.values()) >= 4 and sum(d.values()) + sum(f.values()) >= 6 * len(
                group
            ):
                best = group.copy()
            group.remove(min(group, key=lambda i: (d[i], f[i], -i)))
        return best

    def search(extra):
        # All sites in extra are assumed to move at some point on the path.
        assert extra.isdisjoint(pinned | active) and len(extra) <= budget
        key = frozenset(extra)
        if key in seen:
            return
        seen.add(key)
        known = active | extra
        rest = set(range(85)) - known
        forced = []
        for i in sorted(extra):
            q = neighbors[i] & rest
            if len(q) > 2:
                forced.append(
                    (len(q - pinned), 2 - len(q & pinned), sorted(q - pinned))
                )
        if forced:
            size, allowed, choices = min(forced, key=lambda t: (t[1], t[0]))
            if allowed < 0 or len(extra) + size - allowed > budget:
                return
            for selection in combinations(choices, size - allowed):
                search(extra | set(selection))
            return
        group = dense(extra, rest) or dense(active, rest) or dense(known, rest)
        if not group and survivors is not None:
            assert len(extra) == 14
            survivors.append(tuple(sorted(extra)))
            return
        assert group and group <= known
        anchors = set().union(*(neighbors[i] & rest for i in group))
        block(group, anchors)
        if len(extra) < budget:
            for i in sorted(anchors - pinned):
                search(extra | {i})

    # Start with the two end blocks. Some anchor of each must move.
    starts = []
    for group in ({1, 8, 15, 16}, {5, 11, 23, 24}):
        assert group <= active
        anchors = set().union(*(neighbors[i] - active for i in group))
        block(group, anchors)
        starts.append(sorted(anchors - pinned))
    assert starts == [[7, 14, 29], [6, 12]]
    for left in starts[0]:
        for right in starts[1]:
            search({left, right})
    print(
        len(seen), f"subsets of at most {budget} extra movers,", len(checks), "blocks"
    )
    return sorted(checks)


def check():
    _, labels, edges, _, active = disk()
    pinned = {i for i, label in labels.items() if label in pins}
    cases = blocks(edges, active, pinned)
    for name, sign in [
        ("disk4", 0),
        ("disk2", 0),
        ("arc", -1),
        ("arc", 1),
        ("short", -1),
        ("short", 1),
    ]:
        data = read(name)
        n = 2000 if name == "short" else 25
        x, v = data["x"], data["v"]
        assert {i for i, w in enumerate(v) if any(w)} == active
        if sign:
            x = [
                [n * a + sign * b for a, b in zip(A, B, strict=True)]
                for A, B in zip(x, v, strict=True)
            ]
        tests = 0
        for free, anchors in cases:
            W = set(free)
            F = [e for e in edges if set(e) & W and set(e) <= W | set(anchors)]
            M = [row(x, e, W) for e in F]
            scale = (n if sign else 1) * D
            if not sign and W & active:
                # Replace a column by squared differences on just these edges.
                c = max(
                    (3 * i + k for i in free for k in range(3)),
                    key=lambda j: abs(v[j // 3][j % 3]),
                )
                assert abs(v[c // 3][c % 3]) * 10**5 > D
                for r, (i, j) in zip(M, F, strict=True):
                    for a in r:
                        r[a] *= D
                    r[c] = norm2(sub(v[i], v[j]))
                scale *= D
                tests += 1
            assert independent(list(transpose(M).values()), scale, 5) == 3 * len(W)
        print(
            name,
            sign,
            len(cases) - tests,
            "full column tests,",
            tests,
            "quadratic obstructions",
        )
    print("At least 14 extra movers required in all six placements.")


if __name__ == "__main__":
    check()
