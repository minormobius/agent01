"""Transport an edge certificate to the tree of marked disks and strips."""

from branches import read, links, descend, local, here, json, isqrt
from tiling import base


def certificates(tag):
    for r, p, groups in json.loads((here / (tag + "proof.json")).read_text()):
        if groups:
            yield r, p, 4, groups
    yield json.loads(
        (here / ("Cfar55.json" if tag == "C" else "Dfar126.json")).read_text()
    )
    for t, r, p, h, groups in json.loads((local / "extra.json").read_text()):
        if tag == t:
            yield r, p, h, groups


def cuts(tag, z):
    path = base / ("side_6" if tag == "C" else "side_6b") / "strips.json"
    labels = {}
    n = 1625
    for k, (*_, length) in enumerate(json.loads(path.read_text())["strips"], 1):
        for i, j in ((n, n + 2), (n + 1, n + 2), (n + 1, n + 3)):
            labels[i, j] = k
            labels[j, i] = -k
        n += length
    assert n == len(z["X"])
    for i, j, k in z["T"]:
        letters = [labels[a] for a in ((i, j), (j, k), (k, i)) if a in labels]
        assert not letters or len(letters) == 2 and sum(letters) == 0
    return labels


def step(i, j, word, labels):
    letter = labels.get((i, j))
    if not letter:
        return word
    if word and word[-1] == -letter:
        return word[:-1]
    return word + (letter,)


def follow(L, r, p, o, h, labels):
    t = [(r, p, 2, ())]
    for _ in range(h):
        v = []
        for i, j, m, word in t:
            for a in range(m):
                k = L[i][(L[i].index(j) + o * (3 + a)) % 7]
                if k is not None:
                    v.append((k, i, 2 if a == m - 1 else 3, step(i, k, word, labels)))
        t = v
    result = {i: word for i, _, _, word in t}
    assert len(result) == len(t) and list(result) == descend(L, r, p, o, h)[h]
    return result


def check_group(L, r, g, y, labels, end):
    # Retain only the component proving the root inequality.
    G = {}
    for i, j, v in y:
        G.setdefault(i, set()).add(j)
        G.setdefault(j, set()).add(i)
    for i in list(G):
        if i not in g and L[i].count(None) == 4:
            j = L[i][1]
            assert j in G and None not in L[j]
            G[i].add(j)
            G[j].add(i)
    queue = [r]
    words = {r: ()}
    for i in queue:
        for j in G[i]:
            w = step(i, j, words[i], labels)
            if j not in words:
                queue.append(j)
                words[j] = w
            if words[j] != w:
                return "cycle"
    assert set(g) & words.keys()
    if any(words[i] != end[i] for i in g if i in words):
        return "target"
    return "ok"


def rows(tag, z, L):
    labels = cuts(tag, z)
    seen = set()
    for r, p, h, groups in certificates(tag):
        assert (r, p) not in seen
        seen.add((r, p))
        reasons = set()
        for o in (1, -1):
            end = follow(L, r, p, o, h, labels)
            available = set(end)
            for g, q, y in groups:
                assert g and set(g) <= available and r not in g
                available.difference_update(g)
                reasons.add(check_group(L, r, g, y, labels, end))
        cost = sum(isqrt(isqrt(q * 10**23)) for g, q, y in groups)
        assert cost > 101600000
        yield dict(
            r=r,
            p=p,
            h=h,
            cost=cost,
            groups=[[g, q] for g, q, y in groups],
            lift=sorted(reasons - {"ok"}),
        )
    assert len(seen) == 392


if __name__ == "__main__":
    for tag in "CD":
        z = read(tag)
        L = links(z)
        missed = []
        for row in rows(tag, z, L):
            if row["lift"]:
                print(tag, row["r"], row["p"], row["lift"])
                missed.append(row["r"])
        assert sorted(missed) == ([49, 59, 87] if tag == "C" else [59, 94, 130])
        print(tag, 392 - len(missed), "pairs lift in both directions")
