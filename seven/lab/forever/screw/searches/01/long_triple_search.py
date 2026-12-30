"""Regenerate the three exclusion trees, then replay with integer intervals."""

import argparse
from functools import lru_cache
from itertools import product
from pathlib import Path

import numpy as np
from long_link import angular_cover, edges, search, tests
from long_triple import Q, boxes, exclude, fans, inner, json, path, source


def defer(i, rect):
    if i != 170:
        return
    # The only arc kept at 170 is negative. Its second rectangle is
    # the negative private semicircle. Count only private bisections.
    pos, splits = rect.path.split("-")
    if pos == "1":
        bits = "".join(str(int(k) - 2) for k in splits if k in "23")
        j = int(bits or "0", 2)
        n = 2**rect.rd
        if 7 * n <= 16 * j and 16 * (j + 1) <= 9 * n:
            return "defer"
    if rect.rd < 5:
        return "split"


def distant(x, point):
    triangles = np.array(
        [
            [[z.lo / Q for z in p] for p in tri]
            for choices in boxes(point)
            for tri in product(*choices)
        ]
    )

    @lru_cache(None)
    def test(side):
        U = edges(side) + x[70]
        V = side.flat[:, 1:] + x[70]
        B = np.stack(
            [
                np.broadcast_to(x[70], (len(U) * len(V), 3)),
                np.repeat(U, len(V), axis=0),
                np.tile(V, (len(U), 1)),
            ],
            1,
        )
        A = np.repeat(triangles, len(B), axis=0)
        B = np.tile(B, (len(triangles), 1, 1))
        it = tests(A, B)
        next(it)
        z = next(it)
        w = next(tests(B, A))
        return z[:, [0, 1, 3, 4]].max() < -1.0e-8 and w[:, [0, 1, 2, 4]].min() > 1.0e-8

    return lambda A, B: test(A)


def generate():
    pts, point = inner(source, 10**9)
    x = np.array([[a.lo / Q for a in p] for p in pts])
    cert = json.loads(path.read_text())
    out = {k: cert[k] for k in ("pair81", "pair130")}
    for v in [81, 130, 70]:
        front = {str(i): angular_cover(x, point, v, i) for i in fans[v][:2]}
        if v == 81:
            e = front["170"]
            e[2] = [
                [s, max(l, 7 if s == -1 else 0), h]
                for s, l, h in e[2]
                if s == 1 or h > 7
            ]
        if v == 130:
            front["170"][2] = [[-1, 0, 7]]
        r = search(
            x,
            v,
            front,
            defer=defer if v == 130 else None,
            remote=distant(x, point) if v == 70 else None,
        )
        if r is None:
            raise RuntimeError(f"unresolved at {v}")
        out[str(v)] = r
    out = json.loads(json.dumps(out))
    exclude(out)
    print("matches saved trees", out == cert)
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--output", type=Path)
    args = ap.parse_args()
    cert = generate()
    if args.output:
        with args.output.open("x") as f:
            json.dump(cert, f, separators=(",", ":"))
            f.write("\n")
