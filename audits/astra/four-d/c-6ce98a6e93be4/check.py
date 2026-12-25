"""Pass extracted checks.zip root, then the supplementary certificate directory."""

from fractions import Fraction as F
from math import comb, isqrt
from itertools import combinations
from pathlib import Path
import sys
from anchor import Q, anchored, cross, dot, edges, fans, frame, grow, normals, read, sub


def face():
    # 22/7 > pi, e > 2.718, h < .867
    pi = F(22, 7)
    A = F(867, 1000 * 4096)
    dr = F(".99") * (1 - 2 * pi / 7 - F(".023")) * F(".2479") - 3 * (1 + A) / 4096 - 4 * pi * A
    assert dr > F(".016")
    curvature = (F(5, 7) + 2 * F(".974")) * pi * 2 / F("2.718") ** 2
    assert curvature < F("2.27")
    print(
        "tail reserve, chord constant floor in millionths", int(dr * 10**6), int(curvature * 10**6)
    )
    for co, lower, u, cap, bound in [
        ([1092121, 29148, 1189325, 1635479, 710167], 2479, 2485, 955, 20),
        ([1013000, 100000, 1107000, 1557000, 705000], 2485, 2500, 952, 400),
    ]:
        a, b, c, f, g = [F(x, 10**6) for x in co]
        assert max(a, abs(a - c)) < F("1.1")
        assert 3 * b + 3 * c + 4 * f + 6 * g < 20 and a / 4 + 20 * A * A < 2
        mx = 0
        for r in [0, 1]:
            # Recover the Bernstein coordinates from low to high powers.
            p = [0, a * r, 0, b - c * r, f, 0, -g]
            for k in range(7):
                v = F(p[k], comb(6, k))
                assert 0 <= v <= F(cap, 1000)
                mx = max(mx, v)
                for j in range(k, 7):
                    p[j] -= v * comb(6, k) * comb(6 - k, j - k) * (-1) ** (j - k)
            assert not any(p)
        loss = F("2.27") * F(u - lower, lower) ** 2
        assert loss * 10**6 < bound
        print(
            lower, u, "Bernstein max", mx, "chord loss upper in billionths", 1 + int(loss * 10**9)
        )


def certify(z):
    g = 10**80
    x = [tuple(t * g // Q for t in row) for row in z["X"]]
    ns = normals(x, z["T"])
    E = edges(z["T"])
    cache = {}

    def rays(i):
        if i not in cache:
            N = ns[i]
            assert len(N) <= 7
            H = tuple(map(sum, zip(*N)))
            R = []
            peak = 0
            for a, b in combinations(N, 2):
                d = cross(a, b)
                sq = dot(d, d)
                assert sq * 10**16 > g**8
                vals = [dot(v, d) for v in N]
                peak = max(peak, max(map(abs, vals)))
                for sign in (1, -1):
                    if min(sign * v for v in vals) * 10**24 >= -(g**6):
                        R.append((tuple(sign * v for v in d), sq))
            assert peak * 10**8 > g**6 and R
            cache[i] = (R, H, isqrt(dot(H, H)) + 1)
        return cache[i]

    def check(r, available, groups):
        total = 0
        for members, q, flow in groups:
            assert 0 < q <= 10**9 and members
            for i in members:
                available.remove(i)
            den = g * 10**16
            row = {i: [0, 0, 0] for i in [*members, r]}
            seen = set()
            for i, j, a in flow:
                assert (i, j) in E and (i, j) not in seen and abs(a) <= 10**22
                seen.add((i, j))
                for u, v in [(i, j), (j, i)]:
                    b = row.setdefault(u, [0, 0, 0])
                    for k, t in enumerate(sub(x[v], x[u])):
                        b[k] += a * t
            for i, val in row.items():
                R, H, m = rays(i)
                V = tuple((a * den if i in members else 0) + b * m for a, b in zip(H, val))
                assert dot(V, V) < (den * m * 10**8) ** 2
                req = (10 * q * (i == r) + 1) * m * den
                for ray, square in R:
                    v = dot(ray, V)
                    assert v > 0 and (v * 10**10) ** 2 > square * req**2
            t = isqrt(isqrt(q * 10**23))
            assert t**4 <= q * 10**23 < (t + 1) ** 4
            total += t
        assert total > 100010000
        return total

    return check


face()
base = Path(sys.argv[1]) / "seven"
p = base / "papers/p18"
for tag, roots, far in [("C", [87, 257], 55), ("D", [287, 611], 126)]:
    z = frame(base, tag)
    L = fans(z["T"][:2240])
    for root in roots:
        data = read(p / (tag + str(root) + ".json"))
        U = anchored(z, data)
        for direction in [1, -1] if root == 87 else [1]:
            levels = list(grow(L, root, data["p"], direction, 6))
            print(
                tag,
                root,
                direction,
                "levels",
                list(map(len, levels)),
                "moving",
                list(map(lambda row: len(row & U.keys()), levels)),
            )
            if root == 87:
                assert levels[1] == {51, 29} and len(set.union(*levels[1:5])) == 54
                assert not set.union(*levels[1:6]) & U.keys()
                hit = sorted(levels[6] & U.keys())
                assert hit == [250, 252, 408, 409, 411, 412, 413]
                assert all(dot(U[i], U[i]) > dot(U[87], U[87]) + 2 * 10**80 for i in hit)
    cert = certify(z)
    rows = read(p / (tag + "proof.json"))
    book = {(i, j): gs for i, j, gs in rows}
    assert len(book) == len(rows)
    costs = []
    full = 0
    tried = 0
    for i in L:
        if None in L[i]:
            continue
        for j in L[i]:
            a, b = (list(grow(L, i, j, s, 5)) for s in (-1, 1))
            tried += 2
            if len(a[4]) == 34 or len(b[4]) == 34:
                assert a[4] == b[4]
                n = sum(len(x[5]) == 89 for x in (a, b))
                grp = book.pop((i, j))
                if grp:
                    costs.append(cert(i, a[4], grp))
                else:
                    assert not n
                full += n
    assert not book and full == 252
    print(
        tag,
        "trials, pairs, certified, min 1e-8, full fifth",
        tried,
        len(rows),
        len(costs),
        min(costs),
        full,
    )
    r, slot, h, gs = read(Path(sys.argv[2]) / (tag + "far" + str(far) + ".json"))
    sets = [list(grow(L, r, slot, s, h))[h] for s in [1, -1]]
    print(
        tag,
        r,
        slot,
        h,
        "sizes, joint bound in 1e-8",
        list(map(len, sets)),
        cert(r, set.intersection(*sets), gs),
    )
