"""Test weighted coarea and path constants with exact powers on disconnected graphs."""

from fractions import Fraction as F
from itertools import combinations
from random import Random

# Two components, with a short chord and two possible routes around it.
vertices = range(8)
edges = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 0), (0, 2), (5, 6), (6, 7)]
adj = [{j for e in edges if i in e for j in e if j != i} for i in vertices]
degree = max(map(len, adj))
sets = [set(c) for n in range(1, 9) for c in combinations(vertices, n)]


def lengths(start, allowed=lambda i, j: True):
    d = {start: 0}
    todo = [start]
    for i in todo:
        j = d[i] + 1
        for k in adj[i]:
            if k not in d and allowed(k, j):
                d[k] = j
                todo.append(k)
    return d


dist = [lengths(i) for i in vertices]


def sharp(mu, E):
    def ratio(A):
        wall = sum(min(mu[x], mu[y]) for x, y in edges if (x in A) != (y in A))
        return sum(mu[x] for x in A) / (wall + sum(mu[x] for x in E & A))

    return max(map(ratio, sets))


def coarea(mu, E, f, H):
    vol = sum(x * y for x, y in zip(mu, f))
    exc = sum(mu[i] * f[i] for i in E)
    edge = sum(min(mu[x], mu[y]) * abs(f[x] - f[y]) for x, y in edges)
    assert vol <= H * (exc + edge)
    return vol, exc, edge


def check():
    rng = Random(405739)
    cases = skip = charged = 0
    for _ in range(64):
        # u = z^24. Test s0=1/8 and s=1 at the same kappa.
        z = [F(rng.randrange(2, 6), 5) for _ in vertices]
        u = [x**24 for x in z]
        mu = [x**3 for x in z]
        E = {rng.randrange(5), rng.randrange(5, 8)}
        H = max(sharp(u, E), sharp(mu, E))
        q = 1 + 1 / (24 * degree * H)  # exp(kappa/6)
        assert H * degree * (q**6 - 1) <= F(1, 2)
        for v in (mu, u):
            coarea(v, E, [F(rng.randrange(9), 4) for _ in vertices], H)
        for i, d in enumerate(dist):
            cases += 1
            f = [q ** (-6 * d[j]) if j in d else 0 for j in vertices]
            ex = E & d.keys()
            vol, exc, edge = coarea(mu, E, f, H)
            assert H * edge <= vol / 2 and vol <= 2 * H * exc
            # xi=kappa/6. Test the stronger lower endpoint rate for s0.
            L = sum(q ** (-d[j]) for j in ex)
            assert u[i] <= (2 * H * L) ** 8 * max(q ** (-40 * d[j]) * u[j] for j in ex)
            U = max(q ** (-2 * r) * u[j] for j, r in d.items())
            for j in adj[i]:
                Uj = max(q ** (-2 * r) * u[k] for k, r in dist[j].items())
                assert U / q**2 <= Uj <= U * q**2
            # Start with a=1. Reduce only to exercise the post-absorption
            # estimate on this finite example. Uniform a requires the proof.
            for a in [F(1), F(1, 8), F(1, 2**48)]:

                def threshold(r):
                    return a * z[i] ** 32 * q ** (3 * r)

                level = lengths(i, lambda y, r: u[y] >= threshold(r))
                g = [q ** (-6 * level[j]) if j in level else 0 for j in vertices]
                total, hit, _ = coarea(u, E, g, H)
                regular = extra = 0
                for x, y in edges:
                    if g[x] < g[y]:
                        x, y = y, x
                    if g[x] == g[y]:
                        continue
                    diff = min(u[x], u[y]) * (g[x] - g[y])
                    if y not in level or level[y] > level[x] + 1:
                        assert u[y] < threshold(level[x] + 1) and diff <= g[x] * u[y]
                        extra += diff
                        skip += 1
                    else:
                        regular += diff
                assert H * regular <= total / 2
                if H * extra <= u[i] / 4:
                    assert u[i] <= 4 * H * hit and E & level.keys()
                    charged += 1
                    break
            else:
                raise AssertionError("threshold too high")
    assert charged == cases and skip > 0
    print(2 * 64 * len(sets), "nonempty cut comparisons,", cases, "starts,", skip, "extra charges")


def rates():
    count = 0
    for i in range(1, 32):
        alpha = F(1, 2 * i + 1)
        for j in range(1, 32):
            delta = F(1, 10 * j)
            tau = alpha * delta / 10
            assert (
                max((delta + tau) * (1 - alpha), 2 * delta - (delta - tau) * (1 + alpha))
                < delta - tau
            )
            count += 1
    print(count, "pairs of two strict truncation inequalities")


if __name__ == "__main__":
    check()
    rates()
