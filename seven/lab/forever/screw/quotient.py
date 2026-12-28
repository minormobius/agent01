"""Finite implications in quotient.md. Run using Python 3.10 or later."""

from itertools import product


def turns(direction, other):
    # Four copy indices with two entry levels per copy in fixed order.
    # Each pair of levels is contiguous among entries. Exits are
    # inserted in reverse index order on each returning family.
    entries = [("f", i) for i in range(4)]
    together = [p for i in range(4) for p in (("f", i), ("g", i))]
    for swap in (False, True):
        base = (
            [("g" if k == "f" else "f", i) for k, i in together] if swap else together
        )

        def insert(w, stage):
            if stage == 8:
                yield w
                return
            side = stage // 4
            if side and not other:
                yield w
                return
            i = 3 - stage % 4
            d = (direction, other)[side]
            key = "uv"[side]
            face = "fg"[side]
            # Reversed exit order. Equal-index comparison is uniform.
            lo = 0 if i == 3 else w.index((key, i + 1)) + 1
            for j in range(lo, len(w) + 1):
                if (j > w.index((face, i))) != (d == 1):
                    continue
                yield from insert(w[:j] + [(key, i)] + w[j:], stage + 1)

        for w in insert(base, 0):
            ok = True
            for _, i in entries:
                a, b = sorted((w.index(("f", i)), w.index(("u", i))))
                for j in range(4):
                    if j == i:
                        continue
                    r = a < w.index(("g", j)) < b
                    s = bool(other) and a < w.index(("v", j)) < b
                    if r != s:
                        ok = False
            if ok:
                yield w


def check():
    n = 0
    for d, e in product((-1, 1), (-1, 0, 1)):
        count = 0
        for w in turns(d, e):
            count += 1
            assert d == e
            assert max(w.index((k, 2)) for k in "uv") < min(
                w.index((k, 1)) for k in "uv"
            )
        assert bool(count) == (d == e)
        n += count
    print(n, "compatible turn orders. No mixed or opposite turns.")
    for m in (5, 7):
        assert [k for k in range(2, m + 1) if m % k == 0] == [m]
    for d in (5, 7):
        degree = [5, 5, 7, d, 7]
        assert [i for i in range(5) if degree[i] == degree[(i + 1) % 5] == 5] == [0]
    print("PASS. Link lengths and the unique distinguished sector.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
