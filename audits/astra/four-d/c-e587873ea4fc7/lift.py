"""Develop the lifts and saturate reachable word classes by bitset propagation."""

from collections import Counter, deque, defaultdict
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-6ce98a6e93be4"))
from anchor import anchored, fans, frame, read, edges, dot, Q, sub, cross, normals  # noqa: E402,F401

start = (130, 573, 2)


def labels(base, z, tag="D"):
    strips = read(
        base
        / "lab/refit/bridges/complete"
        / ("side_6b" if tag == "D" else "side_6")
        / "strips.json"
    )["strips"]
    seen = {}
    n = 1625
    for a, row in enumerate(strips, 1):
        for i in (n, n + 1):
            for j in range(n + 2, i + 3):
                seen[i, j] = a
                seen[j, i] = -a
        n += row[-1]
    assert n == (2157 if tag == "D" else 2175)
    used = set()
    for t in z["T"]:
        w = ()
        for i in range(3):
            e = t[i - 1], t[i]
            used.add(e)
            w = step(w, seen.get(e, 0))
        assert not w
    assert seen.keys() <= (used | {(j, i) for i, j in used})
    return seen


def step(w, a):
    if not a:
        return w
    return w[:-1] if w and w[-1] == -a else w + (a,)


def develop(L, r, cuts):
    q = [r]
    W = {r: ()}
    for i in q:
        for j in L[i]:
            if j is None or j not in L:
                continue
            w = step(W[i], cuts.get((i, j), 0))
            if j not in W:
                W[j] = w
                q.append(j)
            if W[j] != w:
                return None
    return W


def moves(L, cuts, sign, state):
    i, p, m = state
    offset = L[i].index(p)
    # Scan neighbors, reading child type from the angular difference.
    for b, j in enumerate(L[i]):
        k = (sign * (b - offset)) % 7
        if j is not None and 3 <= k < m + 3:
            yield (j, i, 2 if k == m + 2 else 3), cuts.get((i, j), 0)


def short(L, cuts, s, n, root=start):
    layer = [(root, ())]
    yield layer
    for _ in range(n):
        layer = [(b, step(w, a)) for t, w in layer for b, a in moves(L, cuts, s, t)]
        yield layer


def cycle(L, cuts, s, goal):
    # Discover return words, without the owner's paths.
    found = {}
    q = deque([(goal, 0, 0)])
    seen = set()
    while q:
        t, letter, d = q.popleft()
        if t == goal and letter:
            found.setdefault(letter, d)
        if (t, letter) in seen or d == 15:
            continue
        seen.add((t, letter))
        for v, b in moves(L, cuts, s, t):
            if not (letter and b):
                q.append((v, b or letter, d + 1))
    return found


def bit(a):
    return 1 << (abs(a) * 2 - (a < 0))


def saturate(L, cuts, W, s):
    # Bit 0 for empty, bits 1..144 for singletons, higher for long endings.
    current = {start: 1}
    done = defaultdict(int)
    q = deque([start])
    count = 0
    forbidden = {i: bit(w[0]) if w else 1 for i, w in W.items()}
    while q:
        t = q.popleft()
        here = current[t] ^ done[t]
        if not here:
            continue
        done[t] |= here
        for v, b in moves(L, cuts, s, t):
            count += here.bit_count()
            if b:
                neg = bit(-b)
                assert not (here & (neg | (neg << 144)))
                bits = (bit(b) if here & 1 else 0) | ((bit(b) << 144) if here >> 1 else 0)
            else:
                bits = here
            assert not (bits & forbidden.get(v[0], 0))
            old = current.get(v, 0)
            if bits | old != old:
                current[v] = bits | old
                if done[v] == old:
                    q.append(v)
    assert current == done
    return sum(v.bit_count() for v in done.values()), count


def audit(base, z, motion):
    W = anchored(z, motion)
    L = fans(z["T"])
    cuts = labels(base, z)
    words = develop({i: L[i] for i in W}, 130, cuts)
    assert words and set(words) == set(W)
    assert max(map(len, words.values())) == 1 and words[1965] == words[1966] == (-49,)
    print("supported words", sorted(Counter(words.values()).items()))
    missed = set()
    for s, goal, expect in [
        (1, (81, 47, 2), {42: 15, -72: 15}),
        (-1, (124, 43, 3), {-28: 12, -11: 13}),
    ]:
        rings = list(short(L, cuts, s, 7))
        assert (goal, ()) in rings[5]
        loops = cycle(L, cuts, s, goal)
        assert all(loops[x] <= expect[x] for x in expect)
        print(
            s, "two loops", sorted((x, loops[x]) for x in expect), "levels", list(map(len, rings))
        )
        for t, w in rings[5]:
            i, p, m = t
            if len(list(moves(L, cuts, s, t))) < m:
                missed.add(i)
        for h, ring in enumerate(rings[1:], 1):
            assert len(set((v[0], w) for v, w in ring)) == len(ring)
            hits = [(v[0], w) for v, w in ring if v[0] in W]
            assert all(words[i] != w for i, w in hits)
            if h <= 6 and hits:
                print(h, "unlifted hits", sorted(hits))
        print("states and transitions", *saturate(L, cuts, words, s))
    print("distinct parents missing a sixth slot", len(missed))
    return missed


if __name__ == "__main__":
    base = Path(sys.argv[1]) / "seven"
    z = frame(base, "D")
    audit(base, z, read(base / "papers/p19/D130.json"))
