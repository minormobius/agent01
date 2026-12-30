"""Geometrically spaced copies in series.md. Run python3 -BS series.py."""

from itertools import combinations, product
from neighbor import (
    SCALE,
    R,
    a,
    b,
    common,
    cross,
    dot,
    h,
    half,
    minus,
    mul,
    plus,
    q,
    split,
    tip_speed,
)
from fourstars import ADD, OLD, WBOX, normal
from shrink import form

# Rows at (w,r) = (.83,-.4), (.83,-.365), (.87,-.4), (.87,-.365)
GUIDES = (
    (
        -6550,
        19349,
        15294,
        52584,
        14853,
        -16418,
        -60699,
        -17179,
        4000,
        40908,
        30000,
        4000,
        0,
        -115000,
        3733,
    ),
    (
        -5803,
        22171,
        17607,
        51458,
        17167,
        -19690,
        -70161,
        -11223,
        4000,
        52426,
        30000,
        4000,
        0,
        -115000,
        3966,
    ),
    (
        -20955,
        43016,
        28747,
        100000,
        28307,
        -31988,
        -96882,
        -13356,
        4000,
        75997,
        100000,
        4000,
        0,
        -115000,
        8811,
    ),
    (
        -16592,
        37569,
        25039,
        73036,
        24599,
        -29332,
        -76425,
        3575,
        4000,
        70834,
        30000,
        4000,
        0,
        -115000,
        4703,
    ),
)

TRIS = OLD + ADD[4:]
LABEL = str.maketrans(dict(D='U', S='B', Z='C', E='C', I='P', V='F'))
LIMIT = {f: f.translate(LABEL) for f in TRIS}
PAIRS = [(f, g, False) for f, g in combinations(TRIS, 2)]
PAIRS += [(f, g, True) for f, g in product(TRIS, repeat=2)]


def rates(w, r):
    x = (w - form(q(83, 100))) * 25
    y = (r + form(q(2, 5))) * form(q(200, 7))
    return [
        form(q(1, 100000)) * (i + (k - i) * x + (j - i) * y + (i - j - k + last) * x * y)
        for i, j, k, last in zip(*GUIDES, strict=True)
    ]


def build(rb, wb):
    r, w = form(rb, 1), form(wb, 2)
    u = -form(q(17, 10)) * r - form(q(1, 4))
    return motion(r, w, u, rates(w, r))


def motion(r, w, u, t):
    A, B = tuple(map(form, a)), tuple(map(form, b))
    H = form(h)
    y = (w - form(q(1, 4))) * H.reciprocal()
    o = (form(half), y, (form(q(3, 4)) - y * y).sqrt())
    v = (1 - r) * (2 * H).reciprocal()
    c = (r, v, (1 - r * r - v * v).sqrt())
    n = cross(B, c)
    f = mul(plus(plus(B, c), mul(n, 2 * u)), (1 + u * u).reciprocal())
    p = common(c, o)[0]
    g = plus(B, common(minus(A, B), minus(f, B))[0])
    link = plus(c, common(minus(p, c), minus(f, c))[1])
    X = dict(U=mul(A, 0), O=o, A=A, B=B, C=c, G=g, F=f, L=link, P=p)
    X.update({i: X[i.translate(LABEL)] for i in 'DSZEIV'})

    T, omega = tuple(t[:3]), tuple(t[3:6])
    Y = {i: plus(T, cross(omega, x)) for i, x in X.items()}
    Y['O'] = plus(Y['O'], mul(cross(A, o), t[6]))
    Y['C'] = plus(Y['C'], mul(n, t[7]))
    Y['S'] = minus(Y['B'], mul(n, t[8]))
    Y['Z'] = minus(Y['C'], mul(n, t[9]))
    Y['D'] = plus(Y['U'], mul(n, t[10]))
    Y['E'] = plus(Y['C'], mul(n, t[11]))
    Y['G'] = plus(Y['G'], mul(cross(minus(A, B), minus(g, B)), t[12]))

    def tip(i, j, k, target):
        x, d, p = (minus(X[m], X[i]) for m in (j, k, target))
        xp, dp = (minus(Y[m], Y[i]) for m in (j, k))
        Y[target] = plus(Y[i], tip_speed(x, d, p, xp, dp))

    tip('U', 'O', 'Z', 'P')
    tip('B', 'G', 'E', 'F')
    for j, k, s in (('D', 'I', t[13]), ('S', 'V', t[14])):
        axis = minus(X[j], c)
        rot = plus(cross(axis, minus(Y[j], Y['C'])), mul(axis, s))
        Y[k] = plus(Y['C'], cross(rot, minus(X[k], c)))
    tip('C', 'I', 'V', 'L')
    return X, Y


def mid(v):
    return tuple(x.c for x in v)


def separates(X, Y, f, g, later, limit=LIMIT):
    # Compare X-tY on f to the limit on g, or both at time t.
    a0, b0 = limit[f], limit[g]
    sh = sorted(set(a0) & set(b0))
    if not sh:
        rows = [minus(X[j], X[i]) for i in a0 for j in b0]
    else:
        p = X[sh[0]]
        rows = [minus(p, X[i]) for i in a0 if i not in sh]
        rows += [minus(X[j], p) for j in b0 if j not in sh]
        for h0 in sh:
            i, j = f[a0.index(h0)], g[b0.index(h0)]
            if later:
                rows.append(Y[i])
            elif i != j:
                rows.append(minus(Y[i], Y[j]))
    if len(sh) == 3:
        n = normal(X, a0)
        return any(all((sign * dot(n, x)).lo > 0 for x in rows) for sign in (1, -1))
    if len(sh) < 2:
        for j in range(3):
            if all(x[j].lo > 0 for x in rows) or all(x[j].hi < 0 for x in rows):
                return True
    mids = list(map(mid, rows))
    if len(sh) == 2:
        edge = minus(X[sh[1]], p)
        candidates = [(mid(edge), x) for x in mids]
    else:
        candidates = combinations(mids, 2)
    axis = (0, 0, 0)
    for u, v in candidates:
        n = cross(u, v)
        signs = [dot(n, x) for x in mids]
        if min(signs) >= 0:
            axis = plus(axis, n)
        elif max(signs) <= 0:
            axis = minus(axis, n)
    if len(sh) == 2:
        axis = minus(axis, mul(edge, dot(edge, axis)))
    return all(dot(axis, x).lo > 0 for x in rows)


def cover(r, w, todo, level=0):
    try:
        X, Y = build(r, w)
    except AssertionError:
        rem = todo
    else:
        rem = [item for item in todo if not separates(X, Y, *item)]
    if not rem:
        return 1
    assert level < 24, (r.lo / SCALE, w.lo / SCALE, rem[:4])
    if r.hi - r.lo > w.hi - w.lo:
        return sum(cover(x, w, rem, level + 1) for x in split(r))
    return sum(cover(r, x, rem, level + 1) for x in split(w))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    assert len(TRIS) == 16 and len(PAIRS) == 376
    assert all(len(set(t)) == 3 for t in LIMIT.values())
    print(len(PAIRS), 'checks over', cover(R, WBOX, PAIRS), 'cells')
