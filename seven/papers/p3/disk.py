# the abstract {3,7} disk of n complete rings around a vertex
import collections


def disk(n, q=7, seed="vertex"):
    """returns (nverts, tris, ring_of_vertex). Built ring by ring as a planar map."""
    tris = []
    V = 1
    ring = {0: 0}
    # ring 1
    b = list(range(1, q + 1))
    V += q
    for i in range(q):
        tris.append((0, b[i], b[(i + 1) % q]))
        ring[b[i]] = 1
    deg = collections.Counter()
    for t in tris:
        for v in t:
            deg[v] += 1
    r = 1
    while (
        r < n + 0
    ):  # boundary b has all ring-r vertices; complete their stars -> ring r+1 vertices
        r += 1
        m = len(b)
        newb = []
        # for each boundary vertex v (deg d faces so far) need q-d more faces; boundary edge (b[i],b[i+1]) gets a face with new apex
        # walk: maintain 'current last new vertex' shared between consecutive fans
        apex = [None] * m
        for i in range(m):
            apex[i] = V
            V += 1
            ring[apex[i]] = r
        # face on each boundary edge
        for i in range(m):
            tris.append((b[i], apex[i], b[(i + 1) % m]))
            deg[b[i]] += 1
            deg[b[(i + 1) % m]] += 1
            deg[apex[i]] += 1
        for i in range(m):
            v = b[i]
            left = apex[(i - 1) % m]
            right = apex[i]
            need = q - deg[v]  # faces to add between left and right apexes
            chain = [left]
            for k in range(need - 1):
                chain.append(V)
                ring[V] = r
                V += 1
            chain.append(right)
            for k in range(len(chain) - 1):
                tris.append((v, chain[k], chain[k + 1]))
                deg[v] += 1
                deg[chain[k]] += 1
                deg[chain[k + 1]] += 1
            assert deg[v] == q
            newb += [left] + chain[1:-1] if True else []
        # new boundary order: for each i: apex[i-1], extras of vertex i ...
        b = newb
    return V, tris, ring


if __name__ == "__main__":
    for n in range(1, 7):
        V, t, ring = disk(n)
        print(n, "V", V, "F", len(t), collections.Counter(ring.values()))
