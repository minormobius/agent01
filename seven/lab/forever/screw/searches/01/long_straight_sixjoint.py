"""A twelve-site repair closes all six centers simultaneously."""

from long_straight_fiveofsix import (four, verify, together, complete, repair, start,
                                     refine, root, circle, rat, add, sub, norm2,
                                     identify6, check_pairs)


def join(q, g, pair):
    # Keep 235, 236 and 291. Release the three new positions at 345.
    p, f = pair
    assert len(p) == 629 and len(f) == 863 and all(r[0] == 345 for r in f[859:])
    p, f = p[:626], f[:859]
    assert all(max(r) < 626 for r in f)
    changed = {292, 385, 552, 553}

    def move(i, t, j, x):
        assert tuple(sorted((i, t, j))) in g[:847]
        u, v = sub(p[j], p[t]), sub(p[i], p[t])
        p[i] = add(p[t], circle(u, v, 1, rat(abs(x), 10**7), 1 if x >= 0 else -1))
        changed.add(i)

    def solve(i, t, j, k):
        assert {r for r in g[:847] if i in r} == {
            tuple(sorted((i, t, j))), tuple(sorted((i, t, k)))}
        a, b, c = p[t], p[j], p[k]
        p[i] = refine(root(a, b, c, 1), a, b, c)
        changed.add(i)

    move(311, 204, 205, 398100)
    solve(531, 204, 311, 530)
    solve(532, 205, 311, 533)
    move(346, 171, 175, -2353789)
    solve(405, 171, 346, 347)
    solve(567, 175, 346, 566)
    move(568, 176, 344, 375060)
    solve(569, 176, 568, 345)
    assert len(changed) == 12
    assert all(norm2(sub(p[i], q[i])).lo > 0 for i in changed)
    assert all(p[i] == q[i] for i in range(617) if i not in changed)
    print("changed old labels", sorted(changed))

    for t, s, arms in [
            (311, -1, [(532, 205, -1, -7419522), (531, 204, 1, -7605141)]),
            (344, 1, [(568, 176, -1, 8968552), (407, 177, -1, -2893848)]),
            (345, 1, [(566, 175, 1, -7166108), (569, 176, -1, -47209)])]:
        for i, j, d, x in arms:
            assert tuple(sorted((t, i, j))) in f
            u, v = sub(p[i], p[t]), sub(p[j], p[t])
            f.append((t, i, len(p)))
            p.append(add(p[t], circle(u, v, d, rat(abs(x), 10**7), 1 if x >= 0 else -1)))
        k = len(p)
        a, b, c = p[t], p[k-2], p[k-1]
        p.append(refine(root(a, b, c, s), a, b, c))
        f.extend([(t, k-2, k), (t, k-1, k)])
    counts = identify6(p, f)
    assert {t for t, n in counts.items() if n == 7} == set(range(232)) | {
        235, 236, 291, 311, 344, 345}
    check_pairs(p, f, changed | set(range(617, len(p))))
    return p, f


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    join(q, g, four(q, g, verify(q, g)))
