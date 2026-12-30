"""Exact replay of balanced strips: embedding by check.py, then the sign of J on every noncentral face.

python3 -S balance_check.py FILE...   (standard library; needs check.py, order.py, strip.py)
A face counts as reversed only if J < 0 at all three corners. J is affine on a face, so that is all of it.
"""
import json
import sys
from pathlib import Path

from check import Q, all_pairs, cross, dot, one, rat, realize, sub
from order import twist


def signs(X, D, B, move, h):
    w = twist(h)
    width = max(D)
    rows = []
    for f in B[1:]:
        p, q, r = (move(X[t], j) for t, j in f)
        n = cross(sub(q, p), sub(r, p))
        v = [dot(n, (-w * y, w * x, one)) for x, y, _ in (p, q, r)]
        assert all(a.lo > 0 or a.hi < 0 for a in v)
        # |n| = sqrt(3)/2 on every face, so sum(v)/6 is the signed projected area.
        kind = "-" if all(a.hi < 0 for a in v) else "+" if all(a.lo > 0 for a in v) else "m"
        mean = (v[0] + v[1] + v[2]) * rat(1, 6)
        assert mean.lo > 0 or mean.hi < 0
        rows.append((max(D[t] for t, _ in f) == width, kind, mean))
    return rows


def count(rows):
    kinds = [k for _, k, _ in rows]
    neg, pos = rat(0), rat(0)
    for _, _, m in rows:
        if m.hi < 0:
            neg = neg - m
        else:
            pos = pos + m
    share = neg * (neg + pos).inv()
    return (f"{len(rows)} faces, {kinds.count('-')} wholly reversed, {kinds.count('+')} wholly up, "
            f"{kinds.count('m')} mixed; reversed share of signed projected area {share.lo * 10**6 // Q / 10**6:.6f}")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    for path in map(Path, sys.argv[1:]):
        data = json.loads(path.read_text())
        X, D, B, move, h = realize(data)
        rows = signs(X, D, B, move, h)
        print(path.name, data["rings"], "rings, rise", "/".join(map(str, data["rise"])))
        print("  outer band:", count([r for r in rows if r[0]]))
        print("  all bands: ", count(rows), flush=True)
        all_pairs(X, B, move, h)
        print("  PASS", flush=True)
