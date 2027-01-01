"""Three more old moves complete all seven selected stars with every bridge."""

from itertools import combinations

from long_straight_paths import pierces, terms

from long_straight_optimal import (together, complete, repair, start, rim, point,
                                   roots, identify6, check_pairs, sub, norm2)


# Each row supplies the turn at 245, root at 498, then six bridge
# parameters for the three new fans and six for the other bridges.
# All numerators are signed and have denominator 10^8.
SOLUTIONS = [
    (-53512500, 1,
     [(1, 27793675), (-1, -34678170), (1, -84838866), (-1, 8996527),
      (1, 58488745), (1, -963200), (1, -51135000), (1, 63085000),
      (-1, -8050000), (-1, -50005000), (1, -1745000), (-1, -16310000)]),
    (-20900000, -1,
     [(1, 31536731), (-1, -35327632), (1, -83238073), (-1, 9042072),
      (1, 58924359), (1, -1130081), (-1, 50005000), (-1, -21920000),
      (1, 77415000), (1, -50005000), (1, -2500000), (-1, -16310000)]),
]
BRIDGES = [(291, 551, 105), (291, 385, 106), (345, 566, 175), (345, 569, 176),
           (292, 385, 106), (292, 434, 107), (244, 393, 130), (245, 393, 130),
           (245, 498, 131), (498, 499, 131), (305, 413, 198), (305, 542, 199)]


def attach(q, w, h, cost, solution):
    assert cost in (4, 6)
    p, f = w.copy(), h.copy()
    z, sign, turns = solution
    changed = {245, 393, 498}
    assert {tri for tri in f[:847] if changed.intersection(tri)} == {
        (130, 131, 245), (130, 244, 393), (130, 245, 393),
        (131, 245, 498), (131, 498, 499)}
    p[245] = point(p, 130, 131, 245, 1, z)
    p[393] = roots(p, 130, 245, 244)[1]
    p[498] = roots(p, 131, 245, 499)[sign]
    old = changed | {311, 531, 532, 533}
    if cost == 6:
        old |= {552, 553}
    assert len(old) == cost+3
    assert all(norm2(sub(p[i], q[i])).lo > 0 for i in old)
    assert all(p[i] is q[i] for i in set(range(617))-old)

    # Every original boundary edge gets exactly one bridge. No tip
    # being reassigned is used by an existing completed fan.
    edges = {}
    for tri in f[:847]:
        for e in combinations(sorted(tri), 2):
            edges[e] = edges.get(e, 0)+1
    tips = {(a, b): k for a, b, k in f[847:] if b < 617}
    assert len(tips) == 385 and set(tips) == {e for e, n in edges.items() if n == 1}
    assert {e for e in tips if changed.intersection(e)} == {r[:2] for r in BRIDGES[6:10]}
    touched = []
    for (a, b, c), (d, x) in zip(BRIDGES, turns, strict=True):
        assert tuple(sorted((a, b, c))) in f[:847]
        k = tips[a, b]
        assert sum(k in tri for tri in f) == 1
        p[k] = point(p, a, b, c, d, x)
        touched.append(k)
    assert len(set(touched)) == 12
    for j, (t, s) in enumerate([(291, -1), (345, 1), (292, 1)]):
        a, b = touched[2*j:2*j+2]
        k = len(p)
        p.append(roots(p, t, a, b)[s])
        f.extend([(t, a, k), (t, b, k)])
    # Control with the same completed fan and the original triangle.
    # Neither 130 nor 244 changed, so restoring 393 suffices for this test.
    control = p.copy()
    control[393] = q[393]
    assert pierces(control, [terms(345, len(w)+1, 130, 244, 393)])
    counts = identify6(p, f)
    targets = {291, 292, 311, 344, 345}
    if cost == 6:
        targets |= {235, 236}
    assert {t for t, n in counts.items() if n == 7} == set(range(232)) | targets
    check_pairs(p, f, changed | set(touched) | set(range(len(w), len(p))))
    print('old edits', sorted(old), 'all bridges', len(tips), 'stars', sorted(targets))
    return p, f


def verify(q, g):
    for cost in (4, 6):
        w, h = rim(q, g, cost, alternate=(cost == 6))
        for solution in SOLUTIONS:
            attach(q, w, h, cost, solution)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    verify(*together(*complete(*repair(*start()))))
