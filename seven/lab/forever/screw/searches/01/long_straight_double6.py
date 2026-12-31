"""Retain all sixteen seed stars and add both 234 and 319."""

import json
from pathlib import Path

from long_straight_140 import CENTERS, complete, repair, start, refit, audit


def read(name):
    return json.loads(Path(__file__).with_name("long_straight_"+name+".json").read_text())


def combined(q, f):
    return refit(q, f, read("double6"), sorted(CENTERS+[234, 319]), (222, 506, 91, 87))


def classify(q, g):
    old = read("140")
    changed = {row[0]: row for row in read("double6")["replace"]}
    assert set(changed) == {297, 298, 318, 320}
    positive = [changed.get(row[0], row) for row in old["open"]]
    negative = old["closed"] + [row for row in read("free6")["closed"]
                                if row[0][0][0] in {251, 268, 278, 312}]
    data = {"open": positive, "closed": negative}
    scopes = audit(q, g, data, (18, 124, 5))
    assert set(scopes) == {251, 268, 278, 312, 345}
    return scopes


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    classify(*combined(*complete(*repair(*start()))))
