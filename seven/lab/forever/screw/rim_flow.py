"""Constant checks and finite cross-checks for the infinite flow in credit.md."""

from check import Q, one, rat, two
from thin_tips import half, zero

r5 = rat(5).root()
rho = (rat(3) - r5) * half


def equal(x, y):
    # Consistency check only. The identities follow algebraically from sqrt(5)^2=5.
    e = x - y
    assert -(10**65) < e.lo <= 0 <= e.hi < 10**65


def check():
    assert 0 < rho.lo <= rho.hi < Q // 2
    equal(two * rho, rat(3) - r5)
    equal(rho * rho, rat(3) * rho - one)

    def D(n):
        y = two * rho
        for _ in range(n):
            y = y * rho
        return y

    equal(D(1), rat(7) - rat(3) * r5)
    equal(D(2), rat(18) - rat(8) * r5)
    # n=0, n=1 at a W, n=1 at an E.
    equal(two + (one - two * rho), r5)
    equal(rat(3) + two * (one - rho) - two, r5)
    equal(rat(4) - D(1) - (one - two * rho) - two * (one - rho), r5)
    assert (one - half * D(1)).lo > 0
    # One rim period per two steps along one side.
    word = "BA"
    before, inside = 1, 1
    for n in range(1, 12):
        N = len(word)
        A = word.count("A")
        assert word.count("B") == before and 2 * A >= N
        inside += N
        nxt = "".join("BA" if w == "B" else "BAA" for w in word)
        assert len(nxt) == 3 * N - before
        equal(rat(N + len(nxt)) - r5 * rat(inside), D(n))
        if n >= 2:
            assert n != 2 or word == "BABAA"
            p = D(n) * rat(1, len(nxt) - N)
            incoming = D(n - 1) * rat(1, A)
            assert 0 < p.lo <= p.hi < Q
            if n >= 3:
                assert incoming.hi * N < 2 * Q
            totals = [zero]
            discrepancy = [0]
            for i, k in enumerate(word):
                if k == "B":
                    inc = r5 - one + p
                else:
                    a = incoming if n >= 3 else (zero if i == 1 else half * D(1))
                    inc = r5 - rat(3) - a + two * p
                totals.append(totals[-1] + inc)
                discrepancy.append(discrepancy[-1] + (N if k == "B" else 0) - before)
            equal(totals[-1], zero)
            assert max(discrepancy) - min(discrepancy) == N - 1
            width = max(t.hi for t in totals) - min(t.lo for t in totals)
            assert width < 2 * Q
            if n == 2:
                assert width < 177 * Q // 100
            print(
                "rim",
                n,
                "period",
                N,
                "side current bounded by",
                (width * 10**6 + 2 * Q - 1) // (2 * Q),
                "millionths",
            )
        before, word = N, nxt


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
