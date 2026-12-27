"""Check physical edges and gaps on each requested disk, never the union of the slots."""

from pathlib import Path
from itertools import combinations
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-1c57e2bdefc3c"))
from extended import build, paths, adj, induced, done
from catalogue import audit

H, Y, _, _, plan, _ = build()
C = paths()
bars = {tuple(sorted((i, k))) for i, b in plan for k in b}
for n in (379, 384, 567, 566):
    if n not in H:
        continue
    M = H[n]
    F = induced(M)
    E = {tuple(sorted(p)) for f in F for p in combinations(f, 2)}
    assert all((a < 85 and b in adj[a] and b < 85) or (a, b) in bars for a, b in E)
    assert len(M) - len(E) + len(F) == 1
    missing = set(range(232, 617)) - done(M)
    assert len(missing) == 385 - len(done(M))
    if n == 379:
        assert done(H[375]) <= done(H[377]) <= done(M)
        U, V = [{i for i, s in H[n].items() if H[n - 2].get(i) != s} for n in [377, 379]]
        assert len(U) == len(V) == 25 and not U & V and min(U | V) >= 232
        assert all(H[n][i] == H[375][i] for i in range(232))
        from covers import R, mag

        extra = max(mag([a[1:] for a in c[M[i]]]) for c in C for i in V)
        print("R561 max nonconstant norm in units 1e-18", extra)
        assert 2 * (262 * 10**9 + extra) < R // 10**6
    else:
        assert missing == {565 if n == 384 else n}
    print(n, len(M), len(E), len(F), sorted(missing))
    if int(sys.argv[3]) == 384 and n == 379:
        continue
    audit([(f, None) for f in F], lambda a, b: True, C)
