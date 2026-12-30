// Roll never-rejoining sheets of n full layers, layer by layer.
//   ./grow --to 7 --seed 1 --out DIR [--from FILE] [--threads k]
// A new layer starts as a ribbon of small triangles along the rim (bud) and its edges are lengthened to 1 while the
// barrier solver keeps every other part of the sheet out of the way and free to move.
#include "solver.hpp"
#include <map>
#include <random>
#include <string>
#include <sys/stat.h>
using std::string;
static std::map<string, string> opt; static double num(const char* k, double d) { auto i = opt.find(k); return i == opt.end() ? d : atof(i->second.c_str()); }
static string str(const char* k, const char* d) { auto i = opt.find(k); return i == opt.end() ? d : i->second; }

bool save(const string& f, const vector<V3>& x, int n) { string t = f + ".tmp"; FILE* h = fopen(t.c_str(), "wb"); if (!h) return false; int hd[2] = {n, (int)x.size()}; fwrite(hd, 4, 2, h); fwrite(x.data(), 24, x.size(), h); fclose(h); return rename(t.c_str(), f.c_str()) == 0; }
bool load(const string& f, vector<V3>& x, int& n) { FILE* h = fopen(f.c_str(), "rb"); if (!h) return false; int hd[2]; bool ok = fread(hd, 4, 2, h) == 2; n = hd[0]; x.resize(hd[1]); ok = ok && fread(x.data(), 24, x.size(), h) == x.size(); fclose(h); return ok; }

static double arcArc(V3 a, V3 b, V3 c, V3 d) { double s, t; return closestEE(a, b, c, d, s, t); }      // chords near the unit sphere: good enough for choosing
// place the corners of layer D.n on the rim of the sheet x (layer D.n - 1); returns the ribbon height used
double bud(const Disk& D, vector<V3>& x, double h, std::mt19937_64& rng, double noise) {
  int m = (int)D.prim.size(), V0 = D.layerV[D.n - 1]; std::normal_distribution<double> N(0, 1); auto rnd = [&]() { return unit(V3{N(rng), N(rng), N(rng)}); };
  x.resize(D.V); vector<vector<int>> star(V0); int t0 = D.layerT[D.n - 1]; for (int t = 0; t < t0; t++) for (int v : D.T[t]) if (D.ring[v] == D.n - 1) star[v].push_back(t);
  vector<V3> out(m);
  for (int i = 0; i < m; i++) {
    int v = D.prim[i], w = D.prim[(i + 1) % m], o = -1; for (int t : star[v]) { auto& T = D.T[t]; bool hw = false; int oth = -1; for (int q : T) { if (q == w) hw = true; else if (q != v) oth = q; } if (hw) o = oth; }
    V3 mid = 0.5 * (x[v] + x[w]); out[i] = unit(mid - x[o] + noise * rnd()); V3 e = unit(x[w] - x[v]); out[i] = unit(out[i] - dot(out[i], e) * e); x[D.apex[i]] = mid + h * out[i];
  }
#pragma omp parallel for schedule(dynamic, 16)
  for (int i = 0; i < m; i++) {
    int v = D.prim[i]; std::mt19937_64 r2(1234567 + 977 * i + D.V); std::normal_distribution<double> N2(0, 1); V3 cl = unit(x[D.apex[(i + m - 1) % m]] - x[v]), cr = unit(x[D.apex[i]] - x[v]); vector<std::array<V3, 2>> arcs; V3 mean{0, 0, 0};
    for (int t : star[v]) { auto& T = D.T[t]; int a = -1, b = -1; for (int q : T) if (q != v) (a < 0 ? a : b) = q; V3 p = unit(x[a] - x[v]), q = unit(x[b] - x[v]); arcs.push_back({p, q}); mean = mean + p + q; }
    V3 best{0, 0, 1}; double bs = -1;
    for (int tr = 0; tr < 400; tr++) {
      V3 d = tr == 0 ? unit(-1 * mean) : unit(V3{N2(r2), N2(r2), N2(r2)}); if (dot(d, cl) < -0.95 || dot(d, cr) < -0.95) continue; double s = 9;
      // walk both arcs, distance to the old fan away from the shared ends
      for (V3 q : {cl, cr}) for (int j = 0; j <= 6; j++) { double f = j / 6.; if (f > 0.85) continue; V3 p = unit((1 - f) * d + f * q); double w = 1 - 0.8 * f; for (auto& A : arcs) { for (int l = 0; l < 7; l++) { V3 y = unit((1 - l / 6.) * A[0] + (l / 6.) * A[1]); s = std::min(s, norm(p - y) / w); } } }
      s = std::min(s, 0.8 * norm(unit(d + 0.6 * cl) - unit(d + 0.6 * cr)) + 0.2); 
      bool bad = false; for (V3 q : {cl, cr}) for (auto& A : arcs) { V3 n1 = cross(d, q), n2 = cross(A[0], A[1]); double a = dot(n1, A[0]) * dot(n1, A[1]), b = dot(n2, d) * dot(n2, q); if (a < 0 && b < 0 && dot(d + q, A[0] + A[1]) > 0) bad = true; } if (bad) s *= 0.01;
      if (s > bs) { bs = s; best = d; }
    }
    auto& E = D.extra[i]; if (E.size() == 1) x[E[0]] = x[v] + h * best; else if (E.size() == 2) { x[E[0]] = x[v] + h * unit(best + 0.35 * cl); x[E[1]] = x[v] + h * unit(best + 0.35 * cr); }
  }
  return h;
}

int main(int argc, char** argv) {
  for (int i = 1; i < argc; i++) if (!strncmp(argv[i], "--", 2)) { string k = argv[i] + 2; if (i + 1 < argc && strncmp(argv[i + 1], "--", 2)) opt[k] = argv[++i]; else opt[k] = "1"; }
  int th = (int)num("threads", 0); if (th > 0) omp_set_num_threads(th); setvbuf(stdout, 0, _IOLBF, 0);
  int to = (int)num("to", 6), seed = (int)num("seed", 1), n = 1; string out = str("out", "run"); mkdir(out.c_str(), 0755); std::mt19937_64 rng(seed); std::normal_distribution<double> N(0, 1); double noise = num("noise", 0.15), minutes = num("minutes", 1e9), T0 = now();
  Solver S; vector<V3> x; bool grown = false;
  if (opt.count("from")) { if (!load(opt["from"], x, n)) { printf("cannot read %s\n", opt["from"].c_str()); return 2; } grown = true; }
  else { x.resize(8); x[0] = {0, 0, 0}; for (int i = 0; i < 7; i++) { double a = 2 * M_PI * i / 7; x[1 + i] = unit(V3{cos(a), sin(a), noise * 2 * N(rng)}); } }
  const double tolc = num("tol", 0.02), kmu = num("mu", 3e-4), ridge = num("ridge", 2e-3); int inner = (int)num("inner", 2);
  auto dhatFor = [&](int layer) { char b[16]; snprintf(b, 16, "dhat%d", layer); static const double d[] = {.5, .5, .5, .5, .5, .4, .3, .2, .12, .07, .04, .02, .01}; return num(b, d[std::min(layer, 12)]); };
  for (int layer = n; layer <= to; layer++) {
    if (grown && layer == n) continue; double tl = now(); Disk D = makeDisk(layer); vector<double> L0(D.E.size(), 1.0); double h = 0;
    if (layer > 1) { double g = 0.3; { Solver Q; Q.init(makeDisk(layer - 1)); Q.x = x; Q.dhat = 0.3; Q.rebuild(0); g = std::min(g, Q.minGap); } h = std::min(num("bud", 0.06), 0.3 * g); h = bud(D, x, h, rng, noise); }
    S.init(D); S.size.clear(); S.x = x; S.mu = kmu; S.k = 1; S.dhat = dhatFor(layer); { double dm = num("push", 0.05) * S.dhat; S.lamMax = opt.count("lam") ? num("lam", 1) : kmu * S.dhat / (dm * dm); } S.dual = num("dual", 0); S.rebuild(0.3 * S.dhat);
    int V0 = layer > 1 ? D.layerV[layer - 1] : 1; for (size_t e = 0; e < D.E.size(); e++) L0[e] = D.E[e][1] >= V0 ? S.ln[e] : 1.0; double base = layer > 1 ? h : 0; vector<char> kind(D.E.size(), 0); if (layer > 1) { vector<char> ap(D.V, 0); for (int a : D.apex) ap[a] = 1; for (size_t e = 0; e < D.E.size(); e++) { int a = D.E[e][0], b = D.E[e][1]; if (b >= V0 && a < V0 && ap[b]) kind[e] = 1; } }
    // every new corner v has its own growth tv in [0, 1]; an edge's length follows the mean of its new ends
    vector<double> tv(D.V, 1.0), bad(D.V, 0); for (int v = V0; v < D.V; v++) tv[v] = 0; double dt = num("dt", 0.03), kick = num("kick", 0.0); double creep = num("creep", 0.05); long it = 0; double tp = now(), cgT = num("cgtol", 0.05); int cgN = (int)num("cgit", 80); double fr = 0;
    S.size.assign(D.V, 1.f); const double smin = num("smin", 0.1);
    auto setL = [&]() { for (int v = V0; v < D.V; v++) S.size[v] = (float)std::max(smin, tv[v]); S.reaches();
#pragma omp parallel for schedule(static)
      for (size_t e = 0; e < D.E.size(); e++) { int a = D.E[e][0], b = D.E[e][1]; if (b < V0) { S.L[e] = 1; continue; } double s = a < V0 ? tv[b] : 0.5 * (tv[a] + tv[b]); if (kind[e] == 1) { double H = base + (std::sqrt(0.75) - base) * s; S.L[e] = std::sqrt(0.25 + H * H); } else S.L[e] = L0[e] + (1 - L0[e]) * s; } };
    printf("layer %d: %d corners, %zu triangles, bud %.4f, gap at start %.2e, dhat %.3f\n", layer, D.V, D.T.size(), h, S.minGap, S.dhat); setL(); S.edges(); int full = 0; double lastDone = now();
    // trapped stars: their new corners shrink back to buds (down), are pointed another way, and grow again (up)
    vector<int> pid(D.V, -1); for (size_t i = 0; i < D.prim.size(); i++) pid[D.prim[i]] = (int)i; vector<int> down(D.V, 0); vector<int> rolling; long nroll = 0, npoint = 0; int patience = (int)num("patience", 60), quiet = 0; double bestms = 1e9, bestp = 0; const int shrink = (int)num("shrink", 25);
    auto around = [&](int i) { int m = (int)D.prim.size(); vector<int> W = D.extra[i]; W.push_back(D.apex[i]); W.push_back(D.apex[(i + m - 1) % m]); return W; };
    vector<vector<int>> own(D.V); if (layer > 1) for (size_t e = 0; e < D.E.size(); e++) if (D.E[e][1] >= V0 && D.E[e][0] < V0) own[D.E[e][1]].push_back(pid[D.E[e][0]]);   // the stars a new corner belongs to
    // one star for every hot spot: that of a strained edge, or of a new corner pressing on it
    const double cap0 = S.lamMax; long nraise = 0;
    auto reroll = [&](double thr) {
      { bool capped = false; for (size_t e = 0; e < S.c.size(); e++) if (std::fabs(S.c[e]) > thr && std::fabs(S.lam[e]) > 0.98 * S.lamMax) capped = true; if (S.dual > 0 && capped && S.lamMax < 30 * cap0 && (S.minGap > 0.03 * S.dhat || nraise % 3 != 2)) { S.lamMax *= 1.6; nraise++; return; } nraise++; }
      vector<std::pair<double, int>> hot; for (size_t e = 0; e < S.c.size(); e++) if (std::fabs(S.c[e]) > thr) hot.push_back({-std::fabs(S.c[e]), (int)e}); std::sort(hot.begin(), hot.end()); vector<V3> done; vector<vector<int>> press(D.V); vector<char> isH(D.V, 0); for (auto& q : hot) for (int v : D.E[q.second]) isH[v] = 1;
      for (size_t i = 0; i < S.C.size(); i++) if (S.C[i].d < 0.25 * S.dhat) for (int j = 0; j < 4; j++) if (isH[S.C[i].i[j]]) press[S.C[i].i[j]].push_back((int)i);
      for (auto& q : hot) { int e = q.second; V3 mid = 0.5 * (S.x[D.E[e][0]] + S.x[D.E[e][1]]); bool near = false; for (auto& p : done) if (norm(p - mid) < 1.6) near = true; if (near) continue; vector<int> cand;
        for (int v : D.E[e]) { if (D.ring[v] == layer - 1) cand.push_back(pid[v]); for (int o : own[v]) cand.push_back(o); for (int c : press[v]) for (int w : S.C[c].i) for (int o : own[w]) cand.push_back(o); } if (cand.empty()) continue; done.push_back(mid);
        int i = cand[rng() % cand.size()]; bool busy = false; for (int w : around(i)) if (down[w]) busy = true; if (busy) continue; rolling.push_back(i); nroll++; for (int w : around(i)) { tv[w] = 0; down[w] = shrink; } }
      for (size_t e = 0; e < S.lam.size(); e++) if (down[D.E[e][0]] || down[D.E[e][1]]) S.lam[e] = 0; };
    auto repoint = [&](int i) { int v = D.prim[i]; auto& X = D.extra[i]; if (X.empty()) return; vector<V3> keep; for (int w : X) keep.push_back(S.x[w]); double r = 0; for (int w : X) r = std::max(r, norm(S.x[w] - S.x[v])); r = std::min(r, 0.3); for (int tr = 0; tr < 40; tr++) { V3 d = unit(V3{N(rng), N(rng), N(rng)}), o = unit(cross(d, V3{N(rng), N(rng), N(rng)})); if (X.size() == 1) S.x[X[0]] = S.x[v] + r * d; else { S.x[X[0]] = S.x[v] + r * unit(d + 0.3 * o); S.x[X[1]] = S.x[v] + r * unit(d - 0.3 * o); } if (!S.crossesAt(X)) { npoint++; return; } } for (size_t j = 0; j < X.size(); j++) S.x[X[j]] = keep[j]; };
    while (true) {
      double ms = S.maxStrain(); full = 0; double tmin = 1, tsum = 0; std::fill(bad.begin(), bad.end(), 0.); int hot = 0;
      for (size_t e = 0; e < S.c.size(); e++) { double s = std::fabs(S.c[e]); int a = D.E[e][0], b = D.E[e][1]; bad[a] = std::max(bad[a], s); bad[b] = std::max(bad[b], s); hot += s > tolc; }
      for (int v = V0; v < D.V; v++) { tmin = std::min(tmin, tv[v]); tsum += tv[v]; full += tv[v] >= 1; }
      bool all = full == D.V - V0; if (all && ms < 1e-3) break; if (all) { if (S.dual == 0) printf("  %5.0fs all full, strain %.2e, gap %.2e\n", now() - tl, ms, S.minGap); S.dual = 1; }
      if ((now() - T0) / 60 > minutes) { printf("out of time at layer %d, mean growth %.4f, %d of %d corners full, strain %.2e, gap %.2e\n", layer, tsum / (D.V - V0), full, D.V - V0, ms, S.minGap); save(out + "/part.bin", S.x, layer); return 3; }
      for (int v = V0; v < D.V; v++) {
        if (down[v] > 0) { down[v]--; continue; }
        if (tv[v] < 1) tv[v] = std::min(1.0, tv[v] + dt * (bad[v] < 0.5 * tolc ? 1 : bad[v] < tolc ? 0.4 : creep));
      }
      if (!rolling.empty() && down[D.apex[rolling[0]]] == 5) { for (int i : rolling) repoint(i); rolling.clear(); S.rebuild(0.3 * S.dhat); }
      if (patience > 0) { double prog = tsum / std::max(1, D.V - V0); bool better = prog > bestp + 5e-4 || (all && ms < 0.7 * bestms); if (better) { bestp = std::max(bestp, prog); bestms = std::min(bestms, ms); quiet = 0; } else if (++quiet > patience && rolling.empty()) { reroll(all ? std::max(1e-3, 0.3 * ms) : tolc); quiet = 0; bestms = 1e9; bestp = 0; } }
      setL(); S.edges();
      for (int j = 0; j < inner; j++) fr = S.step(S.dual > 0 ? 3 * cgN : cgN, S.dual > 0 ? 0.01 : cgT, ridge, 0.3 * S.dhat); it++;
      if (opt.count("snags") && now() - tl > num("snags", 40)) { opt.erase("snags"); for (size_t e = 0; e < S.c.size(); e++) if (std::fabs(S.c[e]) > tolc) { int a = D.E[e][0], b = D.E[e][1]; printf("   edge %d-%d rings %d %d c %.3f lam %.3f L %.2f tv %.2f %.2f |", a, b, D.ring[a], D.ring[b], S.c[e], S.lam[e], S.L[e], tv[a], tv[b]); vector<std::pair<double, int>> q; for (size_t i = 0; i < S.C.size(); i++) for (int j = 0; j < 4; j++) if ((S.C[i].i[j] == a || S.C[i].i[j] == b) && std::fabs(S.C[i].w[j]) > 0.05) { q.push_back({S.C[i].d, (int)i}); break; } std::sort(q.begin(), q.end()); for (int i = 0; i < 3 && i < (int)q.size(); i++) { auto& z = S.C[q[i].second]; printf(" %s d%.3f [%d %d %d %d]r%d%d%d%d", z.ee ? "EE" : "VT", z.d, z.i[0], z.i[1], z.i[2], z.i[3], D.ring[z.i[0]], D.ring[z.i[1]], D.ring[z.i[2]], D.ring[z.i[3]]); } printf("\n"); } }
      if (now() - tp > num("every", 20)) { tp = now(); double lm = 0; for (double l : S.lam) lm = std::max(lm, std::fabs(l)); printf("  %5.0fs it %ld grown %.4f (min %.2f, %d short) strain %.2e hot %d gap %.2e contacts %zu lam %.3f took %.2f rolled %ld/%ld cap %.2f | lists %ld+%ld steps %ld back %ld fall %ld build %.0f cg %.0f filt %.0f, %.0f cg/step\n", now() - tl, it, tsum / std::max(1, D.V - V0), tmin, D.V - V0 - full, S.maxStrain(), hot, S.minGap, S.C.size(), lm, fr, nroll, npoint, S.lamMax, S.nList, S.nPart, S.nStep, S.nBack, S.nFall, S.tBuild, S.tCG, S.tFilt, (double)S.nCG / std::max(1L, S.nStep)); }
    }
    double t1 = now(); int widen = (int)num("widen", 60); S.dual = 1; for (int j = 0; j < widen; j++) { S.step(cgN * 3, 0.01, ridge, 0.3 * S.dhat); }
    double g0 = S.minGap, e0 = S.maxStrain(); double e1 = S.polish(20); S.rebuild(0.3 * S.dhat); double q[4]; { vector<double> d; for (auto& cc : S.C) d.push_back(cc.d); std::sort(d.begin(), d.end()); for (int j = 0; j < 4; j++) d.empty() ? q[j] = 9 : q[j] = d[(size_t)(d.size() * (double[]){0, .001, .01, .1}[j])]; }
    double R = 0; V3 cen{0, 0, 0}; for (auto& p : S.x) cen = cen + (1. / D.V) * p; for (auto& p : S.x) R = std::max(R, norm(p - cen));
    printf("LAYER %d done: %.1fs (+%.1fs widening), %ld stars re-rolled, crossings %ld, gap %.5f (before polish %.5f, strain %.1e), edge error %.1e, contacts %zu, gap quantiles .1%% %.4f 1%% %.4f 10%% %.4f, radius %.2f\n", layer, t1 - tl, now() - t1, nroll, S.crossings(), S.minGap, g0, e0, e1, S.C.size(), q[1], q[2], q[3], R);
    x = S.x; save(out + "/sheet_" + std::to_string(layer) + ".bin", x, layer);
  }
  printf("total %.1fs\n", now() - T0); return 0;
}
