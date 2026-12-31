"""Sharp old-site repair cost for the pair 235/236."""

from long_straight_pair6 import verify, read, together, complete, repair, start
from long_straight_cost6 import requirements, exclude_small
from long_straight_193 import choose, third, identify6, check_pairs
from long_straight_19 import circle
from check import rat, add, sub, norm2


def repair_pair(q, g, scopes):
    p, f = q[:617], g[:847]
    rules = requirements(p, f, {"reflections": read("paircost")})
    print("exclude a single change at pair 235/236", exclude_small([scopes[1]], rules, 1))
    assert {(110, 232, 552), (110, 552, 553), (110, 233, 553)} <= set(f)
    assert {t for t in f if 552 in t or 553 in t} == {
        (110, 232, 552), (110, 552, 553), (110, 233, 553)}
    o = p[110]
    p[552] = add(o, circle(sub(p[232], o), sub(p[552], o), 1, rat(242182, 10**6), -1))
    p[553] = third(o, p[552], p[233], -1)
    assert all(norm2(sub(p[i], q[i])).lo > 0 for i in (552, 553))
    for t, arms in [
            (235, [(588, [19362047061, 29640153737, 15665138434]),
                   (591, [8111371450, 32709531190, 15084795432])]),
            (236, [(589, [14775339261, 23242755420, 15104875085]),
                   (388, [16258101970, 38127019847, 11331702492])])]:
        for i, guide in arms:
            f.append((t, i, len(p)))
            p.append(choose([p[t], p[i]], guide, 10**10))
        k = len(p)
        p.append(third(p[t], p[k-2], p[k-1], -1))
        f.extend([(t, k-2, k), (t, k-1, k)])
    counts = identify6(p, f)
    assert counts[235] == counts[236] == 7
    check_pairs(p, f, {552, 553, *range(617, len(p))})
    return p, f


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    repair_pair(q, g, verify(q, g))
