"""Replay a proposed full or neighboring-fan exclusion with integer intervals."""

import argparse
from pathlib import Path

from long_free import (
    Q,
    rat,
    base_rows,
    base_faces,
    fans,
    json,
    locate,
    realize,
    rows,
    verify,
)


def inner(source, den):
    """Only reference the five-ring substrip of the indicated placement."""
    data = json.loads(source.read_text())
    assert data["rings"] == 5 and len(data["choices"]) >= len(base_rows) - 1
    data.pop("wings", None)
    data.pop("extra", None)
    data["choices"] = data["choices"][: len(base_rows) - 1]
    pts, block, move, _ = realize(data)
    assert block == base_faces and isinstance(den, int) and den >= 1
    return pts, locate(pts, move, (Q + den - 1) // den)


def split_domain(a, b, sign, lo, hi):
    """Test a outside the selected cells and b inside, covering both semicircles."""
    assert a != b and sign in (-1, 1) and 0 <= lo < hi <= 256
    (t,) = set(fans[a][:2]) & set(fans[b][:2])
    assert set(rows[t]) == {(a, 0), (b, 0)}
    skip = [(sign, lo, hi)]
    rest = [(-sign, 0, 256), (sign, 0, lo), (sign, hi, 256)]
    for s in (1, -1):
        for j in range(256):
            assert (
                sum(
                    any(k == s and u <= j < z for k, u, z in part)
                    for part in [skip, rest]
                )
                == 1
            )
    return t, skip, rest


def replay(point, item):
    a = item["center"]
    cert = item["certificate"]
    if "joint" not in item:
        print("excluded", a, verify(a, point, cert))
        return
    b, sign, lo, hi = item["joint"]
    t, skip, rest = split_domain(a, b, sign, lo, hi)
    if "radial" in item:
        far = item["radial"]
        assert lo == 0 and hi < far <= 256
        rest = [(s, far, 256) for s in (-1, 1)]
    first, second = cert
    ia = fans[a][:2].index(t)
    ib = fans[b][:2].index(t)
    assert first[0][ia][0][0] == second[0][ib][0][0]
    for v, c, exempt in ((a, first, skip), (b, second, rest)):
        print("restricted", v, t, verify(v, point, c, {t: exempt}))
    if "radial" in item:

        def radius(j):
            return rat(3 * j * j, (256 - j) ** 2 + j * j).root()

        # All allowed positions at a have radius at most radius(hi),
        # and every allowed position at b has radius at least radius(far).
        gap = radius(far) - radius(hi)
        assert gap.lo > 0
        print(
            "radial gap at least",
            gap.lo * 10**9 // Q,
            "/ 1000000000 on the common geometry",
        )
    print("incompatible neighbors", a, b)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("strip", type=Path)
    ap.add_argument("file", type=Path)
    args = ap.parse_args()
    item = json.loads(args.file.read_text())
    _, point = inner(args.strip, item["den"])
    replay(point, item)
