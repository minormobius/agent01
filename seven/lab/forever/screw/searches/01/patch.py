"""Local wheel data and exact force checks. Integer coordinates in units 1/H."""
import json
from collections import defaultdict
from fractions import Fraction
from itertools import combinations
from math import isqrt
from pathlib import Path

if not __debug__:
    raise RuntimeError("Run without -O. Assertions are proof checks.")

HERE = Path(__file__).resolve().parent
LAB = HERE.parents[3]
H = 10**12
S = 10**11


def read(path):
    z = json.loads(Path(path).read_text(), parse_float=Fraction)
    p = [tuple(x * H for x in v) for v in z['P']]
    assert all(len(v) == 3 and all(int(x) == x for x in v) for v in p)
    t = [tuple(f) for f in z['T']]
    assert all(len(set(f)) == len(f) == 3 and all(
        type(i) is int and 0 <= i < len(p) for i in f) for f in t)
    return [tuple(map(int, v)) for v in p], t


def sub(x, y):
    return tuple(a - b for a, b in zip(x, y))


def mul(k, x):
    return tuple(k*a for a in x)


def dot(x, y):
    return sum(a*b for a, b in zip(x, y))


def cross(x, y):
    a, b, c = x
    d, e, f = y
    return b*f-c*e, c*d-a*f, a*e-b*d


def normal(p, face):
    i, j, k = face
    return cross(sub(p[j], p[i]), sub(p[k], p[i]))


def vertices(items):
    return sorted({v for item in items for v in item})


def edges(t):
    return sorted({e for f in t for e in combinations(sorted(f), 2)})


def index(t):
    # Coherent orientation, no repeated faces or repeated oriented edges.
    assert len(set(tuple(sorted(f)) for f in t)) == len(t)
    stars = defaultdict(list)
    seen = set()
    for f in t:
        for i, v in enumerate(f):
            step = (v, f[(i+1) % 3])
            assert step not in seen
            seen.add(step)
            stars[v].append(f)
    full = {}
    for v, faces in stars.items():
        if len(faces) != 7:
            continue
        link = {}
        for f in faces:
            i = f.index(v)
            link[f[(i+1) % 3]] = f[(i+2) % 3]
        start = next(iter(link))
        x = start
        visited = set()
        while x in link and x not in visited:
            visited.add(x)
            x = link[x]
        if x == start and len(visited) == 7:
            full[v] = set(link)
    wheels = {v: set(edges(stars[v])) for v in full if full[v] <= full.keys()}
    return stars, full, wheels


def pairs(wheels, full):
    for i in sorted(wheels):
        for j in sorted(full[i]):
            if i < j and j in wheels:
                yield (i, j), wheels[i] | wheels[j]


def take(t, sites):
    return [f for f in t if not set(f).isdisjoint(sites)]


def cone(p, faces):
    """Return spanning cone rays and a strict projection direction or fail."""
    n = [normal(p, f) for f in faces]
    assert len(n) == 7
    assert any(dot(cross(a, b), c) for a, b, c in combinations(n, 3))
    rays = []
    for a, b in combinations(n, 2):
        r = cross(a, b)
        if dot(r, r):
            for u in (r, mul(-1, r)):
                if all(dot(v, u) >= 0 for v in n):
                    rays.append(u)
    assert rays
    # Sum roughly normalized rays. Only the integer dot products matter.
    h = tuple(sum(S*r[k] // isqrt(dot(r, r)) for r in rays) for k in range(3))
    assert dot(h, h) and all(dot(v, h) > 0 and
        16*dot(v, h)**2 > H**4*dot(h, h) for v in n)
    return rays


def force(p, stars, weights, ppm):
    """Prove F_i . r > ppm/1e6 * B_i |r| on the support. No solver calls."""
    assert type(ppm) is int and 0 < ppm < 10**6
    forces = defaultdict(lambda: (0, 0, 0))
    mass = defaultdict(int)
    for (i, j), w in weights.items():
        assert i < j and type(w) is int and (i, j) in edges(stars[i])
        if not w:
            continue
        vec = mul(w, sub(p[j], p[i]))
        forces[i] = sub(forces[i], mul(-1, vec))
        forces[j] = sub(forces[j], vec)
        mass[i] += abs(w)
        mass[j] += abs(w)
    assert forces
    for i, vec in forces.items():
        for r in cone(p, stars[i]):
            d = dot(vec, r)
            assert d > 0 and (10**6*d)**2 > (ppm*mass[i]*H)**2*dot(r, r), i
    return sorted(forces)


# Bit 0 selects the lexicographically first edge. "whole" acts on every site.
CASES = {
    'A': dict(rings=4, centers=(25,), size=(29, 63, 35), offgrid=(6, 45),
              core={(45, 77): -1, (76, 77): 2}, ppm=87000,
              radius_ppm=2000, gain_ppm=22000,
              whole=[-30, 5, 2, 18, 95, -3, 0, 15, 0, -4, 1, -115, -55, 152],
              whole_ppm=63000,
              minimal={12288: [-1, 2],
                       11072: [11, -17, -5, -10, 26],
                       10843: [-37, 13, -44, 176, 25, -28, -186, 200],
                       11061: [-71, 31, 190, -240, -392, -70, -177, 537]},
              maximal=[8191, 10239, 11775, 12030, 12029, 11967, 12015, 12023,
                       12222, 12191, 12207, 12219]),
    'B': dict(rings=3, centers=(0, 6), size=(40, 89, 50), offgrid=(0, 13),
              core={(0, 4): 625, (0, 5): -1000, (0, 7): 466, (3, 4): -641,
                    (4, 5): -573, (5, 6): 934, (5, 12): 462, (6, 7): -450,
                    (6, 12): -776}, ppm=15000,
              radius_ppm=300, gain_ppm=5000,
              whole=[-3196, 18, 699, 1196, -1275, -932, 7690, -17, 2819, -17,
                     -1053, -928, 902, 2517, -5773, -4368, 93, 2, -9, -105, -1, 13, -2],
              whole_ppm=5000,
              minimal={64600: [625, -1000, 466, -641, -573, 934, 462, -450, -776],
                       60508: [49, 86, -65, 156, -76, -67, 439, -157, -263],
                       60781: [-140, 23, 41, -87, 309, 122, -37, -33, 756, -233, -451],
                       60761: [-252, 195, -153, 577, 222, -173, -154, 1034, -436, -627],
                       64873: [-342, 113, -269, 724, 295, -99, -87, 51, 1932, -547, -1143]},
              maximal=[8355839, 8372223, 8380415, 8386559, 8387583, 8388543,
                       8388599, 8388335, 8388559, 8388590, 8384491, 8384506, 8384251]),
}


def selected(bars, mask):
    return [e for k, e in enumerate(bars) if mask & (1 << k)]


def extended(patch, bars, mask):
    """Fix every edge outside the wheel(s) as well as those selected inside."""
    return sorted((set(edges(patch)) - set(bars)) | set(selected(bars, mask)))


def jobs(name, t, wheels):
    """label, normal constraints (triangles), constrained bars"""
    case = CASES[name]
    if name == 'A':
        for i, j in sorted(wheels[25]):
            faces = take(t, {i, j})
            assert len(faces) == 12
            yield f'edge {i}-{j}', faces, edges(faces)
    else:
        for i in case['centers']:
            faces = take(t, set(vertices(wheels[i])))
            assert (len(vertices(faces)), len(edges(faces)), len(faces)) == (29, 63, 35)
            yield f'wheel {i}', faces, edges(faces)
    bars = sorted(set.union(*(wheels[i] for i in case['centers'])))
    patch = take(t, set(vertices(bars)))
    for mask in case['maximal']:
        yield f'subset {mask}', patch, extended(patch, bars, mask)
