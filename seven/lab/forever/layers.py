"""Which collapsed seven-corners let a second copy lie next to them out of order?

    python layers.py

The link of a corner is a closed walk of seven arcs. In the limit it may run along an arc several times. Cancelling turn-backs leaves a
simple loop of 7, 5 or 3 arcs. This lists all walks on such a loop with up to two extra arms (inside or outside, any order round a
vertex), then all ways to draw two disjoint simple closed curves A and B along the same walk, close to it. Drawing is combinatorial:
on every arc the strands have an order, and at every vertex the strands must join up without crossing.
For each arc of the walk: is B to the left of A? "Mixed" means that the answer is not the same seven times.
Arcs that overlap only in part are not covered. No geometry enters: a drawing listed here need not exist with 60 degree arcs.
"""
import itertools
from collections import defaultdict

def graphs():   # (name, rotation: vertex -> neighbours counterclockwise). The loop runs 0,1,..,n-1 counterclockwise, so inside is on the left
    for n in (5, 3):
        ring = {i: [(i + 1) % n, 'in', (i - 1) % n, 'out'] for i in range(n)}
        def make(arms):   # arms: list of (vertex, side, new vertex); later ones may hang on earlier ones
            rot = {i: [[(i + 1) % n], [], [(i - 1) % n], []] for i in range(n)}; tree = {}
            for v, side, x in arms:
                if v in rot: rot[v][1 if side == 'in' else 3].append(x)
                else: tree[v].append(x)
                tree[x] = [v]
            out = {v: sum(r, []) for v, r in rot.items()}; out.update(tree); return out
        yield '%d-loop' % n, n, make([])
        for s in ('in', 'out'):
            yield '%d-loop, arm %s' % (n, s), n, make([(0, s, 'x')])
            if n == 3:
                yield '3-loop, long arm %s' % s, n, make([(0, s, 'x'), ('x', '', 'y')])
                for r in ('in', 'out'):
                    for v in (0, 1): yield '3-loop, arms %s and %s at %s' % (s, r, 'one vertex' if v == 0 else 'two vertices'), n, make([(0, s, 'x'), (v, r, 'y')])

def walks(rot, n):   # closed walks of 7 steps, once round the loop, that use every arc; up to where they start
    seen = set(); edges = {frozenset((v, w)) for v in rot for w in rot[v]}
    def go(w, turn):
        if len(w) == 8:
            if w[0] == w[7] and turn == n and {frozenset(p) for p in zip(w, w[1:])} == edges:
                c = tuple(w[:7]); k = min(tuple(map(str, c[i:] + c[:i])) for i in range(7))
                if k not in seen: seen.add(k); yield c
            return
        for x in rot[w[-1]]:
            v = w[-1]; d = 0
            if isinstance(v, int) and isinstance(x, int): d = 1 if x == (v + 1) % n else -1
            yield from go(w + [x], turn + d)
    for v in rot: yield from go([v], 0)

def layers(word, rot, curves):   # orders of the strands (curve, step) on every arc, seen along the arc from its first to its second end, left to right
    at = defaultdict(list)
    for c in curves:
        for i in range(7): at[frozenset((word[i], word[(i + 1) % 7]))].append((c, i))
    E = sorted(at, key=lambda e: -len(at[e])); end = {e: tuple(sorted(e, key=str)) for e in E}
    def fits(v, order):   # strands meeting v, counterclockwise; the two halves of a passage must not cross another passage
        around = []
        for x in rot[v]:
            e = frozenset((v, x)); s = order[e]; around += [(q, e) for q in (reversed(s) if end[e][0] == v else s)]   # looking out from v, counterclockwise is right to left
        stack = []
        for (c, i), e in around:
            # a passage at v joins step i (arriving) with step i+1 (leaving)
            arrive = word[(i + 1) % 7] == v; key = (c, i if arrive else (i - 1) % 7)
            if stack and stack[-1] == key: stack.pop()
            else: stack.append(key)
        return not stack   # non-crossing, on a circle, exactly when everything cancels
    def go(k, order):
        if k == len(E): yield dict(order); return
        e = E[k]
        for p in choices(e, at[e]):
            order[e] = p; done = set(E[:k + 1])
            if all(fits(v, order) for v in e if all(frozenset((v, x)) in done for x in rot[v])): yield from go(k + 1, order)
        order.pop(e, None)
    choices = lambda e, s: itertools.permutations(s)
    return go, at, E, end, fits

def pairs(word, rot):
    go, at, E, end, _ = layers(word, rot, 'A'); single = [dict(o) for o in go(0, {})]
    go2, at2, E2, end2, fits = layers(word, rot, 'AB')
    def shuffles(a, b):
        for pos in itertools.combinations(range(len(a) + len(b)), len(a)):
            s = set(pos); i, j = iter(a), iter(b); yield tuple(next(i) if k in s else next(j) for k in range(len(a) + len(b)))
    for a in single:
        for b in single:
            def rec(k, order):
                if k == len(E2): yield dict(order); return
                e = E2[k]
                for p in shuffles(a[e], [('B', i) for _, i in b[e]]):
                    order[e] = p; done = set(E2[:k + 1])
                    if all(fits(v, order) for v in e if all(frozenset((v, x)) in done for x in rot[v])): yield from rec(k + 1, order)
                order.pop(e, None)
            for o in rec(0, {}):
                left = []
                for i in range(7):
                    e = frozenset((word[i], word[(i + 1) % 7])); q = o[e]; l = q.index(('B', i)) < q.index(('A', i)); left.append(l if end2[e][0] == word[i] else not l)
                yield tuple(left), a

def runs(word):   # lengths of the runs of turn-backs, and where they are
    back = [word[i - 1] == word[(i + 1) % 7] for i in range(7)]
    if not any(back): return (), back
    s = next(i for i in range(7) if not back[i]); out = []; n = 0
    for k in range(1, 8):
        if back[(s + k) % 7]: n += 1
        elif n: out.append(n); n = 0
    return tuple(sorted(out, reverse=True)), back

if __name__ == '__main__':
    table = defaultdict(lambda: [0, 0, 0, 0]); examples = {}
    for name, n, rot in graphs():
        for w in walks(rot, n):
            r, back = runs(w); got = set(p for p, _ in pairs(w, rot)); mixed = {p for p in got if len(set(p)) == 2}; t = table[r]; t[0] += 1; t[1] += bool(got); t[2] += bool(mixed)
            for p in mixed:
                ch = [i for i in range(7) if p[i - 1] != p[i]]; assert all(back[i] for i in ch)   # the order can only change at a turn-back
                examples.setdefault(r, {}).setdefault((name, w), set()).add(tuple(ch))
    print('runs of turn-backs | walks | with two disjoint copies | with a mixed order')
    for r in sorted(table): print(r, *table[r][:3])
    for r in sorted(examples):
        print('mixed, runs', r)
        for (name, w), c in examples[r].items(): print('   ', name, ' '.join(map(str, w)), '| turn-backs at', [i for i, b in enumerate(runs(w)[1]) if b], '| order changes at', sorted(c))
    # where the order of a single face differs from both its neighbours: are those two folded to opposite sides of it (in A)?
    side = defaultdict(lambda: [0, 0]); wide = set()
    for name, n, rot in graphs():
        for w in walks(rot, n):
            r, _ = runs(w)
            for p, a in pairs(w, rot):
                ch = [i for i in range(7) if p[i - 1] != p[i]]
                for s, t in zip(ch, ch[1:] + [c + 7 for c in ch[:1]]):
                    if t - s > 1: continue
                    q = [i for _, i in a[frozenset((w[s], w[(s + 1) % 7]))]]; x, y, z = (q.index((s + d) % 7) for d in (-1, 0, 1)); side[r][(x - y) * (z - y) > 0] += 1
                if len(ch) == 2 and 1 < (ch[1] - ch[0]) < 6: wide.add(r)
    print('single face out of order, runs: its neighbours on opposite sides / on the same side'); [print(r, *side[r]) for r in sorted(side)]
    print('two or more faces in a row out of order against the rest, runs:', sorted(wide))
