// A barrier solver for sheets of triangles with prescribed edge lengths that may not touch.
//
//   minimise   sum_e [ lam_e c_e + k/2 c_e^2 ] + mu * sum_contacts phi(d),   c_e = |edge e| - L_e
//   phi(d) = (dhat - d)^2 / (d dhat) for d < dhat, else 0
//
// Contacts are corner-against-triangle and edge-against-edge pairs that share no corner. Each step is a Gauss-Newton
// direction from a matrix-free conjugate gradient solve, then a filter that shortens it corner by corner until every
// close pair keeps a plane between its two parts for the whole of the step. So a sheet that starts without crossings
// keeps none. The {3,7} graph spreads out so fast that its length equations are well conditioned at every depth; that
// is why plain CG is enough and no factorisation or linear programme is needed.
#pragma once
#include "disk.hpp"
#include <cmath>
#include <cstdio>
#include <cstring>
#include <chrono>
#include <omp.h>
using std::vector;
struct V3 { double x, y, z; };
inline V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
inline V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
inline V3 operator*(double s, V3 a) { return {s * a.x, s * a.y, s * a.z}; }
inline double dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline V3 cross(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
inline double norm(V3 a) { return std::sqrt(dot(a, a)); }
inline V3 unit(V3 a) { double r = norm(a); return r > 0 ? (1 / r) * a : V3{1, 0, 0}; }
inline double now() { return std::chrono::duration<double>(std::chrono::steady_clock::now().time_since_epoch()).count(); }

struct Contact { int i[4]; float w[4]; float n[3]; float h; double d; bool ee; float r = 0; };   // h = curvature used by the solve, r = range of this contact

inline double closestVT(V3 p, V3 a, V3 b, V3 c, double w[3]) {
  V3 ab = b - a, ac = c - a, ap = p - a; double d1 = dot(ab, ap), d2 = dot(ac, ap);
  auto fin = [&](double u, double v, double t) { w[0] = u; w[1] = v; w[2] = t; V3 q = u * a + v * b + t * c; return norm(p - q); };
  if (d1 <= 0 && d2 <= 0) return fin(1, 0, 0);
  V3 bp = p - b; double d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return fin(0, 1, 0);
  double vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { double v = d1 / (d1 - d3); return fin(1 - v, v, 0); }
  V3 cp = p - c; double d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return fin(0, 0, 1);
  double vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { double t = d2 / (d2 - d6); return fin(1 - t, 0, t); }
  double va = d3 * d6 - d5 * d4; if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) { double t = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return fin(0, 1 - t, t); }
  double den = 1 / (va + vb + vc), v = vb * den, t = vc * den; return fin(1 - v - t, v, t);
}
inline double closestEE(V3 p1, V3 q1, V3 p2, V3 q2, double& s, double& t) {
  V3 d1 = q1 - p1, d2 = q2 - p2, r = p1 - p2; double a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2);
  double den = a * e - b * b; auto cl = [](double x) { return x < 0 ? 0. : x > 1 ? 1. : x; };
  s = den > 1e-14 * a * e ? cl((b * f - c * e) / den) : 0.5; t = (b * s + f) / e;
  if (t < 0) { t = 0; s = cl(-c / a); } else if (t > 1) { t = 1; s = cl((b - c) / a); }
  return norm((p1 + s * d1) - (p2 + t * d2));
}

struct Solver {
  Disk D; int V; vector<V3> x, dx; vector<double> L, lam, c; double k = 1, mu = 3e-4, dhat = 0.3, rho = 2e-3, lamMax = 1.0, minGap = 0;
  vector<Contact> C; vector<double> ln; vector<V3> u;           // edge lengths and directions
  double pair_r = 0;                                              // pairs in C are complete up to this distance
  vector<V3> pg; double tBuild = 0, tCG = 0, tFilt = 0; long nCG = 0, nStep = 0; int P;
  vector<vector<V3>> priv; vector<vector<float>> privs;

  void init(const Disk& d) { D = d; V = D.V; x.resize(V); dx.assign(V, {0, 0, 0}); L.assign(D.E.size(), 1); lam.assign(D.E.size(), 0); P = omp_get_max_threads(); priv.assign(P, {}); privs.assign(P, {}); }

  // every pair closer than r: a grid of cells, edges in all cells they reach, each pair counted in one cell only
  void contacts(double r, vector<Contact>& out) const { contacts(r, out, x); }
  void contacts(double r, vector<Contact>& out, const vector<V3>& x) const {
    out.clear(); int ne = (int)D.E.size(), nt = (int)D.T.size(); V3 lo = x[0], hi = x[0];
    for (auto& p : x) { lo = {std::min(lo.x, p.x), std::min(lo.y, p.y), std::min(lo.z, p.z)}; hi = {std::max(hi.x, p.x), std::max(hi.y, p.y), std::max(hi.z, p.z)}; }
    double cell = std::max(0.42, r); lo = lo - V3{r, r, r}; hi = hi + V3{r, r, r};
    int nx = (int)((hi.x - lo.x) / cell) + 1, ny = (int)((hi.y - lo.y) / cell) + 1, nz = (int)((hi.z - lo.z) / cell) + 1; long nc = (long)nx * ny * nz; double ic = 1 / cell;
    auto cx = [&](double v) { return (int)((v - lo.x) * ic); }; auto cy = [&](double v) { return (int)((v - lo.y) * ic); }; auto cz = [&](double v) { return (int)((v - lo.z) * ic); };
    struct Box { float a[3], b[3]; };
    auto box = [&](const int* v, int m, double q) { V3 l = x[v[0]], h = l; for (int j = 1; j < m; j++) { V3 p = x[v[j]]; l = {std::min(l.x, p.x), std::min(l.y, p.y), std::min(l.z, p.z)}; h = {std::max(h.x, p.x), std::max(h.y, p.y), std::max(h.z, p.z)}; } double e = q + 1e-6; return Box{{(float)(l.x - e), (float)(l.y - e), (float)(l.z - e)}, {(float)(h.x + e), (float)(h.y + e), (float)(h.z + e)}}; };
    vector<Box> eb(ne), tb(nt);
#pragma omp parallel for schedule(static)
    for (int e = 0; e < ne; e++) eb[e] = box(D.E[e].data(), 2, r / 2);
#pragma omp parallel for schedule(static)
    for (int t = 0; t < nt; t++) tb[t] = box(D.T[t].data(), 3, r);
    auto bin = [&](const vector<Box>& B, vector<int>& st, vector<int>& it) {
      int m = (int)B.size(); st.assign(nc + 1, 0);
      auto each = [&](const Box& b, auto f) { int x0 = cx(b.a[0]), x1 = cx(b.b[0]), y0 = cy(b.a[1]), y1 = cy(b.b[1]), z0 = cz(b.a[2]), z1 = cz(b.b[2]); x0 = std::max(x0, 0); y0 = std::max(y0, 0); z0 = std::max(z0, 0); x1 = std::min(x1, nx - 1); y1 = std::min(y1, ny - 1); z1 = std::min(z1, nz - 1); for (int i = x0; i <= x1; i++) for (int j = y0; j <= y1; j++) for (int l = z0; l <= z1; l++) f(((long)i * ny + j) * nz + l); };
      for (int i = 0; i < m; i++) each(B[i], [&](long q) { st[q + 1]++; });
      for (long q = 0; q < nc; q++) st[q + 1] += st[q];
      it.resize(st[nc]); vector<int> pos(st.begin(), st.end() - 1);
      for (int i = 0; i < m; i++) each(B[i], [&](long q) { it[pos[q]++] = i; });
    };
    vector<int> es, ei, ts, ti, vs(nc + 1, 0), vi(V);
#pragma omp parallel sections
    { 
#pragma omp section
      bin(eb, es, ei);
#pragma omp section
      bin(tb, ts, ti); }
    { vector<int> cv(V); for (int v = 0; v < V; v++) { cv[v] = (int)(((long)cx(x[v].x) * ny + cy(x[v].y)) * nz + cz(x[v].z)); vs[cv[v] + 1]++; } for (long q = 0; q < nc; q++) vs[q + 1] += vs[q]; vector<int> pos(vs.begin(), vs.end() - 1); for (int v = 0; v < V; v++) vi[pos[cv[v]]++] = v; }
    vector<vector<Contact>> loc(P);
#pragma omp parallel
    {
      auto& O = loc[omp_get_thread_num()]; vector<float> bx[6]; vector<int> hit;
#pragma omp for schedule(dynamic, 64)
      for (long q = 0; q < nc; q++) {
        int a = es[q], m = es[q + 1] - a;
        if (m > 1) {
          for (int d = 0; d < 6; d++) bx[d].resize(m);
          for (int j = 0; j < m; j++) { const Box& b = eb[ei[a + j]]; for (int d = 0; d < 3; d++) { bx[d][j] = b.a[d]; bx[3 + d][j] = b.b[d]; } }
          hit.resize(m);
          for (int i = 0; i + 1 < m; i++) {
            float l0 = bx[0][i], l1 = bx[1][i], l2 = bx[2][i], h0 = bx[3][i], h1 = bx[4][i], h2 = bx[5][i]; int nh = 0;
            const float *A0 = bx[0].data(), *A1 = bx[1].data(), *A2 = bx[2].data(), *B0 = bx[3].data(), *B1 = bx[4].data(), *B2 = bx[5].data();
            static thread_local vector<unsigned char> fl; fl.resize(m); unsigned char* F = fl.data();
#pragma omp simd
            for (int j = i + 1; j < m; j++) F[j] = (A0[j] <= h0) & (B0[j] >= l0) & (A1[j] <= h1) & (B1[j] >= l1) & (A2[j] <= h2) & (B2[j] >= l2);
            for (int j = i + 1; j < m; j++) if (F[j]) hit[nh++] = j;
            int e = ei[a + i]; int p0 = D.E[e][0], p1 = D.E[e][1];
            for (int z = 0; z < nh; z++) {
              int j = hit[z], g = ei[a + j], q0 = D.E[g][0], q1 = D.E[g][1]; if (p0 == q0 || p0 == q1 || p1 == q0 || p1 == q1) continue;
              int ix = std::max(0, cx(std::max(l0, A0[j]))), iy = std::max(0, cy(std::max(l1, A1[j]))), iz = std::max(0, cz(std::max(l2, A2[j]))); if (((long)ix * ny + iy) * nz + iz != q) continue;
              double s, t, d = closestEE(x[p0], x[p1], x[q0], x[q1], s, t); if (d >= r) continue;
              V3 n = (1 / d) * ((x[p0] + s * (x[p1] - x[p0])) - (x[q0] + t * (x[q1] - x[q0])));
              O.push_back({{p0, p1, q0, q1}, {(float)(1 - s), (float)s, (float)(t - 1), (float)-t}, {(float)n.x, (float)n.y, (float)n.z}, 0, d, true});
            }
          }
        }
        for (int i = vs[q]; i < vs[q + 1]; i++) {
          int v = vi[i]; V3 p = x[v]; float px = p.x, py = p.y, pz = p.z;
          for (int j = ts[q]; j < ts[q + 1]; j++) {
            int t = ti[j]; const Box& b = tb[t]; if (px < b.a[0] || px > b.b[0] || py < b.a[1] || py > b.b[1] || pz < b.a[2] || pz > b.b[2]) continue;
            auto& T = D.T[t]; if (T[0] == v || T[1] == v || T[2] == v) continue;
            double w[3], d = closestVT(p, x[T[0]], x[T[1]], x[T[2]], w); if (d >= r) continue;
            V3 n = (1 / d) * (p - (w[0] * x[T[0]] + w[1] * x[T[1]] + w[2] * x[T[2]]));
            O.push_back({{v, T[0], T[1], T[2]}, {1, (float)-w[0], (float)-w[1], (float)-w[2]}, {(float)n.x, (float)n.y, (float)n.z}, 0, d, false});
          }
        }
      }
    }
    size_t tot = 0; vector<size_t> of(P + 1, 0); for (int p = 0; p < P; p++) of[p + 1] = of[p] + loc[p].size(); tot = of[P]; out.resize(tot);
#pragma omp parallel for schedule(static, 1)
    for (int p = 0; p < P; p++) std::copy(loc[p].begin(), loc[p].end(), out.begin() + of[p]);
  }
  // the pairs closer than r that involve a moved corner, added to out: moved parts go into the grid, everything looks them up
  void contactsMoved(double r, vector<Contact>& out, const vector<V3>& x, const vector<char>& mv) const {
    int ne = (int)D.E.size(), nt = (int)D.T.size(); V3 lo = x[0], hi = x[0]; for (auto& p : x) { lo = {std::min(lo.x, p.x), std::min(lo.y, p.y), std::min(lo.z, p.z)}; hi = {std::max(hi.x, p.x), std::max(hi.y, p.y), std::max(hi.z, p.z)}; }
    double cell = std::max(0.42, r); lo = lo - V3{r, r, r}; hi = hi + V3{r, r, r}; double ic = 1 / cell; int nx = (int)((hi.x - lo.x) * ic) + 1, ny = (int)((hi.y - lo.y) * ic) + 1, nz = (int)((hi.z - lo.z) * ic) + 1; long nc = (long)nx * ny * nz;
    struct Bx { V3 a, b; int x0, x1, y0, y1, z0, z1; };
    auto box = [&](const int* v, int m, double q) { V3 l = x[v[0]], h = l; for (int j = 1; j < m; j++) { V3 p = x[v[j]]; l = {std::min(l.x, p.x), std::min(l.y, p.y), std::min(l.z, p.z)}; h = {std::max(h.x, p.x), std::max(h.y, p.y), std::max(h.z, p.z)}; } Bx b; b.a = l - V3{q, q, q}; b.b = h + V3{q, q, q}; auto cl = [](int i, int n) { return std::max(0, std::min(n - 1, i)); }; b.x0 = cl((int)((b.a.x - lo.x) * ic), nx); b.x1 = cl((int)((b.b.x - lo.x) * ic), nx); b.y0 = cl((int)((b.a.y - lo.y) * ic), ny); b.y1 = cl((int)((b.b.y - lo.y) * ic), ny); b.z0 = cl((int)((b.a.z - lo.z) * ic), nz); b.z1 = cl((int)((b.b.z - lo.z) * ic), nz); return b; };
    vector<int> me, mt; vector<char> fe(ne, 0); for (int e = 0; e < ne; e++) if (mv[D.E[e][0]] | mv[D.E[e][1]]) { me.push_back(e); fe[e] = 1; } for (int t = 0; t < nt; t++) if (mv[D.T[t][0]] | mv[D.T[t][1]] | mv[D.T[t][2]]) mt.push_back(t);
    auto fill = [&](const vector<int>& id, bool tri, double q, vector<int>& st, vector<int>& it, vector<Bx>& B) { B.resize(id.size()); st.assign(nc + 1, 0); auto each = [&](const Bx& b, auto f) { for (int i = b.x0; i <= b.x1; i++) for (int j = b.y0; j <= b.y1; j++) for (int l = b.z0; l <= b.z1; l++) f(((long)i * ny + j) * nz + l); };
      for (size_t i = 0; i < id.size(); i++) { B[i] = tri ? box(D.T[id[i]].data(), 3, q) : box(D.E[id[i]].data(), 2, q); each(B[i], [&](long q) { st[q + 1]++; }); } for (long q = 0; q < nc; q++) st[q + 1] += st[q]; it.resize(st[nc]); vector<int> pos(st.begin(), st.end() - 1); for (size_t i = 0; i < id.size(); i++) each(B[i], [&](long q) { it[pos[q]++] = (int)i; }); };
    vector<int> es, ei, ts, ti; vector<Bx> eb, tb; fill(me, false, r / 2, es, ei, eb); fill(mt, true, r, ts, ti, tb);
    vector<int> vs_(nc + 1, 0), vi_; { vector<int> mc, mi; for (int v = 0; v < V; v++) if (mv[v]) { V3 p = x[v]; long q = ((long)((p.x - lo.x) * ic) * ny + (long)((p.y - lo.y) * ic)) * nz + (long)((p.z - lo.z) * ic); mc.push_back((int)q); mi.push_back(v); vs_[q + 1]++; } for (long q = 0; q < nc; q++) vs_[q + 1] += vs_[q]; vi_.resize(mi.size()); vector<int> pos(vs_.begin(), vs_.end() - 1); for (size_t i = 0; i < mi.size(); i++) vi_[pos[mc[i]]++] = mi[i]; }
    vector<vector<Contact>> loc(P);
#pragma omp parallel
    {
      auto& O = loc[omp_get_thread_num()];
#pragma omp for schedule(dynamic, 256) nowait
      for (int g = 0; g < ne; g++) {
        Bx b = box(D.E[g].data(), 2, r / 2); int q0 = D.E[g][0], q1 = D.E[g][1];
        for (int i = b.x0; i <= b.x1; i++) for (int j = b.y0; j <= b.y1; j++) for (int l = b.z0; l <= b.z1; l++) { long q = ((long)i * ny + j) * nz + l;
          for (int z = es[q]; z < es[q + 1]; z++) { int o = ei[z], e = me[o]; if (fe[g] && e <= g) continue; const Bx& B = eb[o]; if (B.a.x > b.b.x || B.b.x < b.a.x || B.a.y > b.b.y || B.b.y < b.a.y || B.a.z > b.b.z || B.b.z < b.a.z) continue;
            if (std::max(B.x0, b.x0) != i || std::max(B.y0, b.y0) != j || std::max(B.z0, b.z0) != l) continue; int p0 = D.E[e][0], p1 = D.E[e][1]; if (p0 == q0 || p0 == q1 || p1 == q0 || p1 == q1) continue;
            double s, t, d = closestEE(x[p0], x[p1], x[q0], x[q1], s, t); if (d >= r) continue; V3 n = (1 / d) * ((x[p0] + s * (x[p1] - x[p0])) - (x[q0] + t * (x[q1] - x[q0])));
            O.push_back({{p0, p1, q0, q1}, {(float)(1 - s), (float)s, (float)(t - 1), (float)-t}, {(float)n.x, (float)n.y, (float)n.z}, 0, d, true}); } }
      }
      auto vt = [&](int v, int t) { auto& T = D.T[t]; if (T[0] == v || T[1] == v || T[2] == v) return; double w[3], d = closestVT(x[v], x[T[0]], x[T[1]], x[T[2]], w); if (d >= r) return; V3 n = (1 / d) * (x[v] - (w[0] * x[T[0]] + w[1] * x[T[1]] + w[2] * x[T[2]])); O.push_back({{v, T[0], T[1], T[2]}, {1, (float)-w[0], (float)-w[1], (float)-w[2]}, {(float)n.x, (float)n.y, (float)n.z}, 0, d, false}); };
#pragma omp for schedule(dynamic, 256) nowait
      for (int v = 0; v < V; v++) { V3 p = x[v]; long q = ((long)((p.x - lo.x) * ic) * ny + (long)((p.y - lo.y) * ic)) * nz + (long)((p.z - lo.z) * ic); for (int z = ts[q]; z < ts[q + 1]; z++) { const Bx& B = tb[ti[z]]; if (p.x < B.a.x || p.x > B.b.x || p.y < B.a.y || p.y > B.b.y || p.z < B.a.z || p.z > B.b.z) continue; vt(v, mt[ti[z]]); } }
      // moved corners against triangles that did not move
#pragma omp for schedule(dynamic, 64)
      for (int t = 0; t < nt; t++) { if (mv[D.T[t][0]] | mv[D.T[t][1]] | mv[D.T[t][2]]) continue; Bx b = box(D.T[t].data(), 3, r); for (int i = b.x0; i <= b.x1; i++) for (int j = b.y0; j <= b.y1; j++) for (int l = b.z0; l <= b.z1; l++) { long q = ((long)i * ny + j) * nz + l; for (int z = vs_[q]; z < vs_[q + 1]; z++) { int v = vi_[z]; V3 p = x[v]; if (p.x < b.a.x || p.x > b.b.x || p.y < b.a.y || p.y > b.b.y || p.z < b.a.z || p.z > b.b.z) continue; vt(v, t); } } }
    }
    for (auto& l : loc) out.insert(out.end(), l.begin(), l.end());
  }
  void edges() {
    int ne = (int)D.E.size(); ln.resize(ne); u.resize(ne); c.resize(ne);
#pragma omp parallel for schedule(static)
    for (int e = 0; e < ne; e++) { V3 d = x[D.E[e][0]] - x[D.E[e][1]]; ln[e] = norm(d); u[e] = (1 / ln[e]) * d; c[e] = ln[e] - L[e]; }
  }
  double maxStrain() const { double m = 0; for (double v : c) m = std::max(m, std::fabs(v)); return m; }
  vector<float> size;                                            // 1, or less at a corner whose triangles are still small: contacts there reach less far
  double phi(double d, double dh) const { double r = dh - d; return d < dh ? r * r / (d * dh) : 0; }
  double phi(double d) const { return phi(d, dhat); }
  void reaches() { long m = (long)C.size();
#pragma omp parallel for schedule(static)
    for (long i = 0; i < m; i++) { auto& q = C[i]; q.r = size.empty() ? (float)dhat : (float)dhat * std::min(std::min(size[q.i[0]], size[q.i[1]]), std::min(size[q.i[2]], size[q.i[3]])); } }
  double energy() const {
    double E = 0; int ne = (int)D.E.size(); long m = (long)C.size();
#pragma omp parallel for reduction(+ : E)
    for (int e = 0; e < ne; e++) E += lam[e] * c[e] + 0.5 * k * c[e] * c[e];
    double B = 0;
#pragma omp parallel for reduction(+ : B)
    for (long i = 0; i < m; i++) B += phi(C[i].d, C[i].r);
    return E + mu * B;
  }
  // the pairs within reach, from a list that is searched for again only when some corner has moved half its margin
  vector<Contact> near_; vector<V3> xl; double rl = 0, rlu = 0, margin = 0.35; long nList = 0, nPart = 0; vector<char> mv;
  void rebuild(double skin) {
    double t0 = now(); pair_r = dhat + skin; bool fresh = xl.size() != x.size() || rlu != pair_r; double half = 0.5 * margin * dhat; long moved = 0; mv.resize(V);
    if (!fresh) {
#pragma omp parallel for schedule(static) reduction(+ : moved)
      for (int v = 0; v < V; v++) { V3 q = x[v] - xl[v]; mv[v] = dot(q, q) > half * half; moved += mv[v]; } if (moved > V / 4) fresh = true; }
    if (fresh) { rlu = pair_r; rl = pair_r + margin * dhat; contacts(rl, near_, x); xl = x; nList++; }
    else if (moved) { for (int v = 0; v < V; v++) if (mv[v]) xl[v] = x[v]; size_t j = 0; for (size_t i = 0; i < near_.size(); i++) { auto& q = near_[i]; if (!(mv[q.i[0]] | mv[q.i[1]] | mv[q.i[2]] | mv[q.i[3]])) near_[j++] = q; } near_.resize(j); contactsMoved(rl, near_, xl, mv); nPart++; }
    long m = (long)near_.size(); static vector<vector<Contact>> loc; loc.resize(P);
#pragma omp parallel
    { auto& O = loc[omp_get_thread_num()]; O.clear();
#pragma omp for schedule(static)
      for (long i = 0; i < m; i++) { auto& q = near_[i]; V3 a = x[q.i[0]], b = x[q.i[1]], c = x[q.i[2]], d = x[q.i[3]];
        // cheap reject: the old normal still separates by more than the reach
        V3 n0{q.n[0], q.n[1], q.n[2]}; double g0 = dot(n0, a), g1 = dot(n0, b), g2 = dot(n0, c), g3 = dot(n0, d); double sep = q.ee ? std::min(g0, g1) - std::max(g2, g3) : g0 - std::max(g1, std::max(g2, g3)); if (sep > pair_r * 1.0001) continue;
        if (q.ee) { double s, t, D0 = closestEE(a, b, c, d, s, t); if (D0 >= pair_r) continue; V3 n = (1 / D0) * ((a + s * (b - a)) - (c + t * (d - c))); O.push_back({{q.i[0], q.i[1], q.i[2], q.i[3]}, {(float)(1 - s), (float)s, (float)(t - 1), (float)-t}, {(float)n.x, (float)n.y, (float)n.z}, 0, D0, true}); }
        else { double w[3], D0 = closestVT(a, b, c, d, w); if (D0 >= pair_r) continue; V3 n = (1 / D0) * (a - (w[0] * b + w[1] * c + w[2] * d)); O.push_back({{q.i[0], q.i[1], q.i[2], q.i[3]}, {1, (float)-w[0], (float)-w[1], (float)-w[2]}, {(float)n.x, (float)n.y, (float)n.z}, 0, D0, false}); } }
    }
    vector<size_t> of(P + 1, 0); for (int p = 0; p < P; p++) of[p + 1] = of[p] + loc[p].size(); C.resize(of[P]);
#pragma omp parallel for schedule(static, 1)
    for (int p = 0; p < P; p++) std::copy(loc[p].begin(), loc[p].end(), C.begin() + of[p]);
    minGap = 1e9; for (auto& q : C) minGap = std::min(minGap, q.d); reaches(); edges(); tBuild += now() - t0; }

  template <class F> void scatter(vector<V3>& y, F f) {          // f(thread, y_private) then add up
#pragma omp parallel
    {
      int p = omp_get_thread_num(); auto& q = priv[p]; q.assign(V, {0, 0, 0}); f(q);
#pragma omp barrier
#pragma omp for schedule(static)
      for (int v = 0; v < V; v++) { V3 s = priv[0][v]; for (int j = 1; j < P; j++) s = s + priv[j][v]; y[v] = s; }
    }
  }
  // Gauss-Newton direction at the current point
  int direction(int maxit, double tol, double ridge) {
    double t0 = now(); int ne = (int)D.E.size(); long m = (long)C.size(); static vector<V3> g, r, z, p, Hp; g.resize(V); r.resize(V); z.resize(V); p.resize(V); Hp.resize(V);
    static vector<double> kt; kt.resize(ne); static vector<std::array<double, 6>> M; static vector<vector<std::array<double, 6>>> Mp(256); M.resize(V);
#pragma omp parallel for schedule(static)
    for (int e = 0; e < ne; e++) kt[e] = std::max(0.0, (lam[e] + k * c[e]) / ln[e]);
#pragma omp parallel for schedule(static)
    for (long i = 0; i < m; i++) { double d = C[i].d, dh = C[i].r; C[i].h = d < dh ? (float)(mu * 2 * dh / (d * d * d)) : 0.f; }
    scatter(g, [&](vector<V3>& y) {
      int q = omp_get_thread_num(); auto& N = Mp[q]; N.assign(V, {0, 0, 0, 0, 0, 0});
#pragma omp for schedule(static) nowait
      for (int e = 0; e < ne; e++) { double f = lam[e] + k * c[e]; V3 w = f * u[e]; int a = D.E[e][0], b = D.E[e][1]; y[a] = y[a] + w; y[b] = y[b] - w; double s = k - kt[e]; V3 n = u[e]; double A[6] = {s * n.x * n.x + kt[e], s * n.x * n.y, s * n.x * n.z, s * n.y * n.y + kt[e], s * n.y * n.z, s * n.z * n.z + kt[e]}; for (int j = 0; j < 6; j++) { N[a][j] += A[j]; N[b][j] += A[j]; } }
#pragma omp for schedule(static)
      for (long i = 0; i < m; i++) { auto& q = C[i]; if (q.h == 0) continue; double f = mu * (1. / q.r - q.r / (q.d * q.d)); V3 n{q.n[0], q.n[1], q.n[2]}; double B[6] = {n.x * n.x, n.x * n.y, n.x * n.z, n.y * n.y, n.y * n.z, n.z * n.z}; for (int j = 0; j < 4; j++) { double w = q.w[j]; y[q.i[j]] = y[q.i[j]] + (f * w) * n; double h = q.h * w * w; auto& A = N[q.i[j]]; for (int l = 0; l < 6; l++) A[l] += h * B[l]; } }
    });
#pragma omp parallel for schedule(static)
    for (int v = 0; v < V; v++) { std::array<double, 6> A = {ridge, 0, 0, ridge, 0, ridge}; for (int j = 0; j < P; j++) for (int l = 0; l < 6; l++) A[l] += Mp[j][v][l];
      double a = A[0], b = A[1], cc = A[2], d = A[3], e = A[4], f = A[5], c0 = d * f - e * e, c1 = cc * e - b * f, c2 = b * e - cc * d, id = 1 / (a * c0 + b * c1 + cc * c2); M[v] = {c0 * id, c1 * id, c2 * id, (a * f - cc * cc) * id, (b * cc - a * e) * id, (a * d - b * b) * id}; }
    auto prec = [&](const vector<V3>& r, vector<V3>& z) { double s = 0;
#pragma omp parallel for schedule(static) reduction(+ : s)
      for (int v = 0; v < V; v++) { auto& A = M[v]; V3 q = r[v]; z[v] = {A[0] * q.x + A[1] * q.y + A[2] * q.z, A[1] * q.x + A[3] * q.y + A[4] * q.z, A[2] * q.x + A[4] * q.y + A[5] * q.z}; s += dot(q, z[v]); } return s; };
#pragma omp parallel for schedule(static)
    for (int v = 0; v < V; v++) { dx[v] = {0, 0, 0}; r[v] = -1 * g[v]; }
    double rz = prec(r, z), rz0 = rz; p = z; pg = z; int it = 0;
    for (; it < maxit && rz > tol * tol * rz0 && rz0 > 0; it++) {
      scatter(Hp, [&](vector<V3>& y) {
#pragma omp for schedule(static) nowait
        for (int e = 0; e < ne; e++) { int a = D.E[e][0], b = D.E[e][1]; V3 q = p[a] - p[b]; V3 w = ((k - kt[e]) * dot(u[e], q)) * u[e] + kt[e] * q; y[a] = y[a] + w; y[b] = y[b] - w; }
#pragma omp for schedule(static)
        for (long i = 0; i < m; i++) { auto& q = C[i]; if (q.h == 0) continue; V3 n{q.n[0], q.n[1], q.n[2]}; double s = q.w[0] * dot(n, p[q.i[0]]) + q.w[1] * dot(n, p[q.i[1]]) + q.w[2] * dot(n, p[q.i[2]]) + q.w[3] * dot(n, p[q.i[3]]); s *= q.h; for (int j = 0; j < 4; j++) y[q.i[j]] = y[q.i[j]] + (s * q.w[j]) * n; }
      });
      double pHp = 0;
#pragma omp parallel for schedule(static) reduction(+ : pHp)
      for (int v = 0; v < V; v++) { Hp[v] = Hp[v] + ridge * p[v]; pHp += dot(p[v], Hp[v]); }
      double a = rz / pHp;
#pragma omp parallel for schedule(static)
      for (int v = 0; v < V; v++) { dx[v] = dx[v] + a * p[v]; r[v] = r[v] - a * Hp[v]; }
      double nz = prec(r, z), be = nz / rz; rz = nz;
#pragma omp parallel for schedule(static)
      for (int v = 0; v < V; v++) p[v] = z[v] + be * p[v];
    }
    nCG += it; tCG += now() - t0; return it;
  }
  // shorten dx corner by corner so that no close pair can meet and no far pair can come within reach
  double filter(double keep = 0.2) {
    double t0 = now(), cap = 0.45 * pair_r; static vector<float> sc; sc.assign(V, 1.f); long m = (long)C.size();
#pragma omp parallel for schedule(static)
    for (int v = 0; v < V; v++) { double r = norm(dx[v]); if (r > cap) dx[v] = (cap / r) * dx[v]; }
    for (int pass = 0; pass < 40; pass++) {
      long bad = 0;
#pragma omp parallel reduction(+ : bad)
      {
        auto& S = privs[omp_get_thread_num()]; S.assign(V, 1.f);
#pragma omp for schedule(static)
        for (long i = 0; i < m; i++) {
          auto& q = C[i]; V3 n{q.n[0], q.n[1], q.n[2]}; double g[4], h[4]; for (int j = 0; j < 4; j++) { g[j] = dot(n, x[q.i[j]] - x[q.i[0]]); h[j] = dot(n, dx[q.i[j]]); }
          int na = q.ee ? 2 : 1; double A0 = 1e9, B0 = -1e9, need = 1; for (int j = 0; j < na; j++) A0 = std::min(A0, g[j]); for (int j = na; j < 4; j++) B0 = std::max(B0, g[j]);
          double base = A0 - B0, fl = keep * base; if (base <= 0) { need = 0; } else for (int a = 0; a < na; a++) for (int b = na; b < 4; b++) { double w = g[a] - g[b], y = h[a] - h[b]; if (w + y < fl) need = std::min(need, (w - fl) / -y); }
          if (need < 1) { bad++; float s = (float)std::max(0.0, need * 0.98); if (pass > 25) s *= 0.5f; for (int j = 0; j < 4; j++) S[q.i[j]] = std::min(S[q.i[j]], s); }
        }
#pragma omp for schedule(static)
        for (int v = 0; v < V; v++) { float s = 1; for (int j = 0; j < P; j++) s = std::min(s, privs[j][v]); if (s < 1) { dx[v] = (double)s * dx[v]; sc[v] *= s; } }
      }
      if (!bad) break; if (pass == 39) for (auto& d : dx) d = {0, 0, 0};
    }
    double s = 0; for (float v : sc) s += v; tFilt += now() - t0; return s / V;
  }
  // does any edge pass through a triangle, among the parts that touch the corners in W (which must be few)?
  static bool pierces(V3 p, V3 q, V3 a, V3 b, V3 c) { V3 n = cross(b - a, c - a); double s = dot(n, p - a), t = dot(n, q - a); if (s * t > 0) return false; V3 d = q - p; double u = dot(d, cross(a - p, b - p)), v = dot(d, cross(b - p, c - p)), w = dot(d, cross(c - p, a - p)); return (u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0); }
  bool crossesAt(const vector<int>& W) const {
    vector<int> t1, e1; auto in = [&](int v) { for (int w : W) if (w == v) return true; return false; }; V3 lo{1e9, 1e9, 1e9}, hi{-1e9, -1e9, -1e9}; auto grow = [&](int v) { V3 p = x[v]; lo = {std::min(lo.x, p.x), std::min(lo.y, p.y), std::min(lo.z, p.z)}; hi = {std::max(hi.x, p.x), std::max(hi.y, p.y), std::max(hi.z, p.z)}; };
    for (size_t t = 0; t < D.T.size(); t++) if (in(D.T[t][0]) || in(D.T[t][1]) || in(D.T[t][2])) { t1.push_back((int)t); for (int v : D.T[t]) grow(v); } for (size_t e = 0; e < D.E.size(); e++) if (in(D.E[e][0]) || in(D.E[e][1])) e1.push_back((int)e);
    auto far = [&](const int* v, int m) { for (int d = 0; d < 3; d++) { double l = 1e9, h = -1e9; for (int j = 0; j < m; j++) { double q = (&x[v[j]].x)[d]; l = std::min(l, q); h = std::max(h, q); } if (l > (&hi.x)[d] || h < (&lo.x)[d]) return true; } return false; };
    auto test = [&](int e, int t) { int p = D.E[e][0], q = D.E[e][1]; auto& T = D.T[t]; for (int v : T) if (v == p || v == q) return false; return pierces(x[p], x[q], x[T[0]], x[T[1]], x[T[2]]); };
    for (size_t e = 0; e < D.E.size(); e++) { if (far(D.E[e].data(), 2)) continue; for (int t : t1) if (test((int)e, t)) return true; }
    for (size_t t = 0; t < D.T.size(); t++) { if (far(D.T[t].data(), 3)) continue; for (int e : e1) if (test(e, (int)t)) return true; } return false;
  }
  long crossings() const {                                       // every edge against every triangle nearby, for the final check
    long bad = 0; vector<vector<int>> cell; V3 lo = x[0], hi = x[0]; for (auto& p : x) { lo = {std::min(lo.x, p.x), std::min(lo.y, p.y), std::min(lo.z, p.z)}; hi = {std::max(hi.x, p.x), std::max(hi.y, p.y), std::max(hi.z, p.z)}; } const double c0 = 0.5; int nx = (int)((hi.x - lo.x) / c0) + 1, ny = (int)((hi.y - lo.y) / c0) + 1, nz = (int)((hi.z - lo.z) / c0) + 1; cell.resize((size_t)nx * ny * nz);
    auto each = [&](const int* v, int m, auto f) { int a[3], b[3]; for (int d = 0; d < 3; d++) { double l = 1e9, h = -1e9; for (int j = 0; j < m; j++) { double q = (&x[v[j]].x)[d] - (&lo.x)[d]; l = std::min(l, q); h = std::max(h, q); } a[d] = (int)(l / c0); b[d] = (int)(h / c0); } for (int i = a[0]; i <= b[0]; i++) for (int j = a[1]; j <= b[1]; j++) for (int k = a[2]; k <= b[2]; k++) if (f(((size_t)i * ny + j) * nz + k)) return true; return false; };
    for (size_t t = 0; t < D.T.size(); t++) each(D.T[t].data(), 3, [&](size_t q) { cell[q].push_back((int)t); return false; });
#pragma omp parallel for schedule(dynamic, 256) reduction(+ : bad)
    for (size_t e = 0; e < D.E.size(); e++) { int p = D.E[e][0], q = D.E[e][1]; vector<int> seen; each(D.E[e].data(), 2, [&](size_t z) { for (int t : cell[z]) { auto& T = D.T[t]; if (T[0] == p || T[0] == q || T[1] == p || T[1] == q || T[2] == p || T[2] == q) continue; if (std::find(seen.begin(), seen.end(), t) != seen.end()) continue; if (pierces(x[p], x[q], x[T[0]], x[T[1]], x[T[2]])) { seen.push_back(t); bad++; } } return false; }); }
    return bad;
  }
  // one step; returns the mean fraction of the wanted step that was taken. If the filtered direction does not go down,
  // the preconditioned gradient does (its matrix is one block a corner, so scaling corners keeps it a descent direction).
  long nBack = 0, nFall = 0; double dual = 0; vector<double> dlam;   // dual > 0: multipliers follow the length equations as the linear solve left them
  double step(int cgit, double cgtol, double ridge, double skin) {
    double E0 = energy(); direction(cgit, cgtol, ridge); if (dual > 0) { int ne = (int)D.E.size(); dlam.resize(ne);
#pragma omp parallel for schedule(static)
      for (int e = 0; e < ne; e++) dlam[e] = k * (c[e] + dot(u[e], dx[D.E[e][0]] - dx[D.E[e][1]])); }
    double fr = filter(); static vector<V3> x0; x0 = x;
    for (int tr = 0; tr < 5; tr++) {
      if (tr == 2) { x = x0; rebuild(skin); dx = pg; fr = filter(); nFall++; }
      double a = tr < 2 ? std::pow(0.35, tr) : std::pow(0.3, tr - 2);
#pragma omp parallel for schedule(static)
      for (int v = 0; v < V; v++) x[v] = x0[v] + a * dx[v];
      rebuild(skin); double E1 = energy(); if (E1 <= E0 + 1e-6 * std::fabs(E0) + 1e-14) { nStep++; if (dual > 0 && tr < 2) for (size_t e = 0; e < lam.size(); e++) lam[e] = std::max(-lamMax, std::min(lamMax, lam[e] + dual * a * dlam[e])); return fr * a; } nBack++;
    }
    x = x0; rebuild(skin); nStep++; return 0;
  }
  void multipliers(double rate) { for (size_t e = 0; e < lam.size(); e++) lam[e] = std::max(-lamMax, std::min(lamMax, lam[e] + rate * k * c[e])); }
  // edges to L exactly: Newton with minimum-norm corrections (CG on the length equations)
  double polish(int its) {
    int ne = (int)D.E.size(); vector<double> y(ne), r(ne), p(ne), q(ne); vector<V3> f(V);
    for (int it = 0; it < its; it++) {
      edges(); double w = maxStrain(); if (w < 2e-15) break; std::fill(y.begin(), y.end(), 0.); for (int e = 0; e < ne; e++) r[e] = -c[e]; p = r; double rr = 0; for (double v : r) rr += v * v; double r0 = rr;
      for (int j = 0; j < 2000 && rr > 1e-20 * r0; j++) {
        std::fill(f.begin(), f.end(), V3{0, 0, 0}); for (int e = 0; e < ne; e++) { f[D.E[e][0]] = f[D.E[e][0]] + p[e] * u[e]; f[D.E[e][1]] = f[D.E[e][1]] - p[e] * u[e]; }
        double pq = 0; for (int e = 0; e < ne; e++) { q[e] = dot(u[e], f[D.E[e][0]] - f[D.E[e][1]]); pq += p[e] * q[e]; } double a = rr / pq, n2 = 0;
        for (int e = 0; e < ne; e++) { y[e] += a * p[e]; r[e] -= a * q[e]; n2 += r[e] * r[e]; } double b = n2 / rr; rr = n2; for (int e = 0; e < ne; e++) p[e] = r[e] + b * p[e];
      }
      std::fill(f.begin(), f.end(), V3{0, 0, 0}); for (int e = 0; e < ne; e++) { f[D.E[e][0]] = f[D.E[e][0]] + y[e] * u[e]; f[D.E[e][1]] = f[D.E[e][1]] - y[e] * u[e]; } for (int v = 0; v < V; v++) x[v] = x[v] + f[v];
    }
    xl.clear(); edges(); return maxStrain();
  }
};
