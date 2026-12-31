# Cut the n-layer disk in two along a line through the middle: how long is the seam, and how big are the halves?   python3 seam.py
import collections, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lab'))
from disk import disk
def cut(n, k=1):
    V, T, r = disk(n); T = np.array(T); at = collections.defaultdict(list)
    for t, q in enumerate(T):
        for v in q: at[v].append(t)
    def fan(v):                                            # neighbours in order round a full corner
        nx = {}
        for t in at[v]:
            q = list(T[t]); i = q.index(v); nx.setdefault(q[(i + 1) % 3], []).append(q[(i + 2) % 3]); nx.setdefault(q[(i + 2) % 3], []).append(q[(i + 1) % 3])
        a = min(nx); o = [a, min(nx[a])]
        while len(o) < 7: o.append([w for w in nx[o[-1]] if w != o[-2]][0])
        return o
    def ray(a, b, s):                                      # straight on from a through b: three triangles on one side, four on the other, by turns
        p = [a, b]
        while r[p[-1]] < n: o = fan(p[-1]); i = o.index(p[-2]); s = -s; p.append(o[(i + s * 3) % 7])
        return p
    o = fan(0); P = ray(0, o[k % 7], 1); Q = ray(0, o[(k + 3) % 7], 1); seam = Q[::-1] + P[1:]; S = set(zip(seam, seam[1:])) | set(zip(seam[1:], seam)); ed = collections.defaultdict(list)
    for t, q in enumerate(T):
        for i in range(3): ed[frozenset((q[i], q[(i + 1) % 3]))].append(t)
    side = -np.ones(len(T), int); side[0] = 0; st = [0]
    while st:
        t = st.pop()
        for i in range(3):
            a, b = int(T[t][i]), int(T[t][(i + 1) % 3])
            if (a, b) in S: continue
            for u in ed[frozenset((a, b))]:
                if side[u] < 0: side[u] = 0; st.append(u)
    side[side < 0] = 1; return V, T, r, seam, side
if __name__ == '__main__':
    for n in range(2, 11):
        V, T, r, seam, side = cut(n); print(n, 'layers:', len(T), 'triangles, seam of', len(seam) - 1, 'edges, halves', (side == 0).sum(), (side == 1).sum())
