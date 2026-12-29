"""Finite algebra checks for gap_flow.md. Use Python 3.11+ with assertions."""

from fractions import Fraction as Q
from itertools import permutations
from random import Random


def exchange():
    # One move is a permutation with inverse, restricted to the sample.
    # Off the positive set the weight is zero. Involutions, fixed labels
    # and collisions of moves on a pair are included.
    mu = (0, 2, 7, 4, 1, 13)
    tests = 0
    for move in permutations(range(6)):
        inverse = tuple(move.index(i) for i in range(6))
        edges = {tuple(sorted((x, y))) for x, y in enumerate(move) if x != y}
        for mask in range(0, 64, 2):
            subset = {i for i in range(6) if mask >> i & 1}
            cut = sum(min(mu[i], mu[j]) for i, j in edges if (i in subset) != (j in subset))
            forward = sum(min(mu[i], mu[move[i]]) * (move[i]-2) for i in subset)
            reverse = sum(min(mu[i], mu[inverse[i]]) * (i-2) for i in subset)
            assert abs(forward - reverse) <= 2*3*cut
            tests += 1
    print("Finite exchanges", tests)


def cuts():
    rng = Random(379045)
    levels = weights = 0
    for trial in range(32):
        n = 8
        edges = {(i, i+1) for i in range(n-1)}
        edges |= {(i, j) for i in range(n) for j in range(i+2, n) if rng.randrange(6) == 0}
        b = max(sum(i in edge for edge in edges) for i in range(n))
        exc = {trial % n, (trial+3) % n}
        mu = [rng.randrange(1, 11) for _ in range(n)]
        step = [[n]*n for i in range(n)]
        for i, j in edges:
            step[i][j] = step[j][i] = 1
        for k in range(n):
            step[k][k] = 0
            for i in range(n):
                for j in range(n):
                    step[i][j] = min(step[i][j], step[i][k] + step[k][j])
        capacities = {}
        H = Q(1)
        for mask in range(1 << n):
            a = {i for i in range(n) if mask >> i & 1}
            out = sum(min(mu[i], mu[j]) for i, j in edges if (i in a) != (j in a))
            cap = out + sum(mu[i] for i in exc & a)
            mass = sum(mu[i] for i in a)
            if mass:
                H = max(H, Q(mass, cap))
            capacities[mask] = (mass, cap)
            levels += 1

        # r = exp(kappa/6). Use exact fractions for all three exponents.
        r = 1 + 1/(48*H*b)
        assert H*b*(r**6 - 1) <= Q(1, 2)
        U = [max(mu[y]/r**(2*d) for y, d in enumerate(row)) for row in step]
        for x, row in enumerate(step):
            assert all(U[y] == mu[y] for y, d in enumerate(row) if mu[y] == U[x]*r**(2*d))
            for f in ([r**(-6*d) for d in row],
                      [r**(-2*d)/U[y] for y, d in enumerate(row)]):
                assert all(max(f[i], f[j]) <= r**6*min(f[i], f[j]) for i, j in edges)
                mass = sum(m*v for m, v in zip(mu, f))
                paid = sum(mu[i]*f[i] for i in exc)
                loss = sum(min(mu[i], mu[j])*abs(f[i]-f[j]) for i, j in edges)
                total = bound = prev = 0
                for h in sorted(set(f)):
                    mask = sum(1 << i for i, v in enumerate(f) if v >= h)
                    num, cap = capacities[mask]
                    total += (h-prev)*num
                    bound += (h-prev)*cap
                    prev = h
                assert total == mass and bound == paid + loss
                assert mass <= H*bound and H*loss <= mass/2 and mass <= 2*H*paid
                weights += 1
            L = sum(r**(-3*row[i]) for i in exc)
            assert mu[x] <= 2*H*L*max(mu[i]*r**(-3*row[i]) for i in exc)
    print("Finite subsets", levels, "weighted inequalities", weights)


def paths():
    rng = Random(379046)
    count = skips = 0
    for _ in range(128):
        n = 10
        graph = [set() for i in range(n)]
        for i in range(n):
            for j in range(i+1, n):
                if j == i+1 or rng.randrange(8) == 0:
                    graph[i].add(j)
                    graph[j].add(i)
        roots = [Q(rng.randrange(1, 13), 12) for i in graph]
        u = [v**3 for v in roots]
        b = max(map(len, graph))
        # r = exp(kappa/2). All thresholds are rational.
        for x in range(n):
            for r in (Q(6, 5), Q(2)):
                for a in (Q(1, 32), Q(1, 2), Q(1)):
                    def threshold(i):
                        return a*roots[x]**4*r**i
                    levels = {x: 0}
                    queue = [x]
                    for y in queue:
                        k = levels[y] + 1
                        for z in graph[y]:
                            if z not in levels and u[z] >= threshold(k):
                                levels[z] = k
                                queue.append(z)
                    for y, j in levels.items():
                        assert u[y] >= threshold(j)
                        if j:
                            assert any(levels.get(z) == j-1 for z in graph[y])
                    extra = 0
                    for y, j in levels.items():
                        for z in graph[y]:
                            if levels.get(z, n+1) > j+1:
                                assert u[z] < threshold(j+1)
                                extra += min(u[y], u[z])*r**(-2*j)
                                skips += 1
                    upper = b*sum(r**(-2*j)*sum(v for v in u if v < threshold(j+1))
                                  for j in set(levels.values()))
                    assert extra <= upper
                    count += 1
    print("Admissible path tests", count, "skipped edges", skips)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    exchange()
    cuts()
    paths()
