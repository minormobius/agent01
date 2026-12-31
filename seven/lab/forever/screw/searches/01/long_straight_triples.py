"""Three consecutive requests with eight bands fixed."""

from long_straight_neighbors import verify_runs, intervals, here, json

groups = json.loads((here / "long_straight_triples.json").read_text())


def run():
    missing = verify_runs(3, groups, 147)
    assert missing == {9424, 15250}
    assert intervals(3)[9424] == [9424, 15250, 15251]
    assert intervals(3)[15250] == [15250, 15251, 9425]
    assert len(groups) == 34


if __name__ == "__main__":
    run()
