"""Complete every triple with the same first eight bands and full earlier rows."""

from long_straight_triples import groups, verify_runs, intervals, here, json

extra = json.loads((here / "long_straight_all3.json").read_text())


def run():
    assert len(groups) == 34 and len(extra) == 2
    assert intervals(3)[9424] == [9424, 15250, 15251]
    assert intervals(3)[15250] == [15250, 15251, 9425]
    assert [list(block) for name, block in extra] == [["9424"], ["15250"]]
    missing = verify_runs(3, groups + extra, 147)
    assert not missing and len(intervals(3)) == 231


if __name__ == "__main__":
    run()
