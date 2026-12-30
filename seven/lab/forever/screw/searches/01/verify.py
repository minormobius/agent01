"""Run python3 -BS verify.py. Only proposed inverses use floats, checked by integers."""
from fractions import Fraction
from itertools import combinations, product
import json
import sys

from patch import (CASES, H, HERE, LAB, S, cross, dot, edges, force, index, jobs,
                   mul, normal, pairs, read, selected, sub, take, vertices)

sys.path.insert(0, str(LAB))
from disk import disk


def propose_inverse(rows, width):
    """B = R^T (R R^T)^-1 rounded to 1/S. Gauss-Jordan on the Gram matrix."""
    n = len(rows)
    a = [[r.get(j, 0)/H for j in range(width)] for r in rows]
    g = [[dot(r, c) for c in a] + [int(i == j) for j in range(n)]
         for i, r in enumerate(a)]
    for i in range(n):
        k = max(range(i, n), key=lambda j: abs(g[j][i]))
        g[k], g[i] = g[i], g[k]
        g[i] = [x/g[i][i] for x in g[i]]
        for k in range(n):
            if k != i:
                g[k] = [x-g[k][i]*y for x, y in zip(g[k], g[i])]
    return [[round(S*dot(col, c)) for c in list(zip(*g))[n:]] for col in zip(*a)]


def regular(p, t):
    vs = vertices(t)
    rows = []
    for i, j in edges(t):
        e = sub(p[i], p[j])
        assert abs(dot(e, e)-H*H) * 10**12 < 4*H*H
        rows.append({3*vs.index(v)+k: step[k] for v, step in [(i, e), (j, mul(-1, e))]
                     for k in range(3)})
    b = propose_inverse(rows, 3*len(vs))
    assert len(b) == 3*len(vs)
    assert all(len(r) == len(rows) and all(type(x) is int for x in r)
               and sum(map(abs, r)) < 16*S for r in b)
    for i, row in enumerate(rows):
        residual = [sum(x*b[k][j] for k, x in row.items()) - int(i == j)*H*S
                    for j in range(len(rows))]
        assert 100*sum(map(abs, residual)) < H*S


def separated(rows, scale):
    """Find any h with h.u > 1e-6 |h| for all u. Rows store scale*u.
    Try directions normal to affine spans of one to three active points."""
    def good(h):
        m = dot(h, h)*scale**2
        return all((d := dot(h, r)) > 0 and (10**6*d)**2 > m for r in rows)

    if any(good(a) for a in rows):
        return True
    for a, b in combinations(rows, 2):
        d = sub(a, b)
        if good(cross(cross(d, a), d)):
            return True
    for a, b, c in combinations(rows, 3):
        h = cross(sub(a, b), sub(a, c))
        if good(h if dot(h, a) > 0 else mul(-1, h)):
            return True
    return False


def geometry(p, t, velocity=None):
    for f, g in combinations(map(set, t), 2):
        shared = sorted(f & g)
        if velocity is not None and len(shared) != 1:
            continue
        if not shared:
            assert separated([sub(p[i], p[j]) for i, j in product(f, g)], H), (f, g)
            continue
        x = shared[0]
        rows = [sub(p[i], p[x]) for i in f-g] + [sub(p[x], p[j]) for j in g-f]
        if len(shared) == 2:
            e = sub(p[shared[1]], p[x])
            assert separated([cross(e, v) for v in rows], H*H), (f, g)
        elif velocity is None:
            assert separated(rows, H), (f, g)
        else:
            for sign in (-1, 1):
                assert separated(rows+[mul(sign*(H//S), velocity[x])], H), (f, g, x)


def motion(p, faces, bars, data):
    assert len(data) == len(vertices(faces))
    assert all(len(v) == 3 and all(type(x) is int and abs(x) <= S for x in v)
               for v in data)
    v = dict(zip(vertices(faces), data))
    assert set(bars) <= set(edges(faces))
    for i, j in bars:
        assert abs(dot(sub(p[i], p[j]), sub(v[i], v[j])))*10**8 < H*S
    margin = min(dot(normal(p, f), v[i]) for f in faces for i in f)
    assert margin*10**6 > 10*H*H*S
    geometry(p, faces, v)
    return margin*10**6//(H*H*S)


def count_supersets(masks, n):
    # Inclusion-exclusion. Intersecting upward sets takes the union of required bits.
    total = 0
    for size in range(1, len(masks)+1):
        for group in combinations(masks, size):
            bits = 0
            for mask in group:
                bits |= mask
            total += (-1)**(size+1) * 2**(n-bits.bit_count())
    return total


def finite(ppm, radius, coefficient):
    rho = Fraction(1, 10**10)
    s, delta, gain = (Fraction(k, 10**6) for k in (ppm, radius, coefficient))
    assert 0 < delta and delta+rho <= Fraction(1, 100)
    lam = 4*(7*delta+12*rho)
    assert s*(1-lam) - (1+2*rho)*lam - 2*delta > gain*(1+2*rho+2*delta) > 0


def classify(p, stars, bars, patch, info):
    n = len(bars)
    bad = list(info['minimal'])
    good = info['maximal']
    assert all(0 <= mask < 2**n for mask in bad+good)
    for family in (bad, good):
        assert all(a & b not in (a, b) for a, b in combinations(family, 2))
    assert all(a & b != a for a, b in product(bad, good))
    for mask in bad:
        e = selected(bars, mask)
        weights = dict(zip(e, info['minimal'][mask], strict=True))
        assert all(weights.values())
        assert force(p, stars, weights, 1000) == vertices(e)
    finite(1000, 20, 350)
    reject = count_supersets(bad, n)
    accept = count_supersets([(2**n-1) ^ a for a in good], n)
    assert reject + accept == 2**n
    print('  minimal sizes', sorted(m.bit_count() for m in bad),
          'excluded', reject, 'movable', accept, 'total', 2**n)
    outside = len(edges(patch))-n
    print('  all bars excluded', reject << outside, 'movable', accept << outside,
          'total', 2**(n+outside))
    print('  successful single releases', sorted(set.intersection(
        *(set(selected(bars, mask)) for mask in bad))))


def example(name, info, fields):
    rings = info['rings']
    p, t = read(LAB/'sheets'/f'unzipped_{rings}.json')
    n, faces, _ = disk(rings)
    assert len(p) == n and t == faces
    _, _, wheels = index(t)
    centers = info['centers']
    bars = sorted(set.union(*(wheels[i] for i in centers)))
    sites = vertices(bars)
    assert (len(sites), len(bars)) == ((8, 14) if name == 'A' else (12, 23))
    patch = take(t, set(sites))
    stars, full, local = index(patch)
    assert sorted(full) == sites and sorted(local) == list(centers)
    assert (len(vertices(patch)), len(edges(patch)), len(patch)) == info['size']
    regular(p, patch)
    geometry(p, patch)
    i, j = info['offgrid']
    assert i in sites and j in sites
    d = sub(p[i], p[j])
    # Three times a squared Barlow distance must be integral.
    r = 3*dot(d, d) % H**2
    assert H**2 < 100*r < 99*H**2

    core = info['core']
    assert set(core) <= set(bars)
    support = force(p, stars, core, info['ppm'])
    assert support == vertices(core)
    whole = dict(zip(bars, info['whole'], strict=True))
    assert force(p, stars, whole, info['whole_ppm']) == sites
    finite(info['ppm'], info['radius_ppm'], info['gain_ppm'])
    print(name, 'V E F', *info['size'], 'regular, embedded, off Barlow grid')
    print('  core edges', len(core), 'support', support, 'force ppm >', info['ppm'])
    print('  full support', sites, 'force ppm >', info['whole_ppm'])
    print('  core radius and length coefficient in ppm', info['radius_ppm'], info['gain_ppm'])
    margins = {}
    for key, f, e in jobs(name, patch, local):
        m = motion(p, f, e, fields[key])
        margins.setdefault(key.split()[0], []).append(m)
    classify(p, stars, bars, patch, info)
    for kind, values in margins.items():
        print(' ', kind, 'passes', len(values), 'min raw corner dot floor ppm', min(values))


def control(name, folder, minimum):
    z = json.loads((LAB/'refit'/'bridges'/'complete'/folder/'frame.json').read_text())
    p, v, q = z['X'], z['V'], z['Q']
    t = [tuple(f) for f in z['T']]
    stars, full, wheels = index(t)
    neighbors = list(pairs(wheels, full))
    assert len(full) == 617 and len(wheels) == 232 and len(neighbors) == 546
    assert all((len(vertices(e)), len(e)) == (8, 14) for e in wheels.values())
    assert all((len(vertices(e)), len(e)) == (12, 23) for _, e in neighbors)
    # Check the union once. Every restriction uses the very same vectors.
    assert q == 10**220
    for i, j in edges(t):
        e = sub(p[i], p[j])
        assert abs(dot(e, e)-q*q)*10**180 < q*q
        assert abs(dot(e, sub(v[i], v[j])))*10**180 < q*q
    for i in full:
        for f in stars[i]:
            n = normal(p, f)
            d = dot(v[i], n)
            assert d > 0 and (d*10**6)**2 > minimum**2*dot(n, n)*dot(v[i], v[i])
    print(name, len(wheels), 'wheels', len(neighbors), 'pairs, stored cosines >',
          minimum, 'ppm, axial residuals < 1e-180')


if __name__ == '__main__':
    fields = json.loads((HERE/'motions.json').read_text())
    for name, info in CASES.items():
        example(name, info, fields[name])
    control('C', 'side_6', 54900)
    control('D', 'side_6b', 18800)
