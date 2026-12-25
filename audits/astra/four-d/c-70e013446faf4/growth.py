"""Independent transition matrix, witness propagation and nine-ring model."""

from collections import Counter, defaultdict
from itertools import product
from fractions import Fraction as F
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-e587873ea4fc7"))
from lift import read, fans, short, audit  # noqa: E402

base = Path(sys.argv[1]) / "seven"
p = base / "papers/p21"
z = read(p / "frame.json")
m = read(p / "W.json")
t = F(71, 40)
D = {1: 3 + 6 / t + 3 / t**2 + 3 * t, 2: 5 + 5 / t + 2 / t**2 + 2 * t + t * t}
w = {
    1: [[1000, 1740, 2949], [5834, 6319, 3483]],
    2: [[1000] * 3, [6107, 4367, 2632], [6085, 4358, 2631]],
}


def arcs():
    # Join state PAIRS first and reconstruct all hidden private bits.
    for a, b in product(range(32), repeat=2):
        A, x, y, u, left = map(int, f"{a:05b}")
        B, Y, r, v, right = map(int, f"{b:05b}")
        if Y != y or A * B:
            continue
        d = 1 + B
        for middle in product(range(2), repeat=1 - B):
            seq = [u, left, *middle, v, right]
            earned = left * w[2][x + y][u + seq[2]]
            for j in range(2, len(seq) - 1):
                earned += seq[j] * w[1][y][seq[j - 1] + seq[j + 1]]
            for h in range(d + 1 if y else 1):
                ring = [x, *seq[1:], r] + [1] * h + [0] * (d - h)
                if y and sum(ring) < 5:
                    continue
                # For all active inward bits the order of those bits is immaterial.
                paired = sum(ring) == 5 and any(not (i or j) for i, j in zip(ring, ring[1:]))
                fine = D[d] if y and (h < d or not paired) else 0
                yield a, b, (earned - t * y * w[d][h][x + r]) / 100 + y - fine


def inequalities():
    data = list(arcs())
    assert len(data) == 482
    H = {
        int(k, 2): F(v)
        for k, v in (
            line.split()
            for line in (p / "spatial.txt").read_text().splitlines()
            if len(line.split()) == 2
            and len(line.split()[0]) == 5
            and set(line.split()[0]) <= {"0", "1"}
        )
    }
    slack = [c + H[i] - H[j] for i, j, c in data]
    assert len(H) == 32 and min(slack) == 0 and slack.count(0) == 45
    # Fresh potential from the min-plus transitive closure.
    M = [[F(0) if i == j else 10**8 for j in range(32)] for i in range(32)]
    for i, j, c in data:
        M[i][j] = min(M[i][j], c)
    for k in range(32):
        for i in range(32):
            for j in range(32):
                M[i][j] = min(M[i][j], M[i][k] + M[k][j])
    assert all(M[i][i] == 0 for i in range(32))
    assert {j: min(col) for j, col in enumerate(zip(*M))} == H
    s = t - F(1, 10)
    bounds = [
        F(17415, 6319) * (s / t) ** 3,
        (F("174.15") - 7 / t - 21 / t**2) / (F("63.19") * (1 + 1 / (10 * s) + t / (10 * s * s))),
    ]
    print(
        len(data),
        "arcs, tight",
        slack.count(0),
        "least strict slack",
        min(c for c in slack if c),
        "prefactors",
        *bounds,
    )
    assert min(bounds) > F(9, 4)


def propagation():
    partial = []
    for a in product([0, 1], repeat=5):
        if all(a):
            continue
        # An interior escape cannot border a finite site on either side.
        if any(a[k] and (not a[k - 1] or not a[k + 1]) for k in range(1, 4)):
            continue
        steps = 6 - 2 * (a[0] + a[4])
        assert not any(sum(b) == 1 for b in product([-1, 1], repeat=steps))
        partial.append("".join(map(str, a)))
    pats = []
    for i, j in product([0, 1], repeat=2):
        shared = [1, i, j, 1]
        if not all(
            any(
                "00" in (str(a) + u + str(b)) and (str(a) + u + str(b)).count("0") == 2
                for u in ["00", "01", "10", "11"]
            )
            for a, b in zip(shared, shared[1:])
        ):
            continue
        pats.append((i, j))
        if i * j:
            # Both bars to the same child vertical. Endpoints must differ by one.
            assert all(abs(x - y) != 1 for x, y in product([-1, 1], repeat=2))
        else:
            # Reflect to fixed B2. In half units h2=-1 and h4=1.
            assert not any(abs(h + 1) == 2 and abs(h - 1) == 1 for h in range(-4, 5))
    print("partial masks", partial, "possible inner shared bits", pats)


rules = dict(S="T", T="V.U..X...u.u...u.u...u.v", U="X", V="W..u", W="V.Y", X="V.U.v", Y="V.v")
types = dict(S="AAAAA", T="AABAABAABAABAA", U="AB", V="AAB", W="AAB", X="AABA", Y="ABA")


def word(dic, key):
    st = dic[key.upper()]
    return st if key.isupper() else st[::-1].swapcase() if dic is rules else st[::-1]


def disk():
    # Radial types, unrelated to the arity of an assigned tree.
    rings = [[0], list(range(1, 8))]
    tri = [(0, j, 1 + j % 7) for j in rings[1]]
    deg = {j: 1 for j in rings[1]}
    live = {0}
    todo = {1: "S"}
    regions = set()
    for h in range(1, 10):
        layer = rings[-1]
        starts = {}
        outer = []
        nxt = layer[-1] + 1
        for i, j in enumerate(layer):
            starts[j] = nxt
            tri.append((j, layer[i - 1], nxt))
            deg[nxt] = 2
            for a in range(1, 4 - deg[j]):
                deg[nxt + a] = 1
            outer.extend(range(nxt, nxt + 4 - deg[j]))
            nxt += 4 - deg[j]
        for i, j in enumerate(layer):
            chain = list(range(starts[j], starts[j] + 4 - deg[j])) + [
                starts[layer[(i + 1) % len(layer)]]
            ]
            tri.extend((j, a, b) for a, b in zip(chain, chain[1:]))
        next_run = {}
        for init, letter in todo.items():
            regions.add(letter)
            last = init + len(word(types, letter))
            assert "".join("AB"[deg[j] - 1] for j in range(init, last)) == word(types, letter)
            live.update(range(init, last))
            k = starts[init] + 1
            for ch in word(rules, letter):
                if ch == ".":
                    k += 1
                else:
                    assert k not in next_run
                    next_run[k] = ch
                    k += len(word(types, ch))
            assert k == starts[last - 1] + 4 - deg[last - 1]
        rings.append(outer)
        todo = next_run
    L = fans(tri)
    opp = defaultdict(set)
    for f in tri:
        for j, v in enumerate(f):
            opp[frozenset([f[j - 1], f[j - 2]])].add(v)
    dist = {i: n for n, row in enumerate(rings) for i in row}

    def area(i):
        area = {i, *L[i]}
        for j, k in zip(L[i], L[i][1:] + L[i][:1]):
            area.update(opp[frozenset([j, k])])
        assert len(area) == 15
        return area

    def score(i):
        return len(set(L[i]) & live)

    caps = Counter()
    for layer in rings[1:8]:
        for i in layer:
            C = area(i)
            cost = sum(t ** (dist[i] - dist[j]) for j in C)
            assert cost <= D[deg[i]]
            caps[deg[i], cost] += 1
    tested = set()
    for layer in rings[:7]:
        for i in set(layer) & live:
            assert score(i) >= 5 and max(score(j) for j in area(i) & live) >= 6
            tested.add(i)
    for s in [-1, 1]:
        for n, row in enumerate(short(L, {}, s, 8, (0, 3, 2))):
            inds = {v[0] for v, w in row}
            assert len(inds) == len(row) and inds <= set(rings[n])
            assert not n or not (inds & live)
        assert len(inds) == 1597
    print("capacities", sorted(caps.items()), "tested", len(tested), "rules", sorted(regions))
    print(
        "active counts", [len(live & set(r)) for r in rings[:9]], "quiet per orientation", len(inds)
    )
    assert {x.upper() for x in regions} == set(types)
    assert len(live & set(rings[8])) == 542
    L = fans(z["T"])
    A = set(map(int, m["U"]))
    first = L[130]
    while first[0] != 214:
        first = first[1:] + first[:1]
    assert [int(i in A) for i in first] == [1] * 5 + [0, 0]
    inner = set(first) | {130}
    second = set.union(*(set(L[i]) for i in first)) - inner
    assert len(second) == 21 and None not in second
    assert {j for j in second if set(L[j]) & inner <= A} == second & A and len(second & A) == 14
    print("active D130 neighbors", first[:5], "active ring two", len(second & A))


def rate():
    alphabet = "UVWXY"
    M = [[rules[i].upper().count(j) for j in alphabet] for i in alphabet]
    assert M == [
        [0, 0, 0, 1, 0],
        [1, 0, 1, 0, 0],
        [0, 1, 0, 0, 1],
        [1, 2, 0, 0, 0],
        [0, 2, 0, 0, 0],
    ]
    signs = []
    for q in (F("1.882269"), F("1.882270")):
        a = (q * q - 1) / 2
        v = [1, a, q * a - 1, q, 2 * a / q]
        assert min(v) > 0
        res = [sum(i * j for i, j in zip(row, v)) - q * x for row, x in zip(M, v)]
        assert all(not r for i, r in enumerate(res) if i != 2)
        signs.append(res[2])
    assert signs[0] * signs[1] < 0
    print("renewal residual", *signs)


if __name__ == "__main__":
    propagation()
    inequalities()
    rate()
    disk()
    audit(base, z, m)
