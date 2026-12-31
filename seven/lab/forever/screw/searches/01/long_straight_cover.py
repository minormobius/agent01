"""Widen the sharp path by full bands, keeping the two half-turns."""

from collections import Counter, defaultdict
from functools import cache
from pathlib import Path
import json
from long_straight_chain6 import (
    make,
    cases,
    axis,
    sub,
    dot,
    cross,
    norm2,
    scale,
    test_star,
    zero,
    Q,
    rat,
)
from check import add, G, choose, separate

here = Path(__file__).resolve().parent


def product(w, u):
    return w + (-u if w % 2 else u)


def inverse(w):
    return w if w % 2 else -w


def translate(w, label):
    t, u = label
    return t, product(w, u)


class Strip:
    def __init__(self, case):
        guides, i, j = cases[case]
        self.p = make(guides)
        assert len(test_star(self.p)) == 6
        self.i, self.j = i, j
        self.gen = {i: 1, j: -1}
        self.flank = {k: 1 + n for n, k in enumerate([i, j])}
        self.pos = [zero, self.p[(i + 1) % 7], self.p[(j + 1) % 7]]
        (mid,) = [
            k for k in range(7) if all((k - t) % 7 not in [0, 1, 6] for t in (i, j))
        ]
        self.pos.append(self.p[mid])
        self.middle = mid
        self.rows = [()] * 4
        self.faces = []
        self.front = []
        for k in range(7):
            if (k + 1) % 7 in self.gen:
                continue
            edge = self.spoke(k), self.spoke((k + 1) % 7)
            self.faces.append(((0, 0), *edge))
            if k not in self.gen:
                self.front.append(edge)
        self.bounds = [1, 4]

    def spoke(self, k):
        for t, s in self.gen.items():
            if k == t:
                return 0, s
            if k == (t + 1) % 7:
                return self.flank[t], 0
            if k == (t - 1) % 7:
                return self.flank[t], s
        assert k == self.middle
        return 3, 0

    @cache
    def point(self, label):
        t, w = label
        if not w:
            return self.pos[t]
        i = self.i if w > 0 else self.j
        x = self.point((t, product(1 if w > 0 else -1, w)))
        n = axis(self.p, i)
        return add(sub(self.p[i], x), scale(n, rat(2) * dot(n, x) * norm2(n).inv()))

    def audit_counts(self):
        degrees = Counter(t for f in self.faces for t, w in f)
        assert set(degrees) == set(range(len(self.rows)))
        assert all(degrees[t] == 7 for t in range(self.bounds[-2]))
        assert all(degrees[t] in (2, 3) for t in range(*self.bounds[-2:]))
        assert len(self.front) == self.bounds[-1] - self.bounds[-2]
        return degrees

    def band(self):
        deg = self.audit_counts()
        edges = defaultdict(list)
        for a, b in self.front:
            c = (len(self.rows), 0)
            self.rows.append((a, b))
            self.faces.append((a, b, c))
            for t, w in (a, b):
                edges[t].append(translate(inverse(w), c))
        self.front = []
        assert set(edges) == set(range(*self.bounds[-2:]))
        for t in sorted(edges):
            o = (t, 0)
            a, b = sorted(edges[t])
            if deg[t] == 2:
                u = len(self.rows), 0
                self.rows.append((o, a))
                self.faces.append((o, a, u))
                self.front.append((a, u))
                a = u
            x = len(self.rows), 0
            self.rows.append((o, a, b))
            self.faces.extend([(o, a, x), (o, x, b)])
            self.front.extend([(a, x), (x, b)])
        self.bounds.append(len(self.rows))
        self.audit_counts()

    def grow(self, patch):
        self.band()
        assert len(self.pos) + len(patch) == len(self.rows)
        for h in patch:
            if h is None:
                self.pos.append(None)
                continue
            parents = [self.point(a) for a in self.rows[len(self.pos)]]
            self.pos.append(choose(parents, h, 10**9))

    def stars(self, active, full):
        """Recover each full link at its own representative, with both word signs."""
        links = defaultdict(lambda: defaultdict(set))
        for f in active:
            for k, (t, w) in enumerate(f):
                a, b = [translate(inverse(w), f[(k + i) % 3]) for i in (1, 2)]
                assert a != b and (t, 0) not in (a, b)
                assert b not in links[t][a]
                links[t][a].add(b)
                links[t][b].add(a)
                u = norm2(sub(self.point(a), self.pos[t]))
                assert u.lo <= Q <= u.hi and u.hi - u.lo < 10**30
        counts = Counter()
        for t, link in links.items():
            assert all(1 <= len(v) <= 2 for v in link.values())
            if t not in full:
                continue
            assert len(link) == 7 and all(len(v) == 2 for v in link.values())
            path = [min(link)]
            path.append(min(link[path[0]]))
            for _ in range(6):
                (v,) = link[path[-1]] - {path[-2]}
                path.append(v)
            assert path[-1] == path[0] and len(set(path[:-1])) == 7
            rays = [sub(self.point(a), self.pos[t]) for a in path[:-1]]
            chords = test_star(rays)
            marks = [
                (i + 1) % 7
                for i in range(7)
                if tuple(sorted((i, (i + 2) % 7))) in chords
            ]
            assert len(chords) >= 6
            assert any((i - j) % 7 in (1, 3) for i in marks for j in marks)
            counts[len(chords), len(marks)] += 1
        return counts

    def check(self):
        self.audit_counts()
        assert all(x is not None for x in self.pos[: self.bounds[-2]])
        present = {t for t, x in enumerate(self.pos) if x is not None}
        active = [f for f in self.faces if all(t in present for t, w in f)]
        degrees = Counter(t for f in active for t, w in f)
        assert set(degrees) == present
        assert max(degrees.values()) == 7
        full = {t for t, d in degrees.items() if d == 7}
        assert set(range(self.bounds[-3] if len(self.bounds) > 2 else 1)) <= full
        self.census = self.stars(active, full)
        N = cross(axis(self.p, self.i), axis(self.p, self.j))
        N = scale(N, norm2(N).root().inv())
        if dot(N, sub(self.p[self.i], self.p[self.j])).hi < 0:
            N = sub(zero, N)
        step = dot(N, sub(self.p[self.i], self.p[self.j]))
        assert step.lo > 0
        projections = [dot(N, self.point(t)) for f in active for t in f]
        lo = min(a.lo for a in projections)
        hi = max(a.hi for a in projections)
        h = dot(N, self.p[self.i])
        pairs = Counter()

        @cache
        def grid(v):
            q = self.point(v)
            x = tuple((y.lo * G + Q // 2) // Q for y in q)
            for t, y in zip(x, q):
                assert (t - 1) * Q <= y.lo * G and y.hi * G <= (t + 1) * Q
            return x

        def boxes(k):
            out = []
            for f in active:
                F = {translate(k, t): grid(translate(k, t)) for t in f}
                assert len(F) == 3
                x, y, z = zip(*F.values())
                out.append(
                    (min(x) - 2, max(x), min(y) - 2, max(y), min(z) - 2, max(z), F)
                )
            return out

        source = boxes(0)

        def test(k):
            other = boxes(k)
            for j, (a, b, c, d, e, g, left) in enumerate(source):
                for A, B, C, D, E, H, right in (other if k else other[:j]):
                    if a > B or A > b or c > D or C > d or e > H or E > g:
                        continue
                    shared = sorted(left.keys() & right.keys())
                    assert len(shared) < 3
                    pairs[len(shared)] += 1
                    for mask in range(1 << len(shared)):
                        split = {v for i, v in enumerate(shared) if mask >> i & 1}
                        L = [x for v, x in left.items() if v not in split]
                        R = [
                            x for v, x in right.items() if v not in set(shared) - split
                        ]
                        assert separate(L, R), (k, list(left), list(right))

        limit = 0
        while (
            limit * step.lo <= hi - lo
            or limit * step.lo + h.lo <= 2 * hi
            or limit * step.lo + 2 * lo <= h.hi
        ):
            limit += 1
        for k in range(-2 * limit + 1, 2 * limit):
            if k >= 0 or k % 2:
                test(k)
        counts = (len(present), len(active), len(full), limit)
        print(
            "bounds",
            self.bounds,
            "vertices faces full limit",
            counts,
            "tests",
            dict(sorted(pairs.items())),
        )
        return counts


def run():
    guides = json.loads((here / "long_straight_cover.json").read_text())
    assert len(guides) == 2
    for c, patches in enumerate(guides):
        print("AB"[c])
        assert len(patches) == 4
        s = Strip(c)
        for p in patches[:-1]:
            assert None not in p
            s.grow(p)
        assert s.bounds == [1, 4, 11, 29, 76]
        assert s.check() == (76, 105, 29, [4, 6][c])
        s.grow(patches[-1])
        assert s.bounds[-1] == 199
        assert s.check() == [(174, 225, 51, 6), (170, 219, 49, 8)][c]
        print("chords and marks", sorted(s.census.items()))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    run()
