"""Optional discovery. scipy proposes weights and velocities. See verify.py for proof."""
import argparse
from collections import Counter
import json

import numpy as np
from scipy.optimize import linprog

from patch import (CASES, H, LAB, S, cone, extended, force, index, jobs, normal,
                   pairs, read, selected, sub, take, vertices)


def velocity(p, faces, bars):
    vs = vertices(faces)
    cols = {v: slice(3*i, 3*i+3) for i, v in enumerate(vs)}
    n = 3*len(vs)
    a = np.zeros((len(bars), n+1))
    b = np.zeros((3*len(faces), n+1))
    for k, (i, j) in enumerate(bars):
        a[k, cols[i]] = np.array(sub(p[i], p[j])) / H
        a[k, cols[j]] = -a[k, cols[i]]
    for k, f in enumerate(faces):
        for l, v in enumerate(f):
            b[3*k+l, cols[v]] = -np.array(normal(p, f), dtype=float) / float(H**2)
    b[:, n] = 1
    r = linprog([0]*n+[-1], A_eq=a, b_eq=np.zeros(len(a)),
                A_ub=b, b_ub=np.zeros(len(b)), bounds=(-1, 1))
    if not r.success or r.x[-1] < .00001:
        raise ValueError("no sufficiently strict velocity found")
    return [[round(float(x)*S) for x in r.x[cols[v]]] for v in vs]


def proposals():
    z = {}
    for name, info in CASES.items():
        p, t = read(LAB/'sheets'/f"unzipped_{info['rings']}.json")
        _, _, wheels = index(t)
        z[name] = {key: velocity(p, f, e) for key, f, e in jobs(name, t, wheels)}
    # One velocity field per line, ordered by vertex id within its own patch.
    print('{')
    for i, (name, fields) in enumerate(z.items()):
        print((',' if i else '') + json.dumps(name) + ': {')
        print(',\n'.join(json.dumps(k)+': '+json.dumps(v, separators=(',', ':'))
                          for k, v in fields.items()))
        print('}')
    print('}')


def candidate(p, stars, rays, bars, ppm):
    # Express weights as w+ - w-. Require a strict surplus on every ray
    # at every site, even for incident edges whose weights vanish.
    e = sorted(bars)
    a = []
    for i in vertices(e):
        r = rays[i]
        for u in r:
            row = [(u @ (np.array(sub(p[j+k-i], p[i])) / H)) if i in (j, k)
                   else 0. for j, k in e]
            m = np.array([ppm/10**6 if i in edge else 0 for edge in e])
            a.append(np.r_[m-row, m+row])
    r = linprog(np.ones(2*len(e)), A_ub=a, b_ub=-np.ones(len(a)), bounds=(0, None))
    if not r.success:
        return None
    w = r.x[:len(e)] - r.x[len(e):]
    for scale in [1, 10, 1000, 10**6]:
        weights = dict(zip(e, [round(float(x)*scale) for x in w]))
        try:
            if force(p, stars, weights, ppm) == vertices(e):
                return weights
        except AssertionError:
            pass
    return None


def frontier(p, t, bars):
    """Propose the two antichains. An LP failure only directs the search."""
    e = sorted(bars)
    patch = take(t, set(vertices(e)))
    good, bad, seen = set(), set(), set()

    def passes(mask):
        if any(mask & g == mask for g in good):
            return True
        if any(mask & b == b for b in bad):
            return False
        try:
            velocity(p, patch, extended(patch, e, mask))
        except ValueError:
            return False
        good.add(mask)
        return True

    todo = [(1 << len(e))-1]
    while todo:
        mask = todo.pop()
        if mask in seen or passes(mask):
            continue
        seen.add(mask)
        # Every passing subset must omit some edge of a blocking core.
        core = mask
        for k in range(len(e)):
            if core >> k & 1 and not passes(core ^ (1 << k)):
                core ^= 1 << k
        bad.add(core)
        todo.extend(mask ^ (1 << k) for k in range(len(e)) if core >> k & 1)
    maximal = sorted(g for g in good if not any(g != h and g & h == g for h in good))
    print("candidate minimal", sorted(bad))
    print("candidate maximal", maximal)
    return sorted(bad)


def certify(p, t, sites, weights, ppm, radius, gain):
    """Exact preconditions for the two-copy lemma on an input wheel or pair."""
    from verify import finite, geometry, regular
    patch = take(t, set(sites))
    stars, full, _ = index(patch)
    regular(p, patch)
    geometry(p, patch)
    for i in sites:
        assert i in full
        cone(p, stars[i])
    force(p, stars, weights, ppm)
    finite(ppm, radius, gain)
    print('checked at radius', radius, 'ppm with gain', gain, 'ppm')


def scan(path, ppm, requested, reduce, masks, proof):
    p, t = read(path)
    stars, full, wheels = index(t)
    rays = {}
    for i in full:
        try:
            a = np.asarray(cone(p, stars[i]), dtype=float)
            rays[i] = a / np.linalg.norm(a, axis=1)[:, None]
        except AssertionError:
            pass
    counts = Counter()
    patches = [((v,), e) for v, e in wheels.items()] + list(pairs(wheels, full))
    for centers, bars in patches:
        if requested and centers != tuple(sorted(requested)):
            continue
        sites = vertices(bars)
        kind = 'wheel' if len(centers) == 1 else 'pair'
        counts[kind] += 1
        if any(i not in rays for i in vertices(bars)):
            counts[kind+'-unsupported'] += 1
            continue
        if masks:
            for mask in frontier(p, t, bars):
                if not mask:
                    continue
                core = candidate(p, stars, rays, selected(sorted(bars), mask), ppm)
                if core:
                    print("mask", mask, core)
                    if proof:
                        certify(p, t, sites, core, ppm, *proof)
                else:
                    print("no strict certificate found at requested margin for", mask)
        weights = candidate(p, stars, rays, bars, ppm)
        if weights is None:
            continue
        counts[kind+'-hit'] += 1
        if reduce:
            for edge in sorted(bars):
                if len(bars) > 1:
                    trial = candidate(p, stars, rays, bars-{edge}, ppm)
                    if trial:
                        bars, weights = bars-{edge}, trial
        print(centers, {e: w for e, w in weights.items() if w}, flush=True)
        if proof:
            certify(p, t, sites, weights, ppm, *proof)
    if not counts:
        raise ValueError("no such complete wheel or pair")
    print(path, 'force margin >', ppm, 'ppm at input coordinates', dict(counts))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file', nargs='*')
    parser.add_argument('--motions', action='store_true')
    parser.add_argument('--centers', nargs='+', type=int)
    parser.add_argument('--frontier', action='store_true', help='suggest minimal and maximal masks')
    parser.add_argument('--certify', nargs=2, type=int, metavar=('RADIUS_PPM', 'GAIN_PPM'))
    parser.add_argument('--reduce', action='store_true')
    parser.add_argument('--ppm', type=int, default=100)
    opts = parser.parse_args()
    if opts.motions:
        proposals()
    else:
        if not opts.file or not 0 < opts.ppm < 10**6:
            parser.error("give a P,T file and a positive margin below one million ppm")
        if (opts.frontier or opts.certify) and not opts.centers:
            parser.error("specify --centers for --frontier or --certify")
        for path in opts.file:
            scan(path, opts.ppm, opts.centers, opts.reduce, opts.frontier, opts.certify)
