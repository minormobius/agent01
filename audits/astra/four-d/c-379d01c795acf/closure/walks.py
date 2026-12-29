from mpmath import iv

iv.dps = 40
q = iv.mpf
h = iv.sqrt(q(2) / 3)
phi = 2 * iv.atan2(iv.sqrt(2), q(1))
psi = iv.pi - phi


def K(a, r, d):
    a, r = q(a), q(r)

    def L(x):
        return (x - 1) / (x + 1)

    def S(x):
        return 2 * x / (1 + x * x)

    P = q(".9182") * L(r) - q(".0482") * L(r**2) + q(".0313") * L(r**6)
    P += a * (q(".4732") * L(iv.sqrt(r)) - q(".0643") * L(r**2)) - q(".4292") * a * a * L(r**6)
    w = a * iv.sqrt(r)
    R = q("1.0686") * w ** (q(19) / 12) - q(".1436") * w**4 - q(".1648") * a - q(".052") * a**3
    R += (q("1.4783") * S(r) * a + (q("1.1094") + q(".4933") * S(r ** q(".25"))) * a * a) / iv.pi
    return 1 + P + d * R


v = K(1, h, phi) + 2 * K(0, h, -psi) + 2 * q("1.9013")
w = K(1, 1, phi) + 2 * K(".5", 1, -psi) + 2 + 2 * q("1.99845")
print(v, w)
for value, bound in [(v, 9721223), (w, 10693600)]:
    assert bound - 1 < value * 10**6 < bound
    print("upper threshold in millionths", bound)
