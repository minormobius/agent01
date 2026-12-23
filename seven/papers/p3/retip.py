"""Enumerate all single-face gaps with both eligible terminal tips released."""

from audit import load, surface
import seal


def check(z, fans, verbose=False):
    return seal.check(z, fans, verbose=verbose, refit=True)


if __name__ == "__main__":
    z = load("frame")
    check(z, surface(len(z["X"]), z["T"], True)[0], verbose=True)
