"""A force transported through K rules out the remaining angles of L."""
from itertools import product
import json

import gate
from joins import HERE, grid, frame
from patch import H, vertices, dot, cross, sub
from turn import I, G, add, scale, const, unit

SITES = sorted(gate.SITES+[889, 1700])


def check(x, wide=False):
    p = grid(x)
    _, _, old = frame('D')
    name = 'workbarwide.json' if wide else 'workbar.json'
    weights = json.loads((HERE/name).read_text())
    ids, rows, bars, width = gate.matrix(p, old, SITES)
    assert (len(rows), bars, width) == (36, 22, 79)
    labels = set(vertices([g for g in old if set(SITES).intersection(g)]))
    print('Transport through K, support labels', len(labels))

    def pt(i):
        r = G//(10**8 if wide else 10**11)
        return tuple(I(h*G//H-r, h*G//H+r) for h in p[i])

    c = sub(pt(1700), pt(1702))
    one, two = const(1), const(2)
    u = unit(cross(c, (const(0), const(0), one)))
    w = cross(c, u)
    for (cs, sn), z in zip(product((98, 100), (-4 if wide else -2, 20)), weights, strict=True):
        k = sub(scale(one/two, c), scale(const(3).root()/const(200),
                                       add(scale(const(cs), u), scale(const(sn), w))))
        target = [const(0)]*len(rows)
        target[ids[1702]:ids[1702]+3] = scale(one/two, k)
        target[ids[1700]:ids[1700]+3] = sub(c, k)
        assert len(z) == width and all(type(h) is int for h in z)
        assert min(z[bars:]) >= 10**6 and sum(map(abs, z)) < 14*10**10
        den = H**2*10**10
        error = 0
        for row, h in zip(rows, target):
            a = G*sum(d*z[j] for j, d in row.items())
            error += max(abs(a-h.lo*den), abs(a-h.hi*den))
        assert error*(10**6 if wide else 10**7) < den*G
    assert 100*(1000**2-96**2) > 98*(1000**2+96**2)
    assert 2*96 < 200 and 2*8 < 20
    return labels
