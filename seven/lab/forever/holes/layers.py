"""Build part of the endless sheet of README.md and test it for crossings: one copy of the piece for every word in two letters, up to a length. Floating point, an independent look.   python3 layers.py [length] [twist]   (numpy)"""
import itertools, json, os, sys
import numpy as np
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'piece.json'))); LEN = int(sys.argv[1]) if len(sys.argv) > 1 else 3; TW = float(sys.argv[2]) if len(sys.argv) > 2 else .02; P = np.array(D['points'], float) / D['Q']; T = D['faces']; cuts = D['cuts']; n = len(P); H = .2; pin = sum(cuts, [])
E = sorted({tuple(sorted(e)) for t in T for e in itertools.combinations(t, 2)}); link = {v: {t[(t.index(v) + 1) % 3]: t[(t.index(v) + 2) % 3] for t in T if v in t} for v in pin}


def left(c):
    """faces on the left of the cut c: they see its corners one storey on"""
    out = set()
    for i, v in enumerate(c):
        a = c[i + 1] if i < 2 else None; stop = c[i - 1] if i else None; w = a
        if a is None: w = c[i - 1]; back = {y: x for x, y in link[v].items()}
        while w is not None and w != stop:
            nx = link[v].get(w) if a is not None else back.get(w)
            if nx is None: break
            out.add(frozenset((v, w, nx))); w = nx
    return out


SL = [left(c) for c in cuts]; storey = {}                                  # (face, corner) -> which cut it is seen across, or None
for t in T:
    for v in t: storey[frozenset(t), v] = next((k for k in (0, 1) if v in cuts[k] and frozenset(t) in SL[k]), None)
edge = {}
for t in T:
    for a, b in itertools.combinations(t, 2):
        k = tuple(sorted((a, b))); s = (storey[frozenset(t), k[0]], storey[frozenset(t), k[1]])
        if k in edge and edge[k] != s: assert set(k) <= set(cuts[0]) or set(k) <= set(cuts[1])
        edge.setdefault(k, s)
def move(k, t, inv=False):
    """two increasing maps of (0, 1), close to the identity, with no common fixed point inside: two motions of a line, brought to (0, 1)"""
    x = np.tan(np.pi * (t - .5)); y = x + (-TW if inv else TW) if k == 0 else solve(x) if inv else x + TW * (.3 + np.sin(1.7 * np.arctan(x))); return np.arctan(y) / np.pi + .5
def solve(y):
    x = y
    for _ in range(80): x = y - TW * (.3 + np.sin(1.7 * np.arctan(x)))
    return x


def copy(t):
    """the piece at height t: cut corners straight up at t; the faces left of cut k see them at height move(k, t)"""
    q = [move(k, t) for k in (0, 1)]; X = P + [0, 0, H * t]; free = [v for v in range(n) if v not in pin]; ix = {v: i for i, v in enumerate(free)}; up = lambda v, s: P[v] + [0, 0, H * (t if s is None else q[s])]
    use = [(a, b, s) for (a, b), s in edge.items() if a in ix or b in ix]
    for _ in range(30):
        M = np.zeros((len(use), 3 * len(free))); r = np.zeros(len(use))
        for i, (a, b, s) in enumerate(use):
            A, B = X[a] if a in ix else up(a, s[0]), X[b] if b in ix else up(b, s[1]); d = A - B; r[i] = (d @ d - 1) / 2
            if a in ix: M[i, 3 * ix[a]:3 * ix[a] + 3] = d
            if b in ix: M[i, 3 * ix[b]:3 * ix[b] + 3] = -d
        if abs(r).max() < 1e-15: break
        X[free] -= np.linalg.lstsq(M, r, rcond=None)[0].reshape(-1, 3)
    return np.array([[X[v] if v in ix else up(v, storey[frozenset(f), v]) for v in f] for f in T])


words = {(): .37}                                                          # reduced words; the height of a word is the start height carried along it
for l in range(LEN):
    for w in [w for w in words if len(w) == l]:
        for k, i in itertools.product((0, 1), (False, True)):
            if not w or w[-1] != (k, not i): words[w + ((k, i),)] = float(move(k, words[w], i))
hs = np.array(list(words.values())); F = np.array([copy(t) for t in hs]); err = max(abs(np.linalg.norm(F[:, :, i] - F[:, :, j], axis=2) - 1).max() for i, j in ((0, 1), (1, 2), (0, 2))); print('%d copies, %d triangles, edges right to %.0e, heights %.3f to %.3f, closest two %.1e' % (len(hs), F.shape[0] * F.shape[1], err, H * hs.min(), H * hs.max(), H * np.diff(np.sort(hs)).min()))


def gap(A, B):
    """largest separation of triangle pairs over the 17 candidate directions"""
    a, b = np.roll(A, -1, 1) - A, np.roll(B, -1, 1) - B; na, nb = np.cross(a[:, 0], a[:, 1]), np.cross(b[:, 0], b[:, 1]); C = [na, nb] + [np.cross(a[:, i], b[:, j]) for i in range(3) for j in range(3)] + [np.cross(na, a[:, i]) for i in range(3)] + [np.cross(nb, b[:, i]) for i in range(3)]; best = np.full(len(A), -9.)
    for c in C:
        l = np.linalg.norm(c, axis=1); u = c / np.maximum(l, 1e-300)[:, None]; p, q = np.einsum('ijk,ik->ij', A, u), np.einsum('ijk,ik->ij', B, u); g = np.maximum(p.min(1) - q.max(1), q.min(1) - p.max(1)); best = np.where(l > 1e-12, np.maximum(best, g), best)
    return best


# corners that are the same point of the sheet: a face left of cut k at word w sees the cut corner of word w.k
name = {}
for m, w in enumerate(words):
    for i, f in enumerate(T):
        for v in f:
            s = storey[frozenset(f), v]; x = w if s is None else (w[:-1] if w and w[-1] == (s, True) else w + ((s, False),)); name[m, i, v] = (x, v)
keys = [(m, i) for m in range(len(hs)) for i in range(len(T))]; N = [{name[m, i, v] for v in T[i]} for m, i in keys]; G = F.reshape(-1, 3, 3); low = [1e9, 1e9]; hit = pairs = 0; lo, hi = G.min(1), G.max(1)
for i in range(len(G)):
    J = np.nonzero((lo[i + 1:] <= hi[i] + 1e-3).all(1) & (hi[i + 1:] >= lo[i] - 1e-3).all(1))[0] + i + 1
    if not len(J): continue
    g = gap(np.repeat(G[i:i + 1], len(J), 0), G[J]); sh = np.array([len(N[i] & N[j]) for j in J]); pairs += len(J); hit += (g[sh == 0] <= 1e-12).sum() + (g[sh > 0] < -1e-9).sum()
    if (sh == 0).any(): low[0] = min(low[0], g[sh == 0].min())
print('%d pairs of triangles that come close: %d crossings; least distance of two that share no corner %.1e' % (pairs, hit, low[0]))
