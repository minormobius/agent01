"""Three two-position refits take all 139 singles through to 142."""

from long_straight_ninetransfer import (build, together, complete, repair, start, point,
                                        roots, identify6, check_pairs)
from long_straight_threeangles import Q, norm2, sub

# (new center, first site, common parent, first endpoint, numerator,
# second site, second endpoint, root sign), followed by new tips per fan.
# All turns below have denominator 10^8. A zero sign is a lone bridge.
STEPS = [
    ((305, 542, 199, 305, -19182000, 543, 306, -1), [
        (1, [(305, 413, 198, 1, -2194497), (305, 542, 199, -1, -28365722)]),
        (-1, [(306, 543, 199, -1, -17116366), (306, 544, 200, 1, -52699843)]),
        (0, [(542, 543, 199, -1, -21807859)])]),
    ((241, 466, 172, 347, -88700000, 467, 348, -1), [
        (1, [(241, 392, 127, 1, 15291846), (241, 601, 126, 1, -46303668)]),
        (-1, [(347, 466, 172, -1, 34025952), (347, 405, 171, 1, -98313661)]),
        (1, [(348, 468, 173, 1, 7501093), (348, 467, 172, 1, -40988799)]),
        (0, [(466, 467, 172, 1, 10446926)])]),
    ((378, 591, 115, 235, -11947000, 590, 234, 1), [
        (-1, [(378, 387, 111, -1, 45467957), (378, 479, 112, 1, -13304090)]),
        (-1, [(235, 588, 116, -1, -12440644), (235, 591, 115, 1, 91056619)]),
        (0, [(234, 590, 115, 1, 50000)]),
        (0, [(590, 591, 115, -1, 8509024)])])
]


def step(w, h, index):
    p, f = w.copy(), h.copy()
    (target, i, u, v, turn, j, z, sign), rows = STEPS[index]
    old = {i, j}
    assert {face for face in f[:847] if old.intersection(face)} == {
        tuple(sorted(tri)) for tri in [(i, u, v), (j, u, z), (i, j, u)]}
    p[i] = point(p, u, v, i, 1, turn)
    p[j] = roots(p, u, z, i)[sign]
    assert all(norm2(sub(p[k], w[k])).lo > 0 for k in old)

    tips = {(a, b): k for a, b, k in f[847:1232]}
    assert len(tips) == 385 and not any(old.intersection(r) for r in f[1232:])
    changed = set()
    last = set()
    for sign, arms in rows:
        pair = []
        assert len(arms) == (2 if sign else 1)
        for a, b, c, d, x in arms:
            k = tips[a, b]
            assert k not in changed and (c, a, b) in f[:847]
            p[k] = point(p, a, b, c, d, x)
            changed.add(k)
            pair.append(k)
        if sign:
            assert a == arms[0][0] and set(pair) == {k for e, k in tips.items() if a in e}
            if a == target:
                k = len(p)
                f.extend((a, tip, k) for tip in pair)
                p.append(None)
            else:
                k, = {k for t, _, k in h[1232:] if t == a}
            assert k not in last
            p[k] = roots(p, a, *pair)[sign]
            last.add(k)
    assert {k for e, k in tips.items() if old.intersection(e)} <= changed
    assert all(k in last for _, tip, k in f[1232:] if tip in changed)
    before = {a for a, _, _ in h[1232:]}
    assert target not in before and len(p) == len(w)+1
    counts = identify6(p, f)
    assert {t for t, n in counts.items() if n == 7} == set(range(232)) | before | {target}
    check_pairs(p, f, old | changed | last)
    if target == 305:
        d = norm2(sub(p[tips[305, 542]], p[199]))
        assert 166**2*Q < 10000*d.lo <= 10000*d.hi < 167**2*Q
    print('gained', target, 'changed', sorted(old), 'missing', sorted(set(range(232, 379))-before-{target}))
    return p, f


def gains(w, h):
    # Also certify that either of the first two refits works alone.
    step(w, h, 1)
    patches = [(w, h)]
    for i in range(3):
        patches.append(step(*patches[-1], i))
    return patches


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    gains(*build(*together(*complete(*repair(*start())))))
