// Roll a never-rejoining sheet of n full layers by growing, cutting and growing again.
//   ./roll --to 8 --seed 1 --out DIR [--from FILE] [--threads k] [--minutes m]
// Every corner of a new layer starts as a bud where there is most room ahead, and its edges are lengthened to 1 while
// the barrier solver keeps the rest of the sheet out of the way. All the time the most strained rim stars are cut off
// and planted again elsewhere; a star that keeps failing takes the branch it stands on with it, and so on inwards.
#include "solver.hpp"
#include <map>
#include <random>
#include <string>
#include <sys/stat.h>
using std::string; typedef std::pair<int, int> Star;               // (layer of the new corners, number of the rim corner they stand on)
static std::map<string, string> opt; static double num(const char* k, double d) { auto i = opt.find(k); return i == opt.end() ? d : atof(i->second.c_str()); }
static string str(const char* k, const char* d) { auto i = opt.find(k); return i == opt.end() ? d : i->second; }
bool save(const string& f, const vector<V3>& x, int n) { string t = f + ".tmp"; FILE* h = fopen(t.c_str(), "wb"); if (!h) return false; int hd[2] = {n, (int)x.size()}; fwrite(hd, 4, 2, h); fwrite(x.data(), 24, x.size(), h); fclose(h); return rename(t.c_str(), f.c_str()) == 0; }
bool load(const string& f, vector<V3>& x, int& n) { FILE* h = fopen(f.c_str(), "rb"); if (!h) return false; int hd[2]; bool ok = fread(hd, 4, 2, h) == 2; n = hd[0]; x.resize(hd[1]); ok = ok && fread(x.data(), 24, x.size(), h) == x.size(); fclose(h); return ok; }

// what is where, for looking ahead: cells holding the sheet's edges and triangles
struct Room {
  Solver& S; const Disk& D; double c0 = 0.4; V3 lo; int nx, ny, nz; vector<vector<int>> ct, ce; vector<vector<int>> Ev, Tv;
  Room(Solver& S_) : S(S_), D(S_.D), Ev(S_.V), Tv(S_.V) { for (size_t e = 0; e < D.E.size(); e++) for (int v : D.E[e]) Ev[v].push_back((int)e); for (size_t t = 0; t < D.T.size(); t++) for (int v : D.T[t]) Tv[v].push_back((int)t); }
  void build() { lo = {1e9, 1e9, 1e9}; V3 hi{-1e9, -1e9, -1e9}; for (int v = 0; v < S.V; v++) if (S.on[v]) { V3 p = S.x[v]; lo = {std::min(lo.x, p.x), std::min(lo.y, p.y), std::min(lo.z, p.z)}; hi = {std::max(hi.x, p.x), std::max(hi.y, p.y), std::max(hi.z, p.z)}; }
    lo = lo - V3{1, 1, 1}; hi = hi + V3{1, 1, 1}; nx = (int)((hi.x - lo.x) / c0) + 1; ny = (int)((hi.y - lo.y) / c0) + 1; nz = (int)((hi.z - lo.z) / c0) + 1; ct.assign((size_t)nx * ny * nz, {}); ce.assign(ct.size(), {}); for (size_t t = 0; t < D.T.size(); t++) if (S.onT[t]) putT((int)t); for (size_t e = 0; e < D.E.size(); e++) if (S.onE[e]) putE((int)e); }
  void putT(int t) { V3 P[3]; for (int j = 0; j < 3; j++) P[j] = S.x[D.T[t][j]]; each(P, 3, [&](size_t q) { ct[q].push_back(t); return false; }); }
  void putE(int e) { V3 P[2]; for (int j = 0; j < 2; j++) P[j] = S.x[D.E[e][j]]; each(P, 2, [&](size_t q) { ce[q].push_back(e); return false; }); }
  void add(int v) { for (int e : Ev[v]) if (S.on[D.E[e][0]] && S.on[D.E[e][1]]) { S.onE[e] = 1; putE(e); } for (int t : Tv[v]) if (S.on[D.T[t][0]] && S.on[D.T[t][1]] && S.on[D.T[t][2]]) { S.onT[t] = 1; putT(t); } }   // v has just appeared
  template <class F> bool each(const V3* P, int m, F f) const { int a[3], b[3], N[3] = {nx, ny, nz}; for (int d = 0; d < 3; d++) { double l = 1e9, h = -1e9; for (int j = 0; j < m; j++) { double q = (&P[j].x)[d] - (&lo.x)[d]; l = std::min(l, q); h = std::max(h, q); } a[d] = std::max(0, (int)std::floor(l / c0)); b[d] = std::min(N[d] - 1, (int)std::floor(h / c0)); } for (int i = a[0]; i <= b[0]; i++) for (int j = a[1]; j <= b[1]; j++) for (int k = a[2]; k <= b[2]; k++) if (f(((size_t)i * ny + j) * nz + k)) return true; return false; }
  // does the triangle P (corner numbers id, -1 for a corner that is not there yet) meet the sheet away from its own corners?
  bool hits(const V3* P, const int* id) const { auto& x = S.x; auto own = [&](int v) { return v == id[0] || v == id[1] || v == id[2]; };
    if (each(P, 3, [&](size_t q) { for (int e : ce[q]) { int a = D.E[e][0], b = D.E[e][1]; if (!S.on[a] || !S.on[b] || own(a) || own(b)) continue; if (Solver::pierces(x[a], x[b], P[0], P[1], P[2])) return true; } return false; })) return true;
    return each(P, 3, [&](size_t q) { for (int t : ct[q]) { auto& T = D.T[t]; if (!S.on[T[0]] || !S.on[T[1]] || !S.on[T[2]]) continue; for (int j = 0; j < 3; j++) { int a = id[j], b = id[(j + 1) % 3]; if (a >= 0 && (T[0] == a || T[1] == a || T[2] == a)) continue; if (b >= 0 && (T[0] == b || T[1] == b || T[2] == b)) continue; if (Solver::pierces(P[j], P[(j + 1) % 3], x[T[0]], x[T[1]], x[T[2]])) return true; } } return false; }); }
  // is a point at least r away from every triangle that does not hold one of the two corners given?
  bool clear(V3 p, double r, int a, int b) const { V3 P[2] = {p - V3{r, r, r}, p + V3{r, r, r}}; return !each(P, 2, [&](size_t q) { for (int t : ct[q]) { auto& T = D.T[t]; if (!S.on[T[0]] || !S.on[T[1]] || !S.on[T[2]] || T[0] == a || T[1] == a || T[2] == a || T[0] == b || T[1] == b || T[2] == b) continue; double w[3]; if (closestVT(p, S.x[T[0]], S.x[T[1]], S.x[T[2]], w) < r) return true; } return false; }); }
};

struct Roll {
  Solver S; Disk D; int n; vector<Disk> lev; vector<int> up, upi, at; vector<double> tv, L0; Room* R = 0; std::mt19937_64 rng; vector<vector<int>> count, born; long nCut = 0, nPlant = 0, nFail = 0; int it = 0; double roomSum = 0; long roomN = 0; vector<int> cutAt;
  // up[w] = layer of w, upi[w] = the star it was made in (its apexes: the first of the two), at[w] = number of w on its rim
  void setup(int n_) { n = n_; lev.assign(n + 1, {}); for (int l = 1; l <= n; l++) lev[l] = makeDisk(l); D = lev[n]; upi.assign(D.V, -1); at.assign(D.V, -1); tv.assign(D.V, 1); L0.assign(D.E.size(), 1); count.assign(n + 1, {}); born.assign(n + 1, {}); cutAt.assign(n + 1, 0);
    for (int l = 2; l <= n; l++) { auto& d = lev[l]; int m = (int)d.prim.size(); count[l].assign(m, 0); born[l].assign(m, -1000000); for (int i = 0; i < m; i++) { at[d.prim[i]] = i; upi[d.apex[i]] = i; for (int w : d.extra[i]) upi[w] = i; } } S.init(D); delete R; R = new Room(S); }
  vector<int> kids(int l, int i) const { auto& d = lev[l]; int m = (int)d.prim.size(); vector<int> W = d.extra[i]; W.push_back(d.apex[(i + m - 1) % m]); W.push_back(d.apex[i]); return W; }
  void kill(int w) { if (!S.on[w]) return; S.on[w] = 0; tv[w] = 0; int l = D.ring[w] + 1; if (l <= n && at[w] >= 0) for (int q : kids(l, at[w])) kill(q); }
  void cut(int l, int i) { for (int w : kids(l, i)) kill(w); nCut++; cutAt[l]++; }
  bool grown(int v) const { return S.on[v] && tv[v] >= 0.999; }
  double U() { return std::uniform_real_distribution<double>(0, 1)(rng); } V3 rnd() { std::normal_distribution<double> N(0, 1); return unit(V3{N(rng), N(rng), N(rng)}); }
  // direction from v to where the corner w of a triangle v-o-w will be when that triangle is full size
  V3 full(int v, int o, int w) const { V3 mid = 0.5 * (S.x[v] + S.x[o]), e = unit(S.x[o] - S.x[v]), h = S.x[w] - mid; h = unit(h - dot(h, e) * e); return 0.5 * e + std::sqrt(0.75) * h; }
  // the two directions at 60 degrees to both p and q (or the best there is)
  static V3 third(V3 p, V3 q, int side) { double c = dot(p, q), a = 0.5 / (1 + c), b2 = 1 - a * a * 2 * (1 + c); V3 w = cross(p, q); double s = norm(w); if (b2 <= 0 || s < 1e-9) return unit(p + q); return a * (p + q) + ((side ? 1 : -1) * std::sqrt(b2) / s) * w; }
  bool tri(int a, int b, int c) const { V3 P[3] = {S.x[a], S.x[b], S.x[c]}; int id[3] = {a, b, c}; return R->hits(P, id); }
  // How well does a triangle at x[v] with full-size far corners p, q (relative to v) fit? The largest of a few sizes at which it meets nothing.
  double fits(int v, int b, V3 p, V3 q) const { int id[3] = {v, b, -1}; for (double g : {1., 0.6, 0.3, 0.12}) { V3 P[3] = {S.x[v], b >= 0 ? S.x[b] : S.x[v] + g * p, b >= 0 ? S.x[v] + 0.5 * (S.x[b] - S.x[v]) + g * q : S.x[v] + g * q}; if (!R->hits(P, id)) return g; } return 0; }
  // how close would a new corner come to the sheet (as a share of `reach`, at most 1)?
  double reach = 0.1; double space(V3 p, int a, int b) const { double r = reach; V3 P[2] = {p - V3{r, r, r}, p + V3{r, r, r}}; R->each(P, 2, [&](size_t q) { for (int t : R->ct[q]) { auto& T = D.T[t]; if (!S.on[T[0]] || !S.on[T[1]] || !S.on[T[2]] || T[0] == a || T[1] == a || T[2] == a || T[0] == b || T[1] == b || T[2] == b) continue; double w[3]; r = std::min(r, closestVT(p, S.x[T[0]], S.x[T[1]], S.x[T[2]], w)); } return false; }); return r / reach; }
  struct Fan { float s = 1e9f; V3 d[2]; };
  // everything a run needs to go on later
  void keep(const string& f) { FILE* h = fopen((f + ".tmp").c_str(), "wb"); if (!h) return; int hd[3] = {n, D.V, (int)D.E.size()}; double pr[2] = {S.mu, S.dhat}; fwrite(hd, 4, 3, h); fwrite(pr, 8, 2, h); fwrite(S.x.data(), 24, D.V, h); fwrite(tv.data(), 8, D.V, h); fwrite(S.on.data(), 1, D.V, h); fwrite(S.L.data(), 8, D.E.size(), h); fwrite(L0.data(), 8, D.E.size(), h); fclose(h); rename((f + ".tmp").c_str(), f.c_str()); }
  bool resume(const string& f) { FILE* h = fopen(f.c_str(), "rb"); if (!h) return false; int hd[3]; double pr[2]; bool ok = fread(hd, 4, 3, h) == 3 && hd[0] == n && hd[1] == D.V && fread(pr, 8, 2, h) == 2 && fread(S.x.data(), 24, D.V, h) == (size_t)D.V && fread(tv.data(), 8, D.V, h) == (size_t)D.V && fread(S.on.data(), 1, D.V, h) == (size_t)D.V && fread(S.L.data(), 8, D.E.size(), h) == D.E.size() && fread(L0.data(), 8, D.E.size(), h) == D.E.size(); fclose(h); return ok; }
  int nHinge = 24, nKeep = 7, nTurn = 6; double heat = 0.15; long nWhole = 0;
  // Stars i0 .. i0 + len - 1 of layer l want their private corners, and the rim edges between them their apexes. Exact
  // full-size shapes only: a hinge angle for each apex, then private corners at 60 degrees from their neighbours. The
  // chain of choices with the least trouble (triangles that do not fit at full size, corners close to the sheet, angles
  // off 60 degrees, some noise) comes from dynamic programming along the rim. What fits is put there at full size.
  void plan(int l, int i0, int len, double h0) {
    auto& d = lev[l]; int m = (int)d.prim.size(); auto& x = S.x; struct Ap { double s; V3 d; double g; }; vector<vector<Ap>> A(len + 1); vector<char> fixedA(len + 1, 0), openA(len + 1, 0);   // A[k]: apex left of star k (k = len: right of the last)
    vector<uint64_t> sd(2 * len + 2); for (auto& q : sd) q = rng();
#pragma omp parallel for schedule(dynamic, 4)
    for (int k = 0; k <= len; k++) { int j = ((i0 + k - 1) % m + m) % m, a = d.prim[j], b = d.prim[(j + 1) % m], w = d.apex[j]; V3 mid = 0.5 * (x[a] + x[b]); if (S.on[w]) { V3 e = unit(x[b] - x[a]), h = x[w] - mid; h = unit(h - dot(h, e) * e); A[k] = {{0, h, 1}}; fixedA[k] = 1; continue; } if (!grown(a) || !grown(b)) { openA[k] = 1; continue; }
      std::mt19937_64 rg(sd[k]); std::uniform_real_distribution<double> u(0, 1); V3 e = unit(x[b] - x[a]); int o = -1; for (int t : R->Tv[a]) { auto& T = D.T[t]; if ((T[0] == b || T[1] == b || T[2] == b) && S.on[T[0]] && S.on[T[1]] && S.on[T[2]]) for (int q : T) if (q != a && q != b) o = q; } if (o < 0) { openA[k] = 1; continue; }
      V3 a0 = mid - x[o]; a0 = unit(a0 - dot(a0, e) * e); V3 a1 = cross(e, a0); double off = u(rg); for (int t = 0; t < nHinge; t++) { double th = -2.9 + 5.8 * (t + off) / nHinge; V3 dd = cos(th) * a0 + sin(th) * a1; double g = fits(a, b, dd, std::sqrt(0.75) * dd); A[k].push_back({(1 - g) + (g == 1 ? 0.4 * (1 - space(mid + std::sqrt(0.75) * dd, a, b)) : 0.4) + heat * u(rg), dd, g}); }
      std::sort(A[k].begin(), A[k].end(), [](const Ap& p, const Ap& q) { return p.s < q.s; }); if ((int)A[k].size() > nKeep) A[k].resize(nKeep); }
    vector<vector<Fan>> B(len);
#pragma omp parallel for schedule(dynamic, 1)
    for (int k = 0; k < len; k++) { int i = (i0 + k) % m, v = d.prim[i]; if (openA[k] || openA[k + 1] || !grown(v)) continue; int vl = d.prim[(i + m - 1) % m], vr = d.prim[(i + 1) % m], nx = (int)d.extra[i].size(); std::mt19937_64 rg(sd[len + 1 + k]); std::uniform_real_distribution<double> u(0, 1); auto off60 = [](V3 p, V3 q) { return std::fabs(std::acos(std::max(-1., std::min(1., dot(p, q)))) / 1.0472 - 1); };
      auto &L = A[k], &Rr = A[k + 1]; B[k].assign(L.size() * Rr.size(), {}); V3 el = 0.5 * unit(x[vl] - x[v]), er = 0.5 * unit(x[vr] - x[v]); double s3 = std::sqrt(0.75);
      for (size_t p = 0; p < L.size(); p++) { V3 Cl = unit(el + s3 * L[p].d); struct E0 { V3 d; double s; }; vector<E0> E; if (nx == 2) { V3 w0 = unit(cross(Cl, V3{0.36, 0.48, 0.8})), w1 = cross(Cl, w0); double off = u(rg); for (int t = 0; t < nTurn; t++) { double f = 2 * M_PI * (t + off) / nTurn; V3 dd = 0.5 * Cl + s3 * (cos(f) * w0 + sin(f) * w1); double g = fits(v, -1, Cl, dd); if (g < 0.2 && t > 1) continue; E.push_back({dd, (1 - g) + (g == 1 ? 0.4 * (1 - space(x[v] + dd, v, v)) : 0.4)}); } }
        for (size_t q = 0; q < Rr.size(); q++) { V3 Cr = unit(er + s3 * Rr[q].d); Fan& F = B[k][p * Rr.size() + q];
          if (nx == 1) for (int sd2 = 0; sd2 < 2; sd2++) { V3 dd = unit(third(Cl, Cr, sd2)); double pen = 2 * (off60(Cl, dd) + off60(dd, Cr)) + heat * u(rg); if (pen > F.s) continue; double g1 = fits(v, -1, Cl, dd), g2 = g1 > 0 ? fits(v, -1, dd, Cr) : 0; pen += 2 - g1 - g2 + (g1 == 1 && g2 == 1 ? 0.4 * (1 - space(x[v] + dd, v, v)) : 0.4); if (pen < F.s) { F.s = (float)pen; F.d[0] = dd; } }
          else for (auto& e0 : E) for (int sd2 = 0; sd2 < 2; sd2++) { V3 dd = unit(third(e0.d, Cr, sd2)); double pen = e0.s + 2 * (off60(e0.d, dd) + off60(dd, Cr)) + heat * u(rg); if (pen > F.s) continue; if (Solver::pierces(Cl, e0.d, V3{0, 0, 0}, dd, Cr) || Solver::pierces(dd, Cr, V3{0, 0, 0}, Cl, e0.d)) continue; double g1 = fits(v, -1, e0.d, dd), g2 = g1 > 0 ? fits(v, -1, dd, Cr) : 0; pen += 2 - g1 - g2 + (g1 == 1 && g2 == 1 ? 0.4 * (1 - space(x[v] + dd, v, v)) : 0.4); if (pen < F.s) { F.s = (float)pen; F.d[0] = e0.d; F.d[1] = dd; } } } } }
    // the best chain
    vector<vector<double>> cost(len + 1); vector<vector<int>> from(len + 1); for (int k = 0; k <= len; k++) { size_t z = std::max<size_t>(1, A[k].size()); cost[k].assign(z, 1e18); from[k].assign(z, 0); for (size_t q = 0; q < z; q++) { double own = A[k].empty() ? 0 : A[k][q].s; if (!k) { cost[k][q] = own; continue; } for (size_t p = 0; p < cost[k - 1].size(); p++) { double c = cost[k - 1][p] + own + (B[k - 1].empty() ? 0 : std::min(20.f, B[k - 1][p * z + q].s)); if (c < cost[k][q]) { cost[k][q] = c; from[k][q] = (int)p; } } } }
    vector<int> pick(len + 1); pick[len] = (int)(std::min_element(cost[len].begin(), cost[len].end()) - cost[len].begin()); for (int k = len; k > 0; k--) pick[k - 1] = from[k][pick[k]];
    roomSum += cost[len][pick[len]]; roomN += len;
    // put them there, each checked against everything that is there by now: at full size if that goes, else as a bud
    for (int k = 0; k <= len; k++) { if (fixedA[k] || openA[k]) continue; int j = ((i0 + k - 1) % m + m) % m, a = d.prim[j], b = d.prim[(j + 1) % m], w = d.apex[j]; V3 mid = 0.5 * (x[a] + x[b]); bool ok = false; S.on[w] = 1;
      for (int z = 0; z < 4 && !ok; z++) for (size_t c = 0; c < A[k].size() && !ok; c++) { auto& ap = A[k][(pick[k] + c) % A[k].size()]; if (z == 0 && (c || ap.g < 1)) break; double h = z == 0 ? std::sqrt(0.75) : h0 * (double[]){1, 1, .3, .08}[z]; x[w] = mid + h * ap.d; if (!R->clear(x[w], z == 0 ? 0.02 : 0.15 * h, a, b) || tri(a, b, w)) continue; ok = true; S.appear(w, x[w]); tv[w] = z == 0 ? 1 : 0; nWhole += z == 0; }
      if (ok) { R->add(w); nPlant++; born[l][j] = born[l][(j + 1) % m] = it; } else { S.on[w] = 0; nFail++; } }
    for (int k = 0; k < len; k++) { int i = (i0 + k) % m, v = d.prim[i], wl = d.apex[(i + m - 1) % m], wr = d.apex[i]; auto& X = d.extra[i]; int nx = (int)X.size(); if (B[k].empty() || !S.on[wl] || !S.on[wr] || S.on[X[0]]) continue; Fan F = B[k][pick[k] * A[k + 1].size() + pick[k + 1]]; V3 Cl = full(v, d.prim[(i + m - 1) % m], wl), Cr = full(v, d.prim[(i + 1) % m], wr); for (int w : X) S.on[w] = 1; bool ok = false, whole = F.s < 2 && tv[wl] >= 1 && tv[wr] >= 1;
      for (int z = whole ? 0 : 1; z < 4 && !ok; z++) for (int c = 0; c < (z ? 20 : 1) && !ok; c++) { double h = z == 0 ? 1 : h0 * (double[]){1, 1, .3, .08}[z]; V3 q[2] = {F.d[0], F.d[1]}; if (F.s > 1e8 || c) { V3 jt = 0.2 * c * rnd(); if (nx == 1) q[0] = unit(third(Cl, Cr, c & 1) + jt); else { q[0] = 0.5 * Cl + std::sqrt(0.75) * unit(cross(Cl, rnd())); q[1] = third(q[0], Cr, c & 1); } } for (int y = 0; y < nx; y++) x[X[y]] = x[v] + h * q[y]; bool bad = false; for (int w : X) if (!R->clear(x[w], z == 0 ? 0.02 : 0.1 * h, v, v)) bad = true;
          if (bad || tri(v, wl, X[0]) || tri(v, X[nx - 1], wr) || (nx == 2 && (tri(v, X[0], X[1]) || Solver::pierces(x[wl], x[X[0]], x[v], x[X[1]], x[wr]) || Solver::pierces(x[X[1]], x[wr], x[v], x[wl], x[X[0]])))) continue; ok = true; for (int w : X) { S.appear(w, x[w]); tv[w] = z == 0 ? 1 : 0; nWhole += z == 0; } }
      if (ok) { for (int w : X) R->add(w); nPlant++; born[l][i] = it; } else { for (int w : X) S.on[w] = 0; nFail++; if (U() < 0.3) { cutQuiet.push_back({l, i}); } } }
  }
  vector<Star> cutQuiet;
  // wherever a corner is missing and what it stands on is full grown
  int plant(double h0) {
    bool any = false; for (int v = 0; v < D.V; v++) any |= !S.on[v]; if (!any) return 0;
    for (int l = 2; l <= n; l++) { auto& d = lev[l]; int m = (int)d.prim.size(); for (int j = 0; j < m; j++) if (!S.on[d.apex[j]]) for (int i : {j, (j + 1) % m}) for (int w : d.extra[i]) kill(w); }   // a fan is planted as a whole
    vector<char> was = S.on; S.refresh(); R->build(); long p0 = nPlant; cutQuiet.clear();
    for (int l = 2; l <= n; l++) { auto& d = lev[l]; int m = (int)d.prim.size(); vector<char> need(m, 0); int have = 0; for (int i = 0; i < m; i++) { need[i] = !S.on[d.extra[i][0]] && grown(d.prim[i]); have += !need[i]; } if (have == m) continue; int s0 = 0; if (have) while (need[s0]) s0++; else s0 = (int)(rng() % m);
      for (int z = 0; z < m;) { int i = (s0 + z) % m; if (!need[i]) { z++; continue; } int len = 0; while (z + len < m && need[(s0 + z + len) % m]) len++; plan(l, i, len, h0); z += len; } }
    for (auto& q : cutQuiet) for (int w : kids(q.first, q.second)) kill(w);
    S.refresh(); for (size_t e = 0; e < D.E.size(); e++) { int a = D.E[e][0], b = D.E[e][1]; if (S.onE[e] && (!was[a] || !was[b])) L0[e] = norm(S.x[a] - S.x[b]); } return (int)(nPlant - p0);
  }
  double smin = 0.1;
  void lengths() { for (int v = 0; v < D.V; v++) S.size[v] = (float)std::max(smin, tv[v]); S.reaches(); for (size_t e = 0; e < D.E.size(); e++) { double s = std::min(tv[D.E[e][0]], tv[D.E[e][1]]); S.L[e] = s >= 1 ? 1 : std::sqrt(L0[e] * L0[e] + (1 - L0[e] * L0[e]) * s * s); } S.edges(); }
};

int main(int argc, char** argv) {
  for (int i = 1; i < argc; i++) if (!strncmp(argv[i], "--", 2)) { string k = argv[i] + 2; if (i + 1 < argc && strncmp(argv[i + 1], "--", 2)) opt[k] = argv[++i]; else opt[k] = "1"; }
  int th = (int)num("threads", 0); if (th > 0) omp_set_num_threads(th); setvbuf(stdout, 0, _IOLBF, 0); double T0 = now(), minutes = num("minutes", 1e9);
  int to = (int)num("to", 7), n = 1; string out = str("out", "run"); mkdir(out.c_str(), 0755); Roll Q; Q.rng.seed((uint64_t)num("seed", 1)); vector<V3> x; if (opt.count("from")) { if (!load(opt["from"], x, n)) { printf("cannot read %s\n", opt["from"].c_str()); return 2; } } else { x.resize(8); x[0] = {0, 0, 0}; for (int i = 0; i < 7; i++) { double a = 2 * M_PI * i / 7; x[1 + i] = unit(V3{cos(a), sin(a), 0.3 * (Q.U() + Q.U() - 1)}); } }
  const double tol = num("tol", 0.02), mu = num("mu", 3e-5), dt = num("dt", 0.03), creep = num("creep", 0.0003), xf = num("cut", 0.02), h0 = num("bud", 0.05); const int cgN = (int)num("cgit", 60), rest = (int)num("rest", 80), period = (int)num("period", 20), esc = (int)num("escalate", 3), deep = (int)num("deep", 3), widen = (int)num("widen", 100);
  auto dhatFor = [&](int l) { static const double d[] = {.5, .5, .5, .5, .5, .4, .3, .2, .12, .07, .04, .02, .01}; char b[16]; snprintf(b, 16, "dhat%d", l); return num(b, d[std::min(l, 12)]); };
  if (n == 1 && to > 1) n = 0; if (opt.count("resume")) n = to - 1;
  for (int layer = n + 1; layer <= to; layer++) {
    double tl = now(), tp = tl; Q.setup(layer); Solver& S = Q.S; Disk& D = Q.D; int V0 = layer > 1 ? D.layerV[layer - 1] : 1; for (size_t v = 0; v < x.size(); v++) S.x[v] = x[v]; if (layer > 1) for (int v = V0; v < D.V; v++) { S.on[v] = 0; Q.tv[v] = 0; S.x[v] = S.x[0]; }
    if (layer == to && opt.count("resume")) { if (!Q.resume(opt["resume"])) { printf("cannot resume\n"); return 2; } for (auto& b : Q.born) std::fill(b.begin(), b.end(), 0); }
    S.mu = mu; S.dhat = dhatFor(layer); S.lamMax = S.lamMin = 0; S.dual = 0; S.resolve = (int)num("resolve", 1); S.ridge = 0.03; S.size.assign(D.V, 1.f); double hub = num("hub", 0), hubMax = num("hubmax", 100); vector<double> kr(layer + 2, 1); { vector<double> C(layer + 2, 0); for (int r : D.ring) C[r]++; for (int r = 1; r <= layer; r++) kr[r] = std::max(1., std::min(hubMax, hub * C[layer] / C[r])); } auto stiff = [&]() { for (size_t e = 0; e < D.E.size(); e++) if (S.onE[e]) S.ke[e] = kr[std::max(D.ring[D.E[e][0]], D.ring[D.E[e][1]])]; }; const double skin = num("skin", 0.3) * S.dhat; S.margin = num("margin", 0.35); Q.reach = 0.7 * S.dhat; Q.heat = num("heat", 0.15); S.refresh(); S.rebuild(skin); S.edges(); const double lam0 = std::max(0.05, mu * S.dhat / (0.0025 * S.dhat * S.dhat)); vector<double> bad(D.V); int fullRun = 0; Q.it = 0;
    printf("layer %d: %d corners, %zu triangles, gap at start %.2e, dhat %.3f\n", layer, D.V, D.T.size(), S.minGap, S.dhat);
    while (true) {
      int& it = Q.it; if (it % 5 == 0 && layer > 1) { if (Q.plant(h0)) { stiff(); S.rebuild(skin); } } if (it == 0) stiff(); Q.lengths();
      double ms = S.maxStrain(), sum = 0; int full = 0, absent = 0, hot = 0; std::fill(bad.begin(), bad.end(), 0.); for (size_t e = 0; e < S.c.size(); e++) { double s = std::fabs(S.c[e]); bad[D.E[e][0]] = std::max(bad[D.E[e][0]], s); bad[D.E[e][1]] = std::max(bad[D.E[e][1]], s); hot += s > tol; } for (int v = V0; v < D.V; v++) { sum += Q.tv[v]; full += Q.tv[v] >= 1; } for (int v = 0; v < D.V; v++) absent += !S.on[v]; bool all = full == D.V - V0 && !absent; for (double t : Q.tv) all &= t >= 1;
      if (all && ms < 1e-3) break;
      if (now() - tp > num("every", 20)) { tp = now(); if (layer > 6) Q.keep(out + "/state.bin"); double lm = 0; for (double l : S.lam) lm = std::max(lm, std::fabs(l)); printf("  %5.0fs it %d grown %.4f (%d absent, %d short) strain %.2e hot %d gap %.1e contacts %zu E %.3f lam %.2f/%.2f ridge %.4f | cut", now() - tl, it, sum / (D.V - V0), absent, D.V - V0 - full - absent, ms, hot, S.minGap, S.C.size(), S.energy(), lm, S.lamMax, S.ridge); for (int l = 2; l <= layer; l++) if (Q.cutAt[l]) printf(" L%d:%d", l, Q.cutAt[l]); printf(" planted %ld (%ld whole) refused %ld trouble %.2f | lists %ld+%ld back %ld fall %ld build %.0f (list %.0f of %ld) cg %.0f (%.0f a step) filt %.0f\n", Q.nPlant, Q.nWhole, Q.nFail, Q.roomSum / std::max(1L, Q.roomN), S.nList, S.nPart, S.nBack, S.nFall, S.tBuild, S.tList, S.nNear, S.tCG, (double)S.nCG / std::max(1L, S.nStep), S.tFilt); Q.roomSum = 0; Q.roomN = 0; }
      if ((now() - T0) / 60 > minutes) { printf("out of time at layer %d: grown %.4f, strain %.2e, hot %d\n", layer, sum / (D.V - V0), ms, hot); return 3; }
      // everything is there and nearly right: multipliers take over from the springs, their cap rising while it has to
      if (all) { fullRun++; if (S.dual == 0) { S.dual = 1; S.lamMax = S.lamMin = lam0; } else if (fullRun % 25 == 0) { bool capped = false; for (size_t e = 0; e < S.c.size(); e++) if (std::fabs(S.c[e]) > 1e-3 && std::fabs(S.lam[e]) > 0.98 * S.lamMax) capped = true; if (capped && S.lamMax < 3) S.lamMin = S.lamMax = 1.6 * S.lamMax; } } else { fullRun = 0; if (S.dual > 0) { S.dual = 0; S.lamMax = S.lamMin = 0; std::fill(S.lam.begin(), S.lam.end(), 0.); } }
      for (int v = 0; v < D.V; v++) if (S.on[v] && Q.tv[v] < 1) Q.tv[v] = std::min(1.0, Q.tv[v] + dt * (bad[v] < 0.5 * tol ? 1 : bad[v] < tol ? 0.4 : creep / dt));
      // cut the worst stars
      if (layer > 2 && it > 60 && sum > 0.8 * (D.V - V0) && it % period == 0 && (!all || fullRun > 150)) {
        int m = (int)D.prim.size(); vector<double> st(D.V, 0); for (size_t e = 0; e < S.c.size(); e++) if (S.onE[e]) { double f = std::fabs(S.lam[e] + S.ke[e] * S.c[e]); for (int v : D.E[e]) st[v] = std::max(st[v], f); } vector<std::pair<double, int>> q;
        for (int i = 0; i < m; i++) { if (it - Q.born[layer][i] < rest) continue; double s = 0, sh = 0; bool here = true; for (int w : Q.kids(layer, i)) { here &= (bool)S.on[w]; s = std::max(s, st[w]); sh = std::max(sh, 1 - Q.tv[w]); } if (!here) continue; s += 0.3 * sh; if (s > 0.5 * tol) q.push_back({-s, i}); }
        std::sort(q.begin(), q.end()); int K = std::max(1, (int)(xf * m)), done = 0;
        for (auto& z : q) { if (done >= K) break; int l = layer, i = z.second; bool here = true; for (int w : Q.kids(l, i)) here &= (bool)S.on[w]; if (!here) continue; done++;
          while (++Q.count[l][i] > esc && l > 2 && layer - l < deep - 1) { Q.count[l][i] = 0; int p = Q.lev[l].prim[i], i2 = Q.upi[p]; auto& d = Q.lev[l - 1]; if (d.apex[i2] == p && (Q.rng() & 1)) i2 = (i2 + 1) % d.prim.size(); l--; i = i2; if (l < layer) for (int w : Q.kids(l, i)) for (int l2 = l + 1, j = Q.at[w]; l2 <= l + 1 && j >= 0; l2++) Q.count[l2][j] = 0; } Q.cut(l, i); }
        if (done) { S.refresh(); S.rebuild(skin); Q.lengths(); } }
      S.step(cgN, 0.05, 0, skin); it++;
    }
    double t1 = now(); S.dual = 1; S.lamMax = S.lamMin = std::max(S.lamMax, 0.5); for (int j = 0; j < widen; j++) S.step(2 * cgN, 0.02, 0, skin); double g0 = S.minGap, e0 = S.maxStrain(), e1 = S.polish(20); S.rebuild(skin); vector<double> d; for (auto& c : S.C) d.push_back(c.d); std::sort(d.begin(), d.end()); auto qu = [&](double f) { return d.empty() ? 9. : d[(size_t)(d.size() * f)]; }; double rad = 0; V3 cen{0, 0, 0}; for (auto& p : S.x) cen = cen + (1. / D.V) * p; for (auto& p : S.x) rad = std::max(rad, norm(p - cen)); long cr = S.crossings();
    printf("LAYER %d done: %.1fs (+%.1fs widening), %d its, %ld cuts, crossings %ld, gap %.5f (before polish %.5f, strain %.1e), edge error %.1e, contacts %zu, gap quantiles .1%% %.4f 1%% %.4f 10%% %.4f, radius %.2f\n", layer, t1 - tl, now() - t1, Q.it, Q.nCut, cr, S.minGap, g0, e0, e1, d.size(), qu(.001), qu(.01), qu(.1), rad); if (cr) { printf("CROSSED\n"); return 4; } x = S.x; save(out + "/sheet_" + std::to_string(layer) + ".bin", x, layer);
  }
  printf("total %.1fs\n", now() - T0); return 0;
}
