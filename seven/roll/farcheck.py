# Check of a sheet that far.cpp grew past its stopped corners: python3 -I farcheck.py [--quick] FAR.bin...
# Shares no code with far.cpp. The tiling is rebuilt here from the addresses alone (first the place on ring 1, then which child at every step; a corner with two
# parents is child 0 of the right one). Tested: every triangle is one of the tiling and every triangle of the tiling with its three corners there is there; every edge
# has one or two triangles; one piece without holes (Euler number 1); edge lengths; then, unless --quick, the whole-number proof of exact.py: a sheet
# with every edge exactly 1 and nothing crossing lies within 1e-30 of the numbers of the file once these have been improved to 100 digits.
import os, sys, struct, lzma
from collections import Counter, defaultdict
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))

def two(a): return len(a) > 1 and a[-1] == 0                                # a corner with two parents
def kids(a): return 3 if two(a) else 4
def norm(p, j): return right(p) + (0,) if j == kids(p) - 1 else p + (j,)     # the last child of p is the first of its right neighbour
def right(a):
    if len(a) == 1: return (a[0] % 7 + 1,)
    return norm(a[:-1], a[-1] + 1)
def left(a):
    if len(a) == 1: return ((a[0] + 5) % 7 + 1,)
    if two(a): p = left(a[:-1]); return norm(p, kids(p) - 2)
    return norm(a[:-1], a[-1] - 1)
def star(a):                                                                # the seven neighbours in order
    if a == (0,): return [(i,) for i in range(1, 8)]
    if len(a) == 1: up, more = [(0,)], []
    elif two(a): up, more = [left(a[:-1])], [a[:-1]]
    else: up, more = [a[:-1]], []
    return up + [left(a)] + [norm(a, j) for j in range(kids(a))] + [right(a)] + more

def read(path):
    b = (lzma.open if path.endswith('.xz') else open)(path, 'rb').read(); magic, V, F, ring = struct.unpack_from('<4i', b); assert magic == 0x31524146
    rec = np.frombuffer(b, np.dtype([('ring', '<i4'), ('a', 'S32'), ('x', '<f8', 3)]), V, 16); T = np.frombuffer(b, '<i4', 3 * F, 16 + V * rec.dtype.itemsize).reshape(-1, 3)
    return ring, rec['ring'], [tuple(ch - 48 for ch in a) for a in rec['a']], rec['x'], T

def check(path, quick):
    last, ring, addr, x, T = read(path); V = len(addr); num = {a: i for i, a in enumerate(addr)}; assert len(num) == V and addr[0] == (0,)
    assert all((0 if a == (0,) else len(a)) == r for a, r in zip(addr, ring)); stars = [star(a) for a in addr]; assert all(len(set(s)) == 7 for s in stars)
    want = set(); nb = [[num.get(b, -1) for b in s] for s in stars]
    for i, s in enumerate(nb):
        for k in range(7):
            j, l = s[k], s[(k + 1) % 7]
            if j >= 0 and l >= 0: want.add(tuple(sorted((i, j, l))))
    have = set(tuple(sorted(t)) for t in T.tolist()); assert len(have) == len(T) and have == want, "triangles are not those of the tiling"
    edges = Counter(e for a, b, c in have for e in ((a, b), (b, c), (a, c))); assert max(edges.values()) <= 2
    root = list(range(V))
    def find(i):
        while root[i] != i: root[i] = root[root[i]]; i = root[i]
        return i
    for a, b in edges: root[find(a)] = find(b)
    assert len({find(i) for i in range(V)}) == 1, "more than one piece"
    euler = V - len(edges) + len(have); full = [all(j >= 0 for j in s) for s in nb]; E = np.array(list(edges)); err = np.abs(np.linalg.norm(x[E[:, 0]] - x[E[:, 1]], axis=1) - 1).max(); r = np.linalg.norm(x - x[0], axis=1)
    print(f"{path}: {V} corners, {len(edges)} edges, {len(have)} triangles, Euler number {euler}, one piece, worst edge error {err:.1e}, radius {r.max():.2f}")
    print("  ring: corners there, stopped, share: " + "; ".join(f"{k}: {n}, {s}, {s / n:.3f}" for k in range(1, last + 1) for n, s in [(int((ring == k).sum()), sum(1 for i in np.where(ring == k)[0] if not full[i]))] if s))
    if euler != 1: print("  holes: the sheet goes round something")
    if quick: return
    from patch_exact import certify_lengths, certify_pairs
    order = sorted(range(V), key=lambda i: (ring[i], ring[i] > 1 and not two(addr[i]), addr[i])); at = {i: k for k, i in enumerate(order)}      # on each ring first the corners with two parents: no corner then hangs on a long chain
    prev = [sorted(at[j] for j in nb[i] if j >= 0 and at[j] < k) for k, i in enumerate(order)]; assert all(1 <= len(p) <= 3 for p in prev[1:])
    certify_pairs(certify_lengths([tuple(map(float, x[i])) for i in order], prev), [tuple(at[i] for i in t) for t in T.tolist()])
if __name__ == '__main__':
    sys.setrecursionlimit(10000); q = '--quick' in sys.argv
    for p in sys.argv[1:]:
        if p != '--quick': check(p, q)
