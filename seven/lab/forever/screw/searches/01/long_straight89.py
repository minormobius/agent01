"""Two complete 89-sectors on the same infinite straight ladder. Assertions on."""

from collections import Counter
from long_straight9 import (
    here,
    json,
    tower,
    original,
    old,
    move,
    choose,
    close,
    norm2,
    rat,
    sub,
)
from long_straight_repair import spacing

data = json.loads((here / "long_straight89.json").read_text())


def grow(p, rows, guides):
    for t in sorted(guides):
        assert p[t] is None and all(m == 0 for i, m in rows[t])
        parents = [p[i] for i, m in rows[t]]
        assert all(parents)
        z = choose(parents, guides[t], 10**9)
        assert z[1].lo > 0
        for y in parents:
            close(norm2(sub(z, y)) - rat(1))
        p[t] = z


def sector(depth=10):
    # Reconstruct the target lists from the rim. At each step the outer
    # two edge tips are present but are not requested as new centers.
    requests = {6: [123, 124]}
    bands = {}
    for h in range(6, depth + 1):
        rows, faces, levels, rim = tower(h)
        prev = tower(h - 1)[3]
        selected = requests[h]
        j = prev.index(selected[0])
        k = j + len(selected)
        assert 0 < j < k < len(prev) and prev[j:k] == selected
        a = levels.index(h)
        l, r = rim.index(a + j - 1), rim.index(a + k - 1)
        bands[h] = rim[l : r + 1]
        requests[h + 1] = bands[h][1:-1]
        assert len(bands[h]) == len(requests[h + 1]) + 2
    return requests, bands


def complete(name):
    rows, faces, levels, rim = tower(10)
    req, bands = sector()
    assert [len(req[h]) for h in range(6, 12)] == [2, 5, 13, 34, 89, 233]
    p = original[:377] + [None] * (len(rows) - 377)
    shared = {int(t): v for t, v in data["common"].items()}
    extra = {int(t): v for t, v in data[name].items()}
    assert set(shared) == set(bands[7] + bands[8])
    assert set(extra) == set(bands[9] + bands[10])
    grow(p, rows, shared | extra)
    fs = [g for g in faces if all(p[t] for t, m in g)]
    core = [f for f in fs if all(t < 377 for t, m in f)]
    assert len(core) == 402 and set(core) == {
        g for g in old if all(t < 377 for t, m in g)
    }
    ext = [g for g in fs if any(t >= 377 for t, m in g)]
    assert all(m == 0 for f in ext for i, m in f)
    assert len(ext) == 518
    count = Counter(t for f in fs for t, m in f)
    assert set(count) == {i for i, x in enumerate(p) if x}
    assert len(count) == 682 and len(fs) == 920 and max(count.values()) == 7
    assert sum(count[t] == 7 for t in range(55, 144)) == 43
    assert all(count[t] == 7 for t in req[6])
    for h in range(7, 11):
        assert {t for t, n in count.items() if levels[t] == h - 1 and n == 7} == set(
            req[h]
        )
    assert Counter(max(levels[t] for t, m in g) for g in ext) == {
        7: 20,
        8: 49,
        9: 125,
        10: 324,
    }
    print(name, len(count), "vertices", len(fs), "faces, full 2 5 13 34 89", flush=True)
    return p, core, ext


def run():
    p, core, a = complete("A")
    q, other, b = complete("B")
    assert core == other and a == b and data["A"] != data["B"]
    assert any(
        p[i][k].hi < q[i][k].lo or q[i][k].hi < p[i][k].lo
        for i in map(int, data["A"])
        for k in range(3)
    )
    spacing(p, core, [(p, a), (q, b)])


if __name__ == "__main__":
    run()
