"""Certify that several fillings of one open star may follow each other in ANY order along the strip.

python3 -S swap_check.py STRIP.json LETTERS.txt [MAX_LETTERS]
At every index i the star (v,i) of the strip is closed by a filling chosen freely from the alphabet.
The new vertices at index i belong to that fan alone, so fans at different indices share frame vertices
only, and a sequence embeds iff every ordered pair of letters clears at every nonzero offset.
Each letter used everywhere goes through check.all_pairs, which also covers letter against frame.
"""
import contextlib
import io
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "balanced"))
from check import Q, all_pairs, reconstruct, separate
from strip import build, extend, shifted


def load(strip, letters):
    data = json.loads(Path(strip).read_text())
    rows = Path(letters).read_text().split("\n")
    v, n, m = map(int, rows[0].split())
    words = []
    for a in range(n):
        choice = []
        for row in rows[1 + a * m : 1 + (a + 1) * m]:
            _, kind, *x = row.split()
            choice.append(int(x[0]) if kind == "s" else [round(float(t) * data["grid"]) for t in x])
        words.append({**data, "extra": [v], "choices": data["choices"] + choice})
    return data["rings"], v, words


def fans_clear(F, G, new, move, h):
    """Fan F at index 0 against fan G at every d != 0."""
    def corners(X, d):
        return [(shifted(f, d), [tuple(y.grid() for y in move(X[t], j + d)) for t, j in f]) for f in new]
    A = corners(F, 0)
    span = [p[2].lo for X in (F, G) for f in new for t, j in f for p in [move(X[t], j)]]
    top = [p[2].hi for X in (F, G) for f in new for t, j in f for p in [move(X[t], j)]]
    last = (max(top) - min(span)) // h.lo + 1
    tests = 0
    for d in range(-last, last + 1):
        if d == 0:
            continue
        for g, q in corners(G, d):
            for f, p in A:
                if any(min(x[k] for x in p) - 1 > max(x[k] for x in q) + 1 or min(x[k] for x in q) - 1 > max(x[k] for x in p) + 1 for k in range(3)):
                    continue
                both = sorted(set(f) & set(g))
                assert len(both) < 3
                tests += 1
                for mask in range(1 << len(both)):
                    drop = {w for k, w in enumerate(both) if mask >> k & 1}
                    a = [x for w, x in zip(f, p) if w not in drop]
                    c = [x for w, x in zip(g, q) if w not in set(both) - drop]
                    assert separate(a, c), (f, g, d)
    return tests


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    k, v, words = load(*sys.argv[1:3])
    words = words[: int(sys.argv[3]) if len(sys.argv) > 3 else 2]
    block, parents = extend(k, [v])
    n0 = len(build(k)[1])
    # file every face of the fan under the index of its own star
    new = [shifted(f, -next(j for t, j in f if t == v)) for f in block if any(t >= n0 for t, _ in f)]
    # the labels of one fan at index 0 and at index d never coincide on a new vertex
    own = [(t, j) for f in new for t, j in f if t >= n0]
    assert len({t for t, _ in own}) == len(set(own))
    X = []
    for a, w in enumerate(words):
        P, _, _, move, h = reconstruct(w, block, parents)
        with contextlib.redirect_stdout(io.StringIO()):
            all_pairs(P, block, move, h)
        X.append(P)
        print("letter", a, "alone: PASS", flush=True)
    far = []
    for a in range(len(X)):
        for b in range(len(X)):
            if a != b:
                t = fans_clear(X[a], X[b], new, move, h)
                if a < b:
                    far.append(max(sum((p.lo / Q - q.lo / Q) ** 2 for p, q in zip(s, r)) ** 0.5 for s, r in zip(X[a], X[b])))
    print(f"star {v} on {sys.argv[1]}, rise {words[0]['rise']}: {len(X)} letters, all ordered pairs clear at every offset; "
          f"letters differ by {min(far):.3f} to {max(far):.3f} at some vertex. PASS")
