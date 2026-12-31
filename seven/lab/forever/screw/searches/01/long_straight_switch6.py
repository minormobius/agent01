"""Two exchanges at the 136-fan patch, retaining the same fifth disk."""

from long_straight_compat6 import (grow, together, complete, repair, start, read,
                                   partition, choose, third, identify6, check_pairs)


def exchange(q, g, p, f, data):
    tips = {(a, b): i for a, b, i in g[847:1232]}
    links = partition(g)
    released = {305, 345} if len(data["fans"]) == 2 else {292, 305, 345}
    rows = data["fans"]
    assert {t for t, _, _ in rows} in ({241, 291, 305}, {241, 291})
    assert len(rows) == len(released)
    # Return the released tips to the common seed unless a new guide overrides it.
    changed = {i for t in released for i in links[t]}
    w, h = p[:1002], f[:1232]
    for i in changed:
        w[i] = q[i]
    retained = set()
    for i in range(1232, len(f), 2):
        t, a, k = f[i]
        u, b, j = f[i+1]
        assert t == u and k == j and {a, b} == set(links[t])
        if t in released:
            continue
        retained.add(t)
        h.extend([(t, a, len(w)), (t, b, len(w))])
        w.append(p[k])
    assert len(retained) == 136-len(released)
    protected = {i for t in retained for i in links[t]}

    def project(i, r):
        assert i not in protected
        assert len(r) == 3 and all(type(x) is int for x in r)
        a, b, k = f[847+i-617]
        assert k == i
        w[i] = choose([w[a], w[b]], r, 10**10)
        changed.add(i)
        protected.add(i)

    for i, r in data["turns"]:
        project(i, r)
    for t, s, arms in rows:
        a, b = [tips[i, j] for i, j, r in arms]
        assert {a, b} == set(links[t])
        for i, j, r in arms:
            project(tips[i, j], r)
        k = len(w)
        h.extend([(t, a, k), (t, b, k)])
        w.append(third(w[t], w[a], w[b], s))
        changed.add(k)
    counts = identify6(w, h)
    done = {t for t, n in counts.items() if n == 7}
    assert done == set(range(232)) | retained | {t for t, _, _ in rows}
    print("missing singles", sorted(set(links)-done))
    check_pairs(w, h, changed)
    return w, h


def verify(q, g):
    p, f = grow(q, g)
    records = read("switch6")
    assert [len(data["fans"]) for data in records] == [2, 3]
    for data in records:
        exchange(q, g, p, f, data)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify(*together(*complete(*repair(*start()))))
