"""Lower bounds for ordered stacks in embedded graph disks. See shadow.md."""

from fractions import Fraction


def stacks(maximum=30):
    # Sphere sizes, complete vertices and faces. Use pi > 3.14159
    # in the correction factor after canceling the leading pi.
    a, b = 7, 21
    v = 1
    r = Fraction(1, 64)
    limit = Fraction(91, 10)
    for k in range(1, maximum + 1):
        f = 2 * v + a - 2
        mean = Fraction(314159, 100000) * v / (limit * f)
        fraction = max(0, 1 - 3 * r / mean)
        layers = v * fraction**2 / (2 * limit * k * k)
        count = -(-layers.numerator // layers.denominator)
        yield k, v, f, count
        v += a
        a, b = b, 3 * b - a


if __name__ == "__main__":
    for k, v, f, m in stacks():
        if k in (10, 12, 15, 20, 25, 30):
            print(k, v, f, m)
