"""Exhaustive local refit check. Closed intervals with outward rounding on a fixed grid."""

from math import isqrt
from collections import Counter

S = 10**24


class I:
    __slots__ = "a", "b"

    def __init__(self, a, b):
        self.a = a
        self.b = b

    def __neg__(p):
        return I(-p.b, -p.a)

    def __add__(p, q):
        return I(p.a + q.a, p.b + q.b)

    def __sub__(p, q):
        return I(p.a - q.b, p.b - q.a)

    def __mul__(p, q):
        z = p.a * q.a, p.a * q.b, p.b * q.a, p.b * q.b
        return I(min(z) // S, -(-max(z) // S))

    def inv(p):
        assert p.a > 0
        return I(S * S // p.b, -(-S * S // p.a))

    def root(p):
        assert p.b >= 0
        return I(isqrt(max(0, p.a) * S), isqrt(p.b * S) + 1)


one = I(S, S)
two = one + one
half = two.inv()


def add(p, q):
    return tuple(x + y for x, y in zip(p, q))


def sub(p, q):
    return tuple(x - y for x, y in zip(p, q))


def mul(p, a):
    return tuple(x * a for x in p)


def dot(p, q):
    x, y, z = p
    a, b, c = q
    return x * a + y * b + z * c


def cross(p, q):
    a, b, c = p
    x, y, z = q
    return b * z - c * y, c * x - a * z, a * y - b * x


def pierce(q, r):
    a, b, c = r
    n = cross(sub(b, a), sub(c, a))
    s = [dot(sub(p, a), n) for p in q]
    for j in range(3):
        if not (s[j].a > 0 > s[j - 1].b or s[j].b < 0 < s[j - 1].a):
            continue
        p = q[j]
        d = sub(q[j - 1], p)
        x, y, z = [sub(v, p) for v in r]
        m = dot(d, cross(x, y))
        if m.a <= 0 <= m.b:
            continue
        w = dot(d, cross(y, z))
        if m.a > 0 and w.a > 0 and dot(d, cross(z, x)).a > 0:
            return True
        if m.b < 0 and w.b < 0 and dot(d, cross(z, x)).b < 0:
            return True
    return False


def check(z, fans, verbose=False, original=False, metric=False, *, refit=False):
    """For the previous frame, use only disk faces as collision witnesses.

    For the refit, test all terminal tips and all fixed faces. A miss by
    the proximity filter can only leave a case unresolved.
    """
    assert not refit or (not original and not metric)
    T = z["T"]
    H = z["Q"]
    total = Counter()
    proved = []

    def box(A):
        return [tuple(I(v * S // H - 1, v * S // H + 2) for v in p) for p in A]

    X = box(z["X"])
    U = box(z["V"])
    if original:
        X = X[:1294] + [X[0], X[0]]
        T = T[:1725]
    fixed = [tuple(X[v] for v in f) for f in T]

    def trial(i):
        if original:
            start, stop = fans[i][0], fans[i][-1]
            a = 1294
            b = 1295 if len(fans[i]) == 5 else stop
            loose = [a] if b == stop else [a, b]
            s = start
            w = stop
            t = [[i, a, start]] + ([[i, stop, b]] if b != stop else []) + [[i, b, a]]
            l = a
            g = b
            free = len(loose) == 2
        else:
            a, b = fans[i][0], fans[i][-1]
            loose = [v for v in (a, b) if (refit or v >= 1802) and len(fans[v]) == 2]
            assert len(loose) in (1, 2)
            l = loose[0]
            g = b if l == a else a
            s = next(j for j in fans[l] if j != i)
            t = [f for f in T if any(v in loose for v in f)] + [[i, b, a]]
            free = len(loose) == 2
            if free:
                w = next(j for j in fans[g] if j != i)
        if free:
            assert w not in loose and s not in loose
            base = mul(add(X[i], X[w]), half)
            e = sub(X[w], X[i])
            unit = [one, I(0, 0), I(0, 0)]
            if max(abs(e[0].a), abs(e[0].b)) > 8 * S // 10:
                unit = [I(0, 0), one, I(0, 0)]
            perp = cross(e, unit)
            v = mul(perp, (half * (one + half) * dot(perp, perp).inv()).root())
            d = cross(e, v)
        part = sub(X[s], X[i])

        def near(f):
            return (
                sum((sum(z["X"][v][k] for v in f) - 3 * z["X"][i][k]) ** 2 for k in range(3))
                < 25 * H**2
            )

        if refit:
            ids = [j for j, f in enumerate(T) if all(v not in loose for v in f) and near(f)]
        else:
            ids = [j for j, f in enumerate(T[:1725]) if near(f)]
        cache = []
        stat = Counter()

        def bad(x, dep):
            P = [tuple(x.get(j, X[j]) for j in f) for f in t]
            for f, (p, q, r) in zip(t, P):
                N = cross(sub(q, p), sub(r, p))
                if not metric and any(
                    dot(N, U[j]).b < 0 for j in f if (j not in loose if refit else j < 1294)
                ):
                    return "normal"
            if original and free and not metric:
                # In one turn, relative to a given ray there is no negative followed by a positive.
                cycle = fans[i] + [g, l]
                for k in (0, len(fans[i]) - 1, 1, 2, 3):
                    ref = cross(U[i], sub(X[cycle[k]], X[i]))
                    neg = False
                    for j in cycle[k + 1 :] + cycle[:k]:
                        q = dot(ref, sub(x.get(j, X[j]), X[i]))
                        if neg and q.a > 0:
                            return "winding"
                        if q.b < 0:
                            neg = True

            def hit(k, h):
                return pierce(P[k], fixed[h]) or pierce(fixed[h], P[k])

            if dep < 3 and free:
                return
            if any(hit(k, h) for k, h in cache):
                return "collision"
            if dep < 6 and free:
                return
            for k in range(len(t) - 1, -1, -1):
                for h in ids:
                    if hit(k, h):
                        cache.insert(0, (k, h))
                        return "collision"

        def rec(lo, hi, sign, depth, branch):
            if free:
                u = I(lo, hi)
                r = u * u
                if lo <= 0 <= hi:
                    r.a = 0
                h = (one + r).inv()
                y = add(base, mul(add(mul(v, one - r), mul(d, two * u)), h if sign == 1 else -h))
            else:
                y = X[g]
            b0 = sub(y, X[i])
            c = dot(part, b0)
            num = one + two * c
            if num.b < 0:
                stat["distance"] += 1
                return True
            bot = two * (one + c) * (one - c * c)
            if bot.a > 0:
                m = add(X[i], mul(add(part, b0), (two * (one + c)).inv()))
                r = mul(cross(part, b0), (num * bot.inv()).root())
                P = add(m, r) if branch == 1 else sub(m, r)
                reason = bad({l: P, g: y}, depth)
                if reason:
                    stat[reason] += 1
                    return True
            if not free or depth >= 26:
                if verbose:
                    print("unresolved", i, lo / S, hi / S, sign, branch, flush=True)
                return False
            mid = (lo + hi) // 2
            return rec(lo, mid, sign, depth + 1, branch) and rec(mid, hi, sign, depth + 1, branch)

        yes = all(
            rec(-S, S, sign, 0, branch)
            for sign in ([1, -1] if free else [1])
            for branch in (1, -1)
        )
        if verbose:
            print(i, len(loose), yes, stat, cache, flush=True)
        if yes:
            proved.append(i)
        total[len(loose), yes] += 1

    for i in range(232, 617):
        if metric and len(fans[i]) != 6 and i != 616:
            continue
        if len(fans[i]) in ((5, 6) if original else (7,)):
            trial(i)
    print("Sites by number of movable tips and successful exclusion", dict(total))
    if metric:
        print("Pure geometric exclusions", proved)
    return total, proved


if __name__ == "__main__":
    import audit as au

    z = au.load("before")
    check(z, au.surface(1294, z["T"][:1725])[0], True, True)
