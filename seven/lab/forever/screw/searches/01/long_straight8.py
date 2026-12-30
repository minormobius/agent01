"""Individual depth-eight controls on the repeated open state at 124."""

from collections import Counter
from long_straight7 import here, json, make, tower, choose, move, close, norm2, sub, rat
from long_five import clearance


def run():
    pts, old, _ = make(1)
    rows, faces, _, _ = tower(8)
    _, _, _, last = tower(7)
    j = last.index(843)
    segment = last[j : j + 13]
    assert segment == [843, 844, 521, 845, 846, 522, 847, 523, 848, 849, 524, 850, 851]
    fits = json.loads((here / "long_straight8.json").read_text())
    for name, choices in fits.items():
        v = int(name)
        assert v in segment and all(int(t) >= len(pts) for t in choices)
        p = pts[:] + [None] * (len(rows) - len(pts))
        for i in sorted(map(int, choices)):
            parents = [move(p[t], m) for t, m in rows[i]]
            p[i] = choose(parents, choices[str(i)], 10**9)
            assert p[i][1].lo > 0
            for a in parents:
                close(norm2(sub(p[i], a)) - rat(1))
        block = [g for g in faces if all(p[t] for t, m in g)]
        assert old <= set(block)
        count = Counter(t for g in block for t, m in g)
        assert {t for t in segment if count[t] == 7} == {v}
        assert all(count[int(t)] for t in choices)
        clearance(p, block, move, rat(1), 10**11)
    outside = sorted(set(segment) - set(map(int, fits)))
    assert outside == [522, 523, 524, 850]
    print(
        "individual fits",
        len(fits),
        "excluded separately by long_straight8_cuts.py",
        outside,
    )


if __name__ == "__main__":
    run()
