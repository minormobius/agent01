"""Complete 334, preserving every bridge and every single on both 144 families."""

import long_straight_eightattained as local
import long_straight_return239 as other
from long_straight_eightattained import five, tri, crossing, edges

# Extra arms after installing the local construction. Each row is a
# sphere sign and one or two turns with exact parameters in 10^-8.
EXTRA = [
    (-1, [(327, 511, 220, -1, -68374942), (327, 512, 221, -1, -10060377)]),
    (-1, [(328, 421, 222, -1, 43409410), (328, 513, 221, 1, -94229760)]),
    (-1, [(329, 421, 222, -1, 2527486), (329, 508, 231, 1, 79856593)]),
    (-1, [(332, 522, 188, 1, 72826594), (332, 525, 189, 1, 35002711)]),
    (0, [(512, 513, 221, -1, 59678388)]),
    (0, [(558, 559, 183, 1, 419372)]),
]


def place(base):
    w, h = base
    tips, before = other.dense.fans(w, h)
    singles = set(range(232, 379))
    gaps = singles - before.keys()
    assert gaps in ({233, 234, 334}, {234, 240, 334})
    assert (len(w), len(h), len(before)) == (1146, 1520, 144)
    assert tips == {(a, b): i for a, b, i in h[847:1232]}
    final = {t: k for t, i, k in h[1232:]}
    assert set(final.values()) == set(range(1002, 1146))
    final[334] = len(w)
    p, f = tri.retained(w, h, [])
    r = local.refit(p, f)
    q = r + w[617:] + [None]
    g = h.copy()
    used, done = set(), set()

    def install(t, j, pos):
        i = tips[t, j]
        assert i not in used
        used.add(i)
        q[i] = pos
        return i

    def finish(t, pair, pos):
        assert t not in done and len(pair) == 2
        assert set(pair) == {i for e, i in tips.items() if t in e}
        done.add(t)
        q[final[t]] = pos
        if t == 334:
            g.extend((t, i, final[t]) for i in pair)

    small = f.copy()
    local.extend(r, small)
    for a in range(847, len(small), 4):
        (t, j, u), (s, k, v), left, right = small[a:a+4]
        assert t == s and (left, right) == ((t, u, v+1), (t, v, v+1))
        finish(t, [install(t, j, r[u]), install(t, k, r[v])], r[v+1])
    assert done == local.TARGETS
    for sign, arms in EXTRA:
        assert len(arms) == 1 + abs(sign)
        t = arms[0][0]
        pair = []
        for a, j, k, d, x in arms:
            assert a == t and tuple(sorted((t, j, k))) in f
            pair.append(install(t, j, five.point(q, t, j, k, d, x)))
        if sign:
            finish(t, pair, five.roots(q, t, *pair)[sign])
    assert len(used) == 18 and len(done) == 8
    changed = local.MOVED | used | {final[t] for t in done}
    assert len(changed) == 29
    assert {i for e, i in tips.items() if local.MOVED.intersection(e)} <= used
    assert all(changed.isdisjoint(r) for r in h[1232:] if r[0] not in done)
    assert all(five.norm2(five.sub(q[i], w[i])).lo > 0 for i in changed if i < len(w))
    assert all(q[i] is w[i] for i in range(len(w)) if i not in changed)
    assert (len(q), len(edges(g)), len(g)) == (1147, 2668, 1522)
    counts = tri.identify6(q, g)
    assert {i for i, v in counts.items() if v == 7} == set(range(232)) | set(final)
    a, b = other.dense.fans(q, g)
    assert a == tips and set(b) == before.keys() | {334}
    assert tri.check_pairs(q, g, changed) == (58578, 865)
    # Leaving either of these two earlier bridge tips fixed is impossible
    # at the chosen old positions, independently of any final points.
    for i, row in [(850, [328, 513, 329, 421, 850]), (832, [183, 558, 332, 522, 832])]:
        s = q.copy()
        s[i] = w[i]
        assert five.pierces(s, tri.tests(g, [row]))
    print('remaining singles', sorted(gaps-{334}))
    return q, g


def verify(patch, bits, chain=False):
    if chain:
        local.verify(patch, bits, True)
    second = other.place(other.dense.build(patch))
    first145, second145 = place(patch), place(second)
    changed = {i for i in range(617) if five.norm2(five.sub(second145[0][i], patch[0][i])).lo > 0}
    assert changed == local.MOVED | five.MOVED and len(changed) == 8
    return first145, second145


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
