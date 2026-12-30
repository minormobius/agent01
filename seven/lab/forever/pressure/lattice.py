"""No surface on the face-centred cubic lattice has a corner that can move outwards.  See README.md.
Surface: unit triangles between nearest lattice points, seven round every corner, no crossing and no point used twice. Motion: keeps all edges to first order, n.V >= 0 at every
face corner; it may differ on different unrolled copies of a corner. The search completes corners one after another round a first corner, in every possible way, on the unrolled
surface. A branch ends when no star fits, or when a certificate shows that the first corner stands still. A certificate is one number for each edge and one number >= 0 for each
face corner; it is proposed in floating point and verified in whole numbers.   python3 lattice.py [star 0-3 | all | control]   (numpy, scipy)"""
import itertools, json, os, sys, time
from fractions import Fraction as Fr
from math import lcm
import numpy as np, scipy.sparse as sp
from scipy.optimize import linprog

STEPS = [d for d in itertools.product((-1, 0, 1), repeat=3) if sum(map(abs, d)) == 2]; dot = lambda a, b: sum(x * y for x, y in zip(a, b)); add = lambda a, b: tuple(x + y for x, y in zip(a, b)); sub = lambda a, b: tuple(x - y for x, y in zip(a, b))
cross = lambda a, b: (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]); NEXT = {d: [e for e in STEPS if dot(d, e) == 1] for d in STEPS}       # length of a step is sqrt 2; product 1 means 60 degrees


def walks(p):
    if len(p) == 7: return [tuple(p)] if p[0] in NEXT[p[-1]] else []
    return [w for e in NEXT[p[-1]] if e not in p for w in walks(p + [e])]


ALL = [w for d in STEPS for w in walks([d])]                                # every star as a cyclic list of directions, from each start and in both senses
FROM = {}
for w in ALL: FROM.setdefault(w[0], []).append(w)
fans = lambda w: frozenset(frozenset((w[i], w[(i + 1) % 7])) for i in range(7)); STARS = {}
for w in ALL: STARS.setdefault(fans(w), w)
FITS = {}


def fits(tri):
    """can these triangles at one point belong to one star"""
    k = frozenset(tri)
    if k not in FITS: FITS[k] = any(k <= s for s in STARS)
    return FITS[k]


def certificate(P, T):
    """True if verified: corner 0 stands still in every outward motion. False if the programme finds a motion"""
    n = len(P); E = sorted({(min(a, b), max(a, b)) for t in T for a, b in itertools.combinations(t, 2)}); col = []
    for a, b in E: d = sub(P[b], P[a]); col.append([(3 * b + k, d[k]) for k in range(3) if d[k]] + [(3 * a + k, -d[k]) for k in range(3) if d[k]])
    goal = [0] * (3 * n)
    for t in T:
        N = cross(sub(P[t[1]], P[t[0]]), sub(P[t[2]], P[t[0]]))
        for v in t:
            col.append([(3 * v + k, N[k]) for k in range(3) if N[k]])
            if v == 0:
                for k in range(3): goal[k] -= N[k]
    I, J, X = zip(*[(i, j, x) for j, c in enumerate(col) for i, x in c]); A = sp.csc_matrix((X, (I, J)), (3 * n, len(col))); m = len(E); z = linprog(np.r_[np.zeros(m), np.ones(len(col) - m)], A_eq=A, b_eq=goal, bounds=[(None, None)] * m + [(0, None)] * (len(col) - m), method='highs')
    if z.status == 2: return False
    if z.status: raise SystemExit('FAILED: programme stopped')
    use = [j for j in range(len(col)) if abs(z.x[j]) > 1e-9]
    for size in (60, 3000):
        q = [Fr(float(z.x[j])).limit_denominator(size) for j in use]; s = [Fr(0)] * (3 * n)
        for j, x in zip(use, q):
            for i, y in col[j]: s[i] += x * y
        if s == goal and all(x >= 0 for j, x in zip(use, q) if j >= m): return True
    row = sorted({i for j in use for i, _ in col[j]}); M = [[Fr(0)] * len(use) + [Fr(goal[i])] for i in row]; at = {i: k for k, i in enumerate(row)}         # exact elimination on the columns in use
    for c, j in enumerate(use):
        for i, y in col[j]: M[at[i]][c] = Fr(y)
    piv = []; r = 0
    for c in range(len(use)):
        p = next((k for k in range(r, len(M)) if M[k][c]), None)
        if p is None: continue
        M[r], M[p] = M[p], M[r]; y = M[r][c]; M[r] = [x / y for x in M[r]]
        for k in range(len(M)):
            if k != r and M[k][c]: y = M[k][c]; M[k] = [a - y * b if b else a for a, b in zip(M[k], M[r])]
        piv.append(c); r += 1
    if any(M[k][-1] for k in range(r, len(M))) or any(goal[i] for i in range(3 * n) if i not in at) or any(M[k][-1] < 0 for k, c in enumerate(piv) if use[c] >= m): raise SystemExit('FAILED: no exact certificate')
    return True


def options(v, P, T, at):
    """all ways to complete corner v, given the faces it has"""
    nx = {}
    for t in T:
        if v in t: j = t.index(v); nx[t[(j + 1) % 3]] = t[(j + 2) % 3]
    path = [x for x in nx if x not in nx.values()]; assert len(path) == 1
    while path[-1] in nx: path.append(nx[path[-1]])
    d = [sub(P[x], P[v]) for x in path]; out = []; k = len(d)
    for w in FROM[d[0]]:
        if list(w[:k]) != d: continue
        P2 = P + [add(P[v], x) for x in w[k:]]; ids = path + list(range(len(P), len(P2))); new = [(v, ids[i], ids[(i + 1) % 7]) for i in range(k - 1, 7)]; a2 = {}
        for t in new:
            for x in t: a2.setdefault(P2[x], set(at.get(P2[x], ()))).add(frozenset(sub(P2[y], P2[x]) for y in t if y != x))
        if all(fits(x) for x in a2.values()): out.append((P2, T + new, a2))
    return out


def search(w, tally, prune=True, only=None):
    """complete all corners within two steps of the first one. True if some branch gets through"""
    P = [(0, 0, 0)] + list(w); T = [(0, 1 + i, 1 + (i + 1) % 7) for i in range(7)]; at = {}
    for t in T:
        for x in t: at.setdefault(P[x], set()).add(frozenset(sub(P[y], P[x]) for y in t if y != x))

    def go(P, T, at, done):
        he = {(t[i], t[(i + 1) % 3]) for t in T for i in range(3)}; assert len(he) == 3 * len(T)
        near = {b for a, b in he if a == 0} | {a for a, b in he if b == 0}; todo = [v for v in sorted(near) if v not in done] or [v for v in sorted({b for a, b in he if a in near} - near - {0}) if v not in done]
        if not todo: tally['through'] += 1; return True
        best = None
        for v in todo:
            o = options(v, P, T, at)
            if only is not None: o = [x for x in o if all(s <= only.get(p, s) for p, s in x[2].items())]
            if best is None or len(o) < len(best[1]): best = v, o
            if len(o) < 2: break
        v, o = best; tally['corners'] += 1; tally['depth'] = max(tally['depth'], len(done))
        if not o: tally['no star fits'] += 1
        for P2, T2, a2 in o:
            if prune and certificate(P2, T2): tally['certificates'] += 1; continue
            b = dict(at); b.update(a2)
            if go(P2, T2, b, done | {v}): return True
        return False
    return go(P, T, at, {0})


def classes():
    """one star of each kind up to the 48 symmetries of the lattice and reversal; reversing, or reflecting, only swaps the two sides, and V to -V swaps them back"""
    sym = [(p, s) for p in itertools.permutations(range(3)) for s in itertools.product((1, -1), repeat=3)]; seen = set(); out = []
    for f, w in sorted(STARS.items(), key=lambda x: x[1]):
        if f in seen: continue
        out.append(w)
        for p, s in sym: seen.add(fans([tuple(s[k] * d[p[k]] for k in range(3)) for d in w]))
    return out


if __name__ == '__main__':
    C = classes(); job = sys.argv[1] if len(sys.argv) > 1 else 'all'; new = lambda: {k: 0 for k in ('corners', 'certificates', 'no star fits', 'depth', 'through')}
    if len(STARS) != 120 or len(C) != 4: raise SystemExit('FAILED: list of stars')
    if job == 'control':
        for i, w in enumerate(C):                                          # without the motion test the search must get through: the surfaces exist
            t = new(); ok = search(w, t, prune=False); print('control, star %d: without the motion test a surface patch %s' % (i, 'exists' if ok else 'is missing')); ok or sys.exit('FAILED')
        d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'screw', 'searches', '02', 'patch.json'))); T = [tuple(t) for t in d['faces']]; cnt = {}
        for t in T:
            for v in t: cnt.setdefault(v, set()).update(t)
        o = max(cnt, key=lambda v: sum(sum(x in t for t in T) == 7 for x in cnt[v])); s = lambda v: 0 if v == o else o if v == 0 else v; P = [tuple(d['points'][s(v)]) for v in range(len(d['points']))]
        P = [tuple(x / d['Q'] for x in p) for p in P]; ok = certificate(P, [tuple(s(v) for v in t) for t in T]); print('control, movable patch of thread 02: %s' % ('wrongly blocked' if ok else 'found movable')); print('PASS') if not ok else sys.exit('FAILED')
        sys.exit()
    for i in range(4) if job == 'all' else [int(job)]:
        t = new(); t0 = time.time(); ok = search(C[i], t); print('star %d: %d corners completed in all, %d branches end with an exact certificate, %d because no star fits, at most %d corners deep, %s, %.0f s' % (i, t['corners'], t['certificates'], t['no star fits'], t['depth'], 'SOME GET THROUGH' if ok else 'none gets through', time.time() - t0), flush=True)
        if ok: sys.exit('FAILED')
    print('PASS')
