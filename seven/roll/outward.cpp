// Bend a finished sheet until it can move outwards, without letting it cross itself.
//   g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -o outward outward.cpp
//   ./outward IN.bin OUT.bin [--layers K] [--seconds 50] [--seed 0] [--shake 0] [--mu 1e-4] [--reach 0.1] [--grow 1] [--stall 1e-5] [--stiffen 0.6] [--raw 1] [--warm FILE.state]
// --stiffen s: share of the time after which the springs are stiffened. --raw 1: stop there, do not put the edges back at 1, and write besides OUT.bin
// (corners as they are) OUT.bin.state (corners, u, g) and OUT.bin.load (what each corner adds to misfit + springs, springs at 200: a low misfit bought with stretched edges is worth nothing). --warm: go on from such a state; corners that
// IN.bin has more than 0.05 from where the state has them are new and start along the mean normal, faster than their neighbours.
// The score is that of steer.py: velocity exp(g_v) u_v at corner v, each corner on its own scale; misfit 0 = an outward motion exists.
// Corners, u and g go down together (L-BFGS) on  springs + w misfit + barrier between parts of the sheet, and every step is cut
// short by the solver's filter before two parts can meet. Edges are put back at 1 at the end. Then movable.py or certify.py, and check.py, decide.
// OUT.bin.motion holds the velocity of every corner, which certify.py reads.
#include "disk.hpp"
#include "solver.hpp"
#include <algorithm>
#include <cstring>
#include <map>
#include <random>
#include <string>
using std::string;
int main(int argc, char** argv) {
  std::map<string, string> opt; for (int i = 3; i + 1 < argc; i += 2) opt[argv[i] + 2] = argv[i + 1]; auto num = [&](const char* k, double d) { return opt.count(k) ? std::stod(opt[k]) : d; };
  FILE* f = fopen(argv[1], "rb"); int hd[2]; if (!f || fread(hd, 4, 2, f) != 2) { printf("cannot read %s\n", argv[1]); return 1; } vector<V3> in(hd[1]); if (fread(in.data(), 24, hd[1], f) != (size_t)hd[1]) return 1; fclose(f);
  int n = (int)num("layers", hd[0]); Disk D = makeDisk(n); int V = D.V, F = (int)D.T.size(), E = (int)D.E.size(); if (V > hd[1]) { printf("too few corners\n"); return 1; }
  Solver S; S.init(D); std::mt19937_64 rng((int)num("seed", 0)); std::normal_distribution<double> N01; for (int v = 0; v < V; v++) S.x[v] = in[v];
  const double A = std::sqrt(0.75), K = 10, skin = 0.15; S.mu = num("mu", 1e-4); S.dhat = num("reach", 0.1); S.lamMax = S.lamMin = 0; S.dual = 0; S.edges();
  int M = 7 * V; vector<double> y(M), g(M), y1(M), g1(M), dir(M); for (int v = 0; v < V; v++) y[6 * V + v] = num("grow", 1) * D.ring[v];
  { vector<V3> m(V, {0, 0, 0}); for (auto& t : D.T) { V3 q = (1 / A) * cross(S.x[t[1]] - S.x[t[0]], S.x[t[2]] - S.x[t[0]]); for (int v : t) m[v] = m[v] + q; } for (int v = 0; v < V; v++) { V3 q = unit(m[v]); y[3 * V + 3 * v] = q.x; y[3 * V + 3 * v + 1] = q.y; y[3 * V + 3 * v + 2] = q.z; } }
  const bool warm = opt.count("warm"), raw = num("raw", 0) > 0; if (warm) { vector<double> z(M); FILE* h = fopen(opt["warm"].c_str(), "rb"); if (!h || fread(z.data(), 8, M, h) != (size_t)M) { printf("cannot read %s\n", opt["warm"].c_str()); return 1; } fclose(h); vector<char> nu(V, 0); int c = 0;
    for (int v = 0; v < V; v++) { nu[v] = norm(((V3*)z.data())[v] - S.x[v]) > 0.05; c += nu[v]; if (!nu[v]) { for (int k = 0; k < 3; k++) y[3 * V + 3 * v + k] = z[3 * V + 3 * v + k]; y[6 * V + v] = z[6 * V + v]; } } vector<double> top(V, -1e300);
    for (auto& e : D.E) for (int k = 0; k < 2; k++) if (!nu[e[1 - k]]) top[e[k]] = std::max(top[e[k]], z[6 * V + e[1 - k]]); for (int v = 0; v < V; v++) if (nu[v]) y[6 * V + v] = top[v] > -1e299 ? top[v] + 1 : z[6 * V + v]; printf("  %d corners are new\n", c); }
  double shake = num("shake", 0); auto X = [&](vector<double>& y) { return (V3*)y.data(); }; auto U = [&](vector<double>& y) { return (V3*)(y.data() + 3 * V); };
  for (int v = 0; v < V; v++) X(y)[v] = S.x[v]; double ks = 200, w = 0.1, misfit = 0;
  auto fun = [&](vector<double>& y, vector<double>& g) {          // S.x must already be y's corners, with the contacts rebuilt
    std::fill(g.begin(), g.end(), 0.); V3 *u = U(y), *gx = (V3*)g.data(), *gu = (V3*)(g.data() + 3 * V); double *s = &y[6 * V], *gs = &g[6 * V], W = 0, Es = 0, Ec = 0; auto& x = S.x;
    for (int e = 0; e < E; e++) { int a = D.E[e][0], b = D.E[e][1]; V3 d = x[b] - x[a]; double l = norm(d), c = l - 1, t = std::max(-30., std::min(30., s[b] - s[a])), cb = 1 / std::sqrt(1 + std::exp(-2 * t)), ca = 1 / std::sqrt(1 + std::exp(2 * t)); Es += 0.5 * ks * c * c; V3 q = cb * u[b] - ca * u[a]; double r = dot(d, q), m = w * K * r; W += 0.5 * K * r * r;
      V3 fx = m * q + (ks * c / l) * d; gx[b] = gx[b] + fx; gx[a] = gx[a] - fx; gu[b] = gu[b] + (m * cb) * d; gu[a] = gu[a] - (m * ca) * d; double dt = m * (cb * ca * ca * dot(d, u[b]) + ca * cb * cb * dot(d, u[a])); gs[b] += dt; gs[a] -= dt; }
    for (int t = 0; t < F; t++) { auto& T = D.T[t]; V3 b = x[T[1]] - x[T[0]], c = x[T[2]] - x[T[0]], n = (1 / A) * cross(b, c), z{0, 0, 0}; for (int v : T) { double h = 1 - dot(n, u[v]); if (h <= 0) continue; W += 0.5 * h * h; gu[v] = gu[v] - (w * h) * n; z = z + (w * h / A) * u[v]; } V3 g1 = -1 * cross(c, z), g2 = -1 * cross(z, b); gx[T[1]] = gx[T[1]] + g1; gx[T[2]] = gx[T[2]] + g2; gx[T[0]] = gx[T[0]] - g1 - g2; }
    for (auto& q : S.C) { double d = q.d, r = q.r; if (d >= r) continue; Ec += S.mu * S.phi(d, r); double p = S.mu * (1 / r - r / (d * d)); V3 m{q.n[0], q.n[1], q.n[2]}; for (int j = 0; j < 4; j++) gx[q.i[j]] = gx[q.i[j]] + (p * (double)q.w[j]) * m; }
    misfit = W; return Es + w * W + Ec; };
  auto place = [&](vector<double>& y) { for (int v = 0; v < V; v++) S.x[v] = X(y)[v]; S.rebuild(skin); };
  S.rebuild(skin); S.reaches(); if (shake > 0) { for (int v = 0; v < V; v++) S.dx[v] = shake * V3{N01(rng), N01(rng), N01(rng)}; S.filter(0.2); for (int v = 0; v < V; v++) X(y)[v] = X(y)[v] + S.dx[v]; place(y); }
  if (opt.count("fd")) { w = 1; vector<double> e(M); for (auto& v : e) v = N01(rng); for (int i = 3 * V; i < M; i++) y[i] += 0.1 * N01(rng); place(y); fun(y, g); double a = 0; for (int i = 0; i < M; i++) a += g[i] * e[i]; double h = 1e-6, q[2]; for (int k = 0; k < 2; k++) { for (int i = 0; i < M; i++) y1[i] = y[i] + (k ? -h : h) * e[i]; place(y1); q[k] = fun(y1, g1); } printf("gradient %.8e, differences %.8e, contacts %zu\n", a, (q[0] - q[1]) / (2 * h), S.C.size()); return 0; }
  double T0 = now(), T = num("seconds", 50); long its = 0; const int mem = 30; const double stall = num("stall", 1e-5); struct Stage { double ks, w, mu, until; }; double mu = S.mu; const double sf = raw ? 1 : num("stiffen", .6); vector<Stage> st; if (!warm) st.push_back({200, .1, mu, .5 * sf}); st.push_back({200, 1, mu, sf}); if (!raw) { st.push_back({2e3, 1, mu / 3, .5 + .5 * sf}); st.push_back({2e4, 1, mu / 10, 1}); }
  for (auto& q : st) { ks = q.ks; w = q.w; S.mu = q.mu; place(y); double e = fun(y, g); vector<vector<double>> ss, yy; vector<double> rho; int stuck = 0; long i0 = its; double eOld = e;
    while (now() - T0 < T * q.until && (its == i0 || misfit > 1e-10)) { its++;
      dir = g; vector<double> al(ss.size()); for (int i = (int)ss.size() - 1; i >= 0; i--) { double s = 0; for (int k = 0; k < M; k++) s += ss[i][k] * dir[k]; al[i] = rho[i] * s; for (int k = 0; k < M; k++) dir[k] -= al[i] * yy[i][k]; }
      double h0; if (ss.empty()) { double s = 0; for (double v : g) s += v * v; h0 = std::min(1e-2, 1e-2 / std::sqrt(s + 1e-300)); } else { double s = 0; for (double v : yy.back()) s += v * v; h0 = 1 / (rho.back() * s); } for (auto& v : dir) v *= h0;
      for (size_t i = 0; i < ss.size(); i++) { double s = 0; for (int k = 0; k < M; k++) s += yy[i][k] * dir[k]; double b = rho[i] * s; for (int k = 0; k < M; k++) dir[k] += ss[i][k] * (al[i] - b); }
      double gd = 0; for (int k = 0; k < M; k++) { dir[k] = -dir[k]; gd += dir[k] * g[k]; } if (gd >= 0) { ss.clear(); yy.clear(); rho.clear(); if (++stuck > 3) break; continue; }
      vector<V3> x0(X(y), X(y) + V); double a = 1, e1 = 0; bool ok = false;
      for (int tr = 0; tr < 12; tr++, a *= 0.4) { if (tr) place(y); for (int v = 0; v < V; v++) S.dx[v] = a * X(dir)[v]; S.filter(0.2); for (int k = 0; k < M; k++) y1[k] = y[k] + a * dir[k]; for (int v = 0; v < V; v++) X(y1)[v] = x0[v] + S.dx[v]; place(y1); e1 = fun(y1, g1); double dd = 0; for (int k = 0; k < M; k++) dd += g[k] * (y1[k] - y[k]); if (e1 <= e + 1e-4 * std::min(0., dd) + 1e-15) { ok = true; break; } }
      if (!ok) { place(y); ss.clear(); yy.clear(); rho.clear(); if (++stuck > 3) break; continue; }
      vector<double> s(M), z(M); double sz = 0, zz = 0; for (int k = 0; k < M; k++) { s[k] = y1[k] - y[k]; z[k] = g1[k] - g[k]; sz += s[k] * z[k]; zz += z[k] * z[k]; } if (sz > 1e-10 * zz * 1e-6 && sz > 0) { ss.push_back(s); yy.push_back(z); rho.push_back(1 / sz); if ((int)ss.size() > mem) { ss.erase(ss.begin()); yy.erase(yy.begin()); rho.erase(rho.begin()); } }
      std::swap(y, y1); std::swap(g, g1); e = e1; stuck = 0; if ((its - i0) % 300 == 0) { if (eOld - e < stall * eOld) break; eOld = e; } }
    S.edges(); printf("  springs %.0e, weight %.1f: %5ld steps, %4.1f s, misfit %.3g, strain %.1e, gap %.4f\n", ks, w, its - i0, now() - T0, misfit, S.maxStrain(), S.minGap); fflush(stdout); }
  if (raw) { place(y); fun(y, g); vector<double> load(V, 0); V3* u = U(y); double* s = &y[6 * V]; for (auto& e : D.E) { V3 d = S.x[e[1]] - S.x[e[0]]; double t = std::max(-30., std::min(30., s[e[1]] - s[e[0]])); double q = dot(d, (1 / std::sqrt(1 + std::exp(-2 * t))) * u[e[1]] - (1 / std::sqrt(1 + std::exp(2 * t))) * u[e[0]]); double c = norm(d) - 1; for (int k = 0; k < 2; k++) load[e[k]] += 0.25 * K * q * q + 0.25 * 200 * c * c; }
    for (auto& t : D.T) { V3 q = (1 / A) * cross(S.x[t[1]] - S.x[t[0]], S.x[t[2]] - S.x[t[0]]); for (int v : t) { double h = std::max(0., 1 - dot(q, u[v])); load[v] += 0.5 * h * h; } } double all = 0; for (double q : load) all += q; string o = argv[2]; auto put = [&](string f, const void* p, size_t k) { FILE* h = fopen(f.c_str(), "wb"); fwrite(p, 8, k, h); fclose(h); };
    put(o + ".state", y.data(), M); put(o + ".load", load.data(), V); FILE* h = fopen(argv[2], "wb"); int hh[2] = {n, V}; fwrite(hh, 4, 2, h); fwrite(S.x.data(), 24, V, h); fclose(h); printf("%s, %d layers: misfit %.4g, with springs %.4g, strain %.1e, crossings %ld, gap %.4f, edges not put back\n", argv[1], n, misfit, all, S.maxStrain(), S.crossings(), S.minGap); return 0; }
  double far = 0; for (int v = 0; v < V; v++) far = std::max(far, norm(S.x[v] - in[v])); double err = S.polish(30); S.rebuild(skin); long cr = S.crossings(); printf("%s, %d layers: misfit %.3g, moved by up to %.2f, edge error %.1e, crossings %ld, gap %.4f\n", argv[1], n, misfit, far, err, cr, S.minGap);
  f = fopen(argv[2], "wb"); int h[2] = {n, V}; fwrite(h, 4, 2, f); fwrite(S.x.data(), 24, V, f); fclose(f);
  double top = *std::max_element(y.begin() + 6 * V, y.end()); vector<V3> vel(V); for (int v = 0; v < V; v++) vel[v] = std::exp(y[6 * V + v] - top) * U(y)[v];
  if (string(argv[2]) != "/dev/null" && (f = fopen((string(argv[2]) + ".motion").c_str(), "wb"))) { fwrite(vel.data(), 24, V, f); fclose(f); }   // the velocities, for certify.py
  return cr != 0;
}
