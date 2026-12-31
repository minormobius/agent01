// How many corners of the last ring but one must stay unfinished before the rest is an exact sheet?
//   g++ -O3 -march=native -ffast-math -fno-finite-math-only -fopenmp -std=c++17 -o voids voids.cpp     (it uses NaN)
//   ./voids STATE_OR_SHEET.bin OUT.bin [--batch .002] [--cap .01] [--seconds 60] [--threads 1] [--reach .12] [--mu 1e-6]
// Takes a sheet of n layers, whole or not, whose edges are not quite 1. It relaxes and stiffens the springs; when they still hold more energy than --cap it takes out the outer fans that carry the most load (a void is a corner
// of ring n-1 that does not have its seven triangles), relaxes again, and so on until the edges can be put back to 1 with no crossing. Only layer n is ever opened.
// OUT.bin has NaN for a corner that is not there, as check.py wants it.
#include "solver.hpp"
#include <cmath>
#include <map>
#include <omp.h>
#include <string>
using std::string;
int main(int c, char** a) {
  std::map<string, double> o; for (int i = 3; i + 1 < c; i += 2) o[a[i] + 2] = atof(a[i + 1]); auto num = [&](const char* k, double d) { return o.count(k) ? o[k] : d; }; omp_set_num_threads((int)num("threads", 1));
  const bool state = string(a[1]).find("state") != string::npos;     // roll's state.bin: three numbers, two doubles, places, sizes, who is there
  FILE* f = fopen(a[1], "rb"); int hd[2]; if (!f || fread(hd, 4, 2, f) != 2) { printf("cannot read %s\n", a[1]); return 2; } int n = hd[0]; Disk D = makeDisk(n); vector<V3> x(D.V); if (state) fseek(f, 28, SEEK_SET); if (hd[1] != D.V || fread(x.data(), 24, D.V, f) != (size_t)D.V) { printf("not a sheet of %d corners\n", D.V); return 2; }
  vector<char> on(D.V, 1); if (state) { vector<double> tv(D.V); if (fread(tv.data(), 8, D.V, f) != (size_t)D.V || fread(on.data(), 1, D.V, f) != (size_t)D.V) return 2; for (int v = 0; v < D.V; v++) if (tv[v] < 1) on[v] = 0; } fclose(f); for (int v = 0; v < D.V; v++) if (!std::isfinite((double)x[v].x) || x[v].x != x[v].x) { on[v] = 0; x[v] = {1e3 + v, 0, 0}; }
  Solver S; S.init(D); S.x = x; S.on = on; S.mu = num("mu", 1e-6); S.dhat = num("reach", .12); S.margin = .7; S.lamMax = S.lamMin = 0; S.resolve = 1; const double skin = .1; S.refresh(); S.rebuild(skin); S.edges();
  int m = (int)D.prim.size(); auto full = [&](int i) { bool ok = S.on[D.apex[i]] && S.on[D.apex[(i + m - 1) % m]]; for (int w : D.extra[i]) ok &= (bool)S.on[w]; return ok; }; auto voids = [&]() { int k = 0; for (int i = 0; i < m; i++) k += !full(i); return k; };
  int inside = 0; for (int v = 0; v < D.V; v++) inside += !S.on[v] && D.ring[v] < n; double k = num("stiff", 1); auto stiff = [&]() { for (size_t e = 0; e < S.ke.size(); e++) S.ke[e] = S.onE[e] ? k : 0; }; stiff();
  auto rms = [&]() { S.edges(); double s = 0; long z = 0; for (size_t e = 0; e < S.c.size(); e++) if (S.onE[e]) { s += S.c[e] * S.c[e]; z++; } return std::sqrt(s / z); };
  printf("start: %d voids of %d, %d corners missing further in, rms %.2e, worst %.1e\n", voids(), m, inside, rms(), S.maxStrain()); fflush(stdout); double t0 = now(), T = num("seconds", 60), last = 1e9; const double batch = num("batch", .002), good = num("good", 3e-5), cap = num("cap", .01); int steps = 0; bool exact = false;
  while (now() - t0 < T) { for (int j = 0; j < (int)num("rest", 6); j++) { S.step(80, .05, 0, skin); steps++; } double r = rms(), w = S.maxStrain();
    if (w < good) { auto keep = S.x; double e = S.polish(30); S.rebuild(skin); long cr = S.crossings(); if (e < 1e-12 && cr == 0) { exact = true; break; } S.x = keep; S.xl.clear(); S.rebuild(skin); S.edges(); k *= 3; stiff(); continue; }
    if (r < .8 * last) { last = r; continue; } last = r;                 // still settling by itself
    double pull = 0; for (size_t e = 0; e < S.c.size(); e++) if (S.onE[e]) pull += .5 * S.ke[e] * S.c[e] * S.c[e];
    if (pull < cap) { k *= num("harden", 2); stiff(); last = 1e9; continue; }      // the springs hold little: stiffen them. If they still hold much, somebody has to go
    vector<double> load(D.V, 0); for (size_t e = 0; e < S.c.size(); e++) if (S.onE[e]) { double q = .25 * S.ke[e] * S.c[e] * S.c[e]; load[D.E[e][0]] += q; load[D.E[e][1]] += q; } for (auto& q : S.C) { double z = .25 * S.mu * S.phi(q.d, q.r); for (int v : q.i) load[v] += z; }
    // only fans at the places that are off: at a corner of an edge that is off by a quarter of the worst, or at a corner of something in contact with it
    vector<char> hot(D.V, 0), by; for (size_t e = 0; e < S.c.size(); e++) if (S.onE[e] && std::fabs(S.c[e]) > .25 * w) for (int v : D.E[e]) hot[v] = 1; by = hot; for (auto& q : S.C) { bool h = false; for (int v : q.i) h |= hot[v] == 1; if (h) for (int v : q.i) by[v] = 1; }
    vector<std::pair<double, int>> L; double all = 0; for (int i = 0; i < m; i++) { if (!S.on[D.extra[i][0]] && !S.on[D.apex[i]]) continue; double z = load[D.prim[i]] + load[D.apex[i]] + load[D.apex[(i + m - 1) % m]]; bool at = by[D.prim[i]] || by[D.apex[i]] || by[D.apex[(i + m - 1) % m]]; for (int q : D.extra[i]) { z += load[q]; at |= (bool)by[q]; } if (!at) continue; L.push_back({-z, i}); all += z; } if (L.empty()) { int e0 = 0; for (size_t e = 0; e < S.c.size(); e++) if (S.onE[e] && std::fabs(S.c[e]) == w) e0 = (int)e; printf("stuck: no fan of the last layer is near the edge that is off by %.1e, between corners of rings %d and %d\n", w, D.ring[D.E[e0][0]], D.ring[D.E[e0][1]]); break; } std::sort(L.begin(), L.end()); int b = std::max(1, (int)(batch * m)); vector<char> hit(m, 0); int done = 0;
    for (auto& q : L) { if (done >= b) break; int i = q.second; if (hit[i]) continue; for (int d = -2; d <= 2; d++) hit[(i + d + m) % m] = 1; if (S.on[D.extra[i][0]]) for (int z : D.extra[i]) S.on[z] = 0; else { S.on[D.apex[i]] = 0; for (int z : D.extra[(i + 1) % m]) S.on[z] = 0; } done++; }   // first the fan; if it is gone already, the flap beside it
    S.refresh(); S.xl.clear(); S.rebuild(skin); S.edges(); stiff(); last = 1e9; static double tp = 0; if (now() - tp > num("every", 10)) { tp = now(); printf("  %4.0f s: %4d voids, stiffness %.0e, rms %.2e, worst %.1e, closest %.4f\n", now() - t0, voids(), k, r, w, S.minGap); fflush(stdout); } }
  int tri = 0; for (char q : S.onT) tri += q; printf("end after %.0f s: %d voids of %d (%.1f%%), %d triangles, rms %.1e, worst %.1e  %s\n", now() - t0, voids(), m, 100. * voids() / m, tri, rms(), S.maxStrain(), exact ? "EXACT" : "not exact");
  f = fopen(a[2], "wb"); fwrite(hd, 4, 2, f); for (int v = 0; v < D.V; v++) { V3 q = S.x[v]; if (!S.on[v]) q = {NAN, NAN, NAN}; fwrite(&q, 24, 1, f); } fclose(f); return !exact; }
