"""Emit a new, independent input for patch_exact.py to stdout. Never edit the witness."""

from decimal import Decimal
from pathlib import Path
from collections import defaultdict
import sys
import json

lab = Path(sys.argv[1])
cert = json.loads(Path(sys.argv[2]).read_text())
data = json.loads((lab / "sheets/partial_8.json").read_bytes(), parse_float=Decimal)
P, T = data["P"], data["T"]
cut = 5887 + 2639
prefix = T[:cut]
n = max(map(max, prefix)) + 1
fans = defaultdict(list)
for t in T[cut:]:
    fans[t[0]].append(t)
assert cert["angles"]["grid"] == 10**27
for row in cert["accepted"]:
    i = row["parent"]
    a, b = row["ordered_apices"]
    assert i not in fans
    fans[i] = [[i, b, len(P)], [i, len(P), a]]
    P.append([Decimal(str(x) + "e-27") for x in row["center"]])
# Preserve the compact order of the canonical disk used by the reference verifier.
ids = {i: i for i in range(n)}
# Interior labels follow the rim walk (the right apex index). Faces are
# written in a different order, by the index of the old parent.
for tri in sorted(fans.values(), key=lambda ts: ts[-1][2]):
    for t in tri:
        ids.setdefault(t[2], len(ids))
for parent, tri in sorted(fans.items()):
    for t in tri:
        prefix.append([ids[v] for v in t])
assert len(prefix) == 11034 and len(ids) == len(P) == 8479
coords = ",".join("[" + ",".join(map(str, P[i])) + "]" for i in ids)
print('{"P":[' + coords + '],"T":' + json.dumps(prefix, separators=(",", ":")) + "}")
