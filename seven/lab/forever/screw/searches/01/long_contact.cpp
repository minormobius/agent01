// Floating-point proposal kernel for long_relax.py. No proof depends on it.
// For each active face, compare it with nearby screw translates. Each result
// is [signed gap, face1, face2, shift, (type, dx, dy, dz) x 6]. Derivatives
// are in the unshifted frames. A type can occur multiple times in one row.
#include <algorithm>
#include <cassert>
#include <cmath>
#include <vector>
using namespace std;
struct V {
    double x, y, z;
    V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
    V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
    V operator*(double t) const { return {x * t, y * t, z * t}; }
    double dot(V b) const { return x * b.x + y * b.y + z * b.z; }
    double sq() const { return dot(*this); }
    V cross(V b) const { return {y * b.z - z * b.y, z * b.x - x * b.z, x * b.y - y * b.x}; }
};
static_assert(sizeof(V) == 3 * sizeof(double));
struct Ref {
    int v, i;
};
struct Rot {
    double c, s;
};
Rot turns[201];
const double t = sqrt(.5), rise = sqrt((t + .5) / (t + 5)), theta = acos(-(t + 2) / 3);
V rot(V a, int i) {
    assert(-100 <= i && i <= 100);
    auto [c, s] = turns[100 + i];
    return {c * a.x - s * a.y, s * a.x + c * a.y, a.z};
}
V shift(V a, int i) {
    V b = rot(a, i);
    b.z += rise * i;
    return b;
}
struct Face {
    Ref r[3];
    V p[3], lo, hi;
    void fill(V *x) {
        for (int k = 0; k < 3; k++)
            p[k] = shift(x[r[k].v], r[k].i);
        auto [a, b, c] = p;
        lo = {min({a.x, b.x, c.x}), min({a.y, b.y, c.y}), min({a.z, b.z, c.z})};
        hi = {max({a.x, b.x, c.x}), max({a.y, b.y, c.y}), max({a.z, b.z, c.z})};
    }
};
struct Axis {
    int i, j, k, l, x, y;
    double gap = -1e10;
    V n;
    double inv;
};
// Test the separating axes of a pair of disjoint subsimplices.
// The gradient includes the change of the normal as its defining edges rotate.
struct Pair {
    V p[6];
    Ref r[6];
    int a[4], b[3], m, n, origin = -1;
    Axis best;
    double limit;
    bool test(int i, int j, int k, int l) {
        V w = (p[i] - p[j]).cross(p[k] - p[l]);
        double s = w.sq();
        if (s < 1e-22)
            return false;
        double inv = 1 / sqrt(s);
        V normal = w * inv;
        for (int direction = 0; direction < 2; direction++) {
            int x = a[0], y = b[0];
            double low = p[x].dot(normal), high = p[y].dot(normal);
            for (int q = 1; q < m; q++) {
                double d = p[a[q]].dot(normal);
                if (d < low) {
                    x = a[q];
                    low = d;
                }
            }
            for (int q = 1; q < n; q++) {
                double d = p[b[q]].dot(normal);
                if (d > high) {
                    y = b[q];
                    high = d;
                }
            }
            double d = low - high;
            if (d >= limit)
                return true;
            if (d > best.gap)
                best = {i, j, k, l, x, y, d, normal, direction ? -inv : inv};
            normal = normal * (-1);
        }
        return false;
    }
    // Auxiliary separating axes for nearly coplanar primitives.
    bool freeAxis(V w) {
        if (w.sq() < 1.e-20)
            return false;
        double v = limit * sqrt(w.sq());
        double l1 = 1.e20, l2 = 1.e20, h1 = -1.e20, h2 = -1.e20;
        for (int t = 0; t < m; t++) {
            double d = p[a[t]].dot(w);
            l1 = min(l1, d);
            h1 = max(h1, d);
        }
        for (int t = 0; t < n; t++) {
            double d = p[b[t]].dot(w);
            l2 = min(l2, d);
            h2 = max(h2, d);
        }
        return l1 - h2 >= v || l2 - h1 >= v;
    }
    bool active() {
        best = Axis();
        if (m == 3 && test(a[0], a[1], a[2], a[1]))
            return false;
        if (n == 3 && test(b[0], b[1], b[2], b[1]))
            return false;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (test(a[i], a[(i + 1) % m], b[j], b[(j + 1) % n]))
                    return false;
        if (best.gap < -1.e8)
            return false;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                V u = p[a[i]] - p[b[j]];
                V x = p[a[i]] - p[a[(i + 1) % m]], y = p[b[j]] - p[b[(j + 1) % n]];
                if (freeAxis(u) || freeAxis(x.cross(u.cross(x))) || freeAxis(y.cross(u.cross(y))))
                    return false;
            }
        return true;
    }
    // Triangles sharing one vertex meet again iff their positive cones do.
    // Reflect the second pair of rays through the shared point. The common
    // point must be strictly outside the tetrahedron of the four endpoints.
    bool cone(int *m1, int *m2) {
        m = 0;
        n = 1;
        best = Axis();
        for (int i = 0; i < 3; i++)
            if (m1[i])
                origin = b[0] = i;
            else
                a[m++] = i;
        for (int i = 0; i < 3; i++)
            if (!m2[i]) {
                a[m++] = i + 3;
                p[i + 3] = p[origin] * 2 - p[i + 3];
            }
        for (int i = 0; i < 4; i++) {
            int j = a[(i + 1) % 4];
            if (test(a[i], j, a[(i + 2) % 4], j))
                return false;
        }
        for (int i = 0; i < 4; i++) {
            V u = p[a[i]] - p[origin];
            if (freeAxis(u))
                return false;
            for (int j = i + 1; j < 4; j++) {
                V x = p[a[i]] - p[a[j]];
                if (freeAxis(x.cross(u.cross(x))))
                    return false;
            }
        }
        return best.gap > -1.e8;
    }
    void jac(double *row) {
        auto [i, j, k, l, x, y, d, N, scale] = best;
        V w = (p[x] - p[y] - N * d) * scale;
        V u = (p[k] - p[l]).cross(w), v = w.cross(p[i] - p[j]);
        V out[6] = {};
        out[x] = out[x] + N;
        out[y] = out[y] - N;
        out[i] = out[i] + u;
        out[j] = out[j] - u;
        out[k] = out[k] + v;
        out[l] = out[l] - v;
        if (origin != -1)
            for (int t = 3; t < 6; t++) {
                out[origin] = out[origin] + out[t] * 2;
                out[t] = out[t] * (-1);
            }
        for (int t = 0; t < 6; t++) {
            V g = rot(out[t], -r[t].i);
            row[4 * t] = r[t].v;
            row[4 * t + 1] = g.x;
            row[4 * t + 2] = g.y;
            row[4 * t + 3] = g.z;
        }
    }
};
struct Mesh {
    int count;
    vector<Face> f;
    struct Candidate {
        int i, j, d;
    };
    vector<Candidate> near;
    vector<int> old;
    vector<V> centers;
    double margin = -1;
    int prev_last = 0;
    // Dilation by twice the permitted point motion bounds the next boxes.
    bool valid(double limit, int *active, int nmove) {
        if (limit > margin || int(old.size()) != nmove || !equal(old.begin(), old.end(), active))
            return false;
        double r = .5 * (margin - limit);
        for (int ii = 0; ii < count; ii++)
            for (int k = 0; k < 3; k++)
                if ((f[20 * count + ii].p[k] - centers[3 * ii + k]).sq() > r * r)
                    return false;
        return true;
    }
    Mesh(int n, int *refs) : count(n), f(n * 41) {
        for (int d = -20; d <= 20; d++)
            for (int i = 0; i < n; i++) {
                for (int j = 0; j < 3; j++) {
                    int q = 6 * i + 2 * j;
                    f[(d + 20) * n + i].r[j] = {refs[q], refs[q + 1] + d};
                }
            }
    }
    int run(V *pos, int *active, int nmove, double limit, int cap, double *out) {
        double minZ = 1e8, maxZ = -1e8;
        for (int i = 0; i < count; i++) {
            Face &a = f[20 * count + i];
            a.fill(pos);
            minZ = min(minZ, a.lo.z);
            maxZ = max(maxZ, a.hi.z);
        }
        if (!valid(limit, active, nmove)) {
            near.clear();
            margin = limit + .085;
            int last = int((maxZ - minZ + margin) / rise);
            if (last > 20)
                return -1;
            prev_last = last;
            old.assign(active, active + nmove);
            centers.clear();
            for (int i = 0; i < count; i++)
                for (auto a : f[20 * count + i].p)
                    centers.push_back(a);
            vector<char> moved(count);
            for (int i = 0; i < nmove; i++)
                moved[active[i]] = 1;
            for (int d = nmove == count ? 0 : -last; d <= last; d++) {
                Face *copy = f.data() + (20 + d) * count;
                if (d)
                    for (int j = 0; j < count; j++)
                        if (d > 0 || !moved[j])
                            copy[j].fill(pos);
                for (int ii = 0; ii < nmove; ii++) {
                    int i = active[ii];
                    Face &a = f[20 * count + i];
                    for (int j = 0; j < count; j++) {
                        if (moved[j] && (d < 0 || (!d && j <= i)))
                            continue;
                        Face &b = copy[j];
                        if (b.lo.z >= a.hi.z + margin || b.hi.z <= a.lo.z - margin ||
                            b.lo.x >= a.hi.x + margin || b.hi.x <= a.lo.x - margin ||
                            b.lo.y >= a.hi.y + margin || b.hi.y <= a.lo.y - margin)
                            continue;
                        near.push_back({i, j, d});
                    }
                }
            }
        } else {
            for (int d = nmove == count ? 0 : -prev_last; d <= prev_last; d++)
                if (d)
                    for (int j = 0; j < count; j++)
                        f[(d + 20) * count + j].fill(pos);
        }
        int used = 0;
        for (auto [i, j, d] : near) {
            Face &a = f[20 * count + i];
            Face &b = f[(20 + d) * count + j];
            if (b.lo.z >= a.hi.z + limit || b.hi.z <= a.lo.z - limit || b.lo.x >= a.hi.x + limit ||
                b.hi.x <= a.lo.x - limit || b.lo.y >= a.hi.y + limit || b.hi.y <= a.lo.y - limit)
                continue;
            Pair p;
            int m1[3] = {}, m2[3] = {}, h = 0;
            for (int k = 0; k < 3; k++) {
                p.p[k] = a.p[k];
                p.p[k + 3] = b.p[k];
                p.r[k] = a.r[k];
                p.r[k + 3] = b.r[k];
                for (int l = 0; l < 3; l++)
                    if (a.r[k].v == b.r[l].v && a.r[k].i == b.r[l].i)
                        m1[k] = m2[l] = 1 << h++;
            }
            assert(h <= 2);
            p.limit = limit;
            if (h == 1) {
                if (!p.cone(m1, m2))
                    continue;
                if (used == cap)
                    return -1;
                double *row = out + 28 * used++;
                row[0] = p.best.gap;
                row[1] = i;
                row[2] = j;
                row[3] = d;
                p.jac(row + 4);
                continue;
            }
            // Assign each shared vertex to one of the faces. In the
            // edge case consider all four disjoint subface pairs.
            for (int mask = 0; mask < (1 << h); mask++) {
                p.m = p.n = 0;
                for (int k = 0; k < 3; k++) {
                    if (!(m1[k] & mask))
                        p.a[p.m++] = k;
                    if (!(m2[k] & ~mask))
                        p.b[p.n++] = k + 3;
                }
                if (!p.active())
                    continue;
                if (used == cap)
                    return -1;
                double *row = out + 28 * used++;
                row[0] = p.best.gap;
                row[1] = i;
                row[2] = j;
                row[3] = d;
                p.jac(row + 4);
            }
        }
        return used;
    }
};
extern "C" Mesh *create_mesh(int n, int *refs) {
    for (int i = -100; i <= 100; i++)
        turns[100 + i] = {cos(theta * i), sin(theta * i)};
    return new Mesh(n, refs);
}
extern "C" void release_mesh(Mesh *m) { delete m; }
extern "C" int contacts(Mesh *m, V *pos, int *active, int nmove, double limit, int cap,
                        double *out) {
    return m->run(pos, active, nmove, limit, cap, out);
}
