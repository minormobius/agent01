"""The two late triples can share all four stars, with band eight fixed."""

from long_straight_all3 import groups, verify_runs, intervals, here, json
from long_straight_neighbors import guides169, baseline, start, build_group


def four():
    patch = json.loads((here / "long_straight_four.json").read_text())
    t = {i: h for i, h in guides169().items() if i < start}
    t.update({i: None for i in baseline if i >= start})
    assert intervals(4)[9424] == [9424, 15250, 15251, 9425]
    return build_group("169", {"9424": patch}, {"169": t}, intervals(4), 4)


def run():
    merged = four()
    missing = verify_runs(3, groups, 147, extra=[merged])
    assert missing == {9424, 15250}
    assert {
        i for i, run in intervals(3).items() if merged[2].issuperset(run)
    } == missing
    print("all 231 triples in", len(groups) + 2, "states")


if __name__ == "__main__":
    run()
