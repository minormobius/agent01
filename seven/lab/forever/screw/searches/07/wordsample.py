"""Eight disks with fixed bearing and prescribed crossings. Use --all or --tree for all 128 words."""

from argparse import ArgumentParser
from fractions import Fraction as Q
from itertools import product

from check import sub
from eight import cramer
from lengthsample import miss, pos
from motion import add, scale
from omit334 import E_PLUS
from omitsample import steps
from powersample import EPS, ETA, HIGH, N, disk
from ratesample import GRID
from sample334 import separate, sphere
from shut import Box, box
from slide334 import faces
from unit334 import frame
from word334 import DIRECTIONS, basis, power
from word334 import HIGH as TMAX
from word334 import LOW as TMIN

FIRST = ETA / 50_000_000_000


def program(word, systems, paired=True):
    # Force a four-step suffix in this finite test to exercise repeated T to L.
    table = steps()
    early = word[:3].translate(str.maketrans("01", "ES"))
    if paired:
        early = early.replace("ES", "PQ")
    late = word[3:].translate(str.maketrans("01", "LT"))
    t = Q(5)
    for letter in early:
        yield table[letter]
    for letter in late:
        k = int(letter == "T")
        a, b = systems[k]
        ideal = [round(x + t * y, 14) for x, y in zip(a, b, strict=True)]
        t = round((t + ideal[11]) / ideal[10], 14)
        assert TMIN < t < TMAX
        yield ideal, add(ideal, DIRECTIONS[k]), *table[letter][2:]


def height(x, h):
    # Vertical above the common reference centroid of ByC.
    a, b, c = (pos(x, k) for k in "ByC")
    u, v, z = cramer(
        sub(b, a),
        sub(c, a),
        (box(0), box(0), box(-1)),
        sub((box(0), -h * Q(2, 3), box(0)), a),
    )
    assert u.lo > 0 and v.lo > 0 and (u + v).hi < 1
    return z


def hit(x, y):
    t, u, v = cramer(
        sub(pos(x, "x"), pos(x, "j")),
        sub(pos(y, "N"), pos(y, "B")),
        sub(pos(y, "N"), pos(y, "x")),
        sub(pos(y, "N"), pos(x, "j")),
    )
    assert 0 < t.lo <= t.hi < 1 and u.lo > 0 and v.lo > 0 and (u + v).hi < 1


def check_extension(prefix, ancestors, x, h):
    hits = 0
    if ancestors:
        assert height(ancestors[-1], h).lo > height(x, h).hi
    for i, y in enumerate(ancestors):
        for f, g in product(faces, repeat=2):
            assert separate(y, x, f, g, GRID // 10**57), (prefix, i, f, g)
        miss(x, y)
        if i == len(ancestors) - 1 and prefix[-1] == "0":
            hit(y, x)
            hits += 1
        else:
            miss(y, x)
    return hits


def example(word, systems, ref, h, cache=None):
    assert len(word) == N - 1 and set(word) <= {"0", "1"}
    eps = [EPS * max(Q(1, N), Q(3, 2) ** (i + 1 - N)) for i in range(N)]
    u = list(scale(FIRST / (E_PLUS[10] - 1), E_PLUS))
    u[11] = eps[0] * FIRST / 10000
    family = []
    hits = 0
    # With no lookahead the exact input for an old prefix must match.
    online = cache is not None
    if not online:
        cache = {}

    def append(prefix, data):
        if prefix in cache:
            old, x = cache[prefix]
            assert old == data
            count = 0
        else:
            x = disk(ref, h, *data)
            count = check_extension(prefix, family, x, h)
            cache[prefix] = (data, x)
        family.append(x)
        return count

    lam, vB, vY = FIRST, Q(0), HIGH * ETA
    hits += append("", (tuple(u), lam, vB, vY, eps[0]))
    for i, (ideal, end, b0, b1, dy) in enumerate(
        program(word, systems, paired=not online)
    ):
        e = eps[i]
        w = add(scale(1 - e, ideal), scale(e, end))
        u = add(u, scale(lam, w))
        vB -= ETA * lam * ((1 - e) * b0 + e * b1)
        vY -= ETA * lam * dy
        lam *= w[10]
        hits += append(word[: i + 1], (u, lam, vB, vY, eps[i + 1]))
    assert len(family) == N
    if not online:
        assert hits == word.count("0")
    return hits


def run(words, tree):
    Box.scale = 10**50
    power.setup()
    systems = [
        [[round((z.lo + z.hi) / 2, 16) for z in col] for col in basis(k)]
        for k in (0, 1)
    ]
    Box.scale = 10**130
    h, ref = frame()
    s = box(ETA * Q("85.802726195994") + FIRST)
    c = (1 - s * s).sqrt()
    ref["N"] = ref["j"] = (box(0), -h * (1 + c), h * s)
    z = 2 * box(2).sqrt()
    ref["x"] = (box(0), -h * (3 + c + z * s) * Q(1, 3), h * (s - z * c) * Q(1, 3))
    ref["M"] = sphere(ref["A"], ref["z"], ref["j"], ref["M"])
    print("Shared sin(q)/eta", s.lo / ETA)
    count, hits = 0, 0
    cache = {} if tree else None
    for word in words:
        hits += example(word, systems, ref, h, cache)
        count += 1
        if count % 16 == 0:
            print(count, word, flush=True)
    if tree:
        assert (
            count == 2 ** (N - 1)
            and len(cache) == 2**N - 1
            and hits == 2 ** (N - 1) - 1
        )
        nodes, pairs = len(cache), sum(map(len, cache))
    else:
        nodes, pairs = N * count, N * (N - 1) // 2 * count
    print(
        count,
        "words,",
        nodes,
        "disks,",
        hits,
        "hits,",
        2 * pairs - hits,
        "plane misses.",
    )
    print(
        136 * nodes,
        "internal and",
        289 * pairs,
        "cross tests, gap > 1e-57.",
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    parser = ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--all", action="store_true", help="all words with early pairs")
    group.add_argument(
        "--tree", action="store_true", help="one tree with all words, without lookahead"
    )
    args = parser.parse_args()
    try:
        run(
            ("".join(w) for w in product("01", repeat=N - 1))
            if args.all or args.tree
            else ["0101010", "1010101"],
            args.tree,
        )
    finally:
        Box.scale = old
