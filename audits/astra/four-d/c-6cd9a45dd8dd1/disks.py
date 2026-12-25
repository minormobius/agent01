"""P15 fixed and moving disks at the two different q=0 systems."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-0cef3cf2931f6"))
from rank import rank  # noqa: E402
from geometry import disk, read, check_normals, dual  # noqa: E402

assert __debug__
path = Path(sys.argv[1]) / "seven/papers/p15"
for name, spacing, gram, cert in [
    ("disk4", 13900, "gram", "duals"),
    ("family", 17900, "family-gram", "rays"),
]:
    family = name == "family"
    z, adj, E, rings, blocks, P, S = disk(path / (name + ".json"), spacing)
    rank(path / (gram + ".json"), z, E, family)
    check_normals(blocks, 85, 49 if family else 81, 16)
    slow = set(z["slow"])
    f = [len(layer - slow) for layer in rings[1:4]]
    assert f == ([3, 8, 15] if family else [3, 9, 18])
    assert rings[1] - slow == {3, 4, 5}
    if family:
        assert rings[2] - slow == {10, 11, 12, 20, 21, 22, 23, 24}
        assert rings[3] - slow == {37, 38, 39, 40, 41, 42, 43, 64, 65, 67, 68, 70, 73, 74, 75}
    rows = read(path / (cert + ".json"))
    targets = set(map(int, rows))
    assert len(rows) == len(targets)
    if family:
        assert len(targets) == 39 and targets <= rings[4]
    else:
        assert targets == rings[3] - slow and len(targets) == 18
    worst = 0
    sizes = []
    for j in sorted(targets):
        w = rows[str(j)]
        assert all(0 <= a < 85 for a in w[-3])
        sizes.append(len(w[-3]))
        worst = max(worst, dual(z["X"], adj, blocks, 0, j, w, "fourth" if family else "third"))
    print(
        "targets",
        len(rows),
        "support sizes",
        min(sizes),
        max(sizes),
        "full residual <= ",
        worst,
        "e-15",
    )
    if family:
        print(
            "positive and negative edge signs",
            sum(w[1] == 1 for w in rows.values()),
            sum(w[1] == -1 for w in rows.values()),
        )
        print("distinct inner endpoints", len({w[0] for w in rows.values()}))
        print("forced ring four", sorted(targets))
    assert 27 < 30**2  # 3 sqrt(3) e-9 < .3 e-7
