// Take a whole sheet with wrong edge lengths that crosses nothing and bring its edges to 1 without letting it cross:
//   ./press IN.bin OUT.bin [--mu0 1e-3] [--mu 1e-6] [--fall .97] [--reach .3] [--seconds 60] [--threads 1] [--stiff 1] [--hub .1] [--reach0 .05]
// The contacts push hard at first (mu0), which opens the stack, then ever less (times --fall after each step) down to mu; then the springs stiffen
// as long as that helps. The few edges near the middle hold back everything outside them, so they are stiffer (--hub). OUT.bin.part holds the sheet as it stood at the last report. OUT.bin is written with exact edges if they can be put back without a crossing, else as it stands.
#include "solver.hpp"
#include <map>
#include <omp.h>
#include <random>
#include <string>
using std::string;
int main(int n_, char** a) {
  std::map<string, double> o; for (int i = 3; i + 1 < n_; i += 2) o[a[i] + 2] = atof(a[i + 1]); auto num = [&](const char* k, double d) { return o.count(k) ? o[k] : d; }; omp_set_num_threads((int)num("threads", 1));
  FILE* f = fopen(a[1], "rb"); int hd[2]; if (!f || fread(hd, 4, 2, f) != 2) { printf("cannot read %s\n", a[1]); return 2; } int n = hd[0]; Disk D = makeDisk(n); vector<V3> x(hd[1]); if (hd[1] != D.V || fread(x.data(), 24, D.V, f) != (size_t)D.V) return 2; fclose(f);
  Solver S; S.init(D); S.x = x; S.dhat = num("reach", .3); S.margin = num("margin", .7); S.lamMax = S.lamMin = 0; S.resolve = 1; S.mu = num("mu0", 1e-3); const double skin = num("skin", .1), muEnd = num("mu", 1e-6), fall = num("fall", .97), T = num("seconds", 60); S.rebuild(skin); S.edges();
  std::mt19937_64 rng((int)num("seed", 1)); std::normal_distribution<double> N; const double shake = num("shake", 0);
  auto rms = [&]() { S.edges(); double s = 0; for (double c : S.c) s += c * c; return std::sqrt(s / S.c.size()); }; auto rad = [&]() { V3 c{0, 0, 0}; for (auto& p : S.x) c = c + (1. / D.V) * p; double s = 0; for (auto& p : S.x) { V3 q = p - c; s += dot(q, q) / D.V; } return std::sqrt(s); };
  long cr = S.crossings(); printf("start: rms edge error %.4f, worst %.3f, crossings %ld, closest %.1e, size %.2f\n", rms(), S.maxStrain(), cr, S.minGap, rad()); if (cr) { printf("it crosses itself at the start\n"); return 1; }
  auto put = [&](const string& p) { FILE* f = fopen(p.c_str(), "wb"); int h[2] = {n, D.V}; fwrite(h, 4, 2, f); fwrite(S.x.data(), 24, D.V, f); fclose(f); };
  double t0 = now(), tp = t0, k = num("stiff", 1), last = 1e9; int it = 0, calm = 0; const double hub = num("hub", .1), hubMax = num("hubmax", 100), reach = S.dhat, wide = num("widen", 1.03); S.dhat = std::min(reach, num("reach0", .05));
  vector<double> w0(D.E.size(), 1), count(n + 1, 0); for (int q : D.ring) count[q]++; for (size_t e = 0; e < D.E.size(); e++) w0[e] = std::max(1., std::min(hubMax, hub * count[n] / std::max(1., count[std::max(D.ring[D.E[e][0]], D.ring[D.E[e][1]])])));
  auto stiff = [&]() { for (size_t e = 0; e < w0.size(); e++) S.ke[e] = k * w0[e]; }; stiff(); S.rebuild(skin); const double every = num("every", 10);
  while (now() - t0 < T) { if (shake > 0 && S.mu > muEnd) { S.push.resize(D.V); for (auto& p : S.push) p = shake * V3{N(rng), N(rng), N(rng)}; } else S.push.clear();
    S.step(120, .05, 0, skin); it++; if (S.dhat < reach) { S.dhat = std::min(reach, S.dhat * wide); S.rebuild(skin); } if (S.mu > muEnd) S.mu = std::max(muEnd, S.mu * fall); else if (it % 20 == 0) { double r = rms(); if (r > last * .98) calm++; else calm = 0; last = r; if (r < 1e-7) break; if (r < 2e-6 || calm >= 1) { if (k > num("stiffest", 1e4)) break; k *= num("harden", 1.2); stiff(); calm = 0; } }
    if (now() - tp > every) { tp = now(); printf("  %4.0f s, %5d steps: contact %.1e, stiffness %.1e, rms %.2e, worst %.1e, closest %.4f, size %.2f\n", now() - t0, it, S.mu, k, rms(), S.maxStrain(), S.minGap, rad()); fflush(stdout); put(string(a[2]) + ".part"); } }
  remove((string(a[2]) + ".part").c_str()); double r = rms(), w = S.maxStrain(); auto keep = S.x; double e = S.polish(30); S.rebuild(skin); cr = S.crossings(); bool ok = cr == 0 && e < 1e-12; printf("end after %.0f s, %d steps: rms %.2e, worst %.1e; edges put back: error %.1e, crossings %ld, closest %.4f, size %.2f  %s\n", now() - t0, it, r, w, e, cr, S.minGap, rad(), ok ? "EXACT" : "not exact");
  if (!ok) S.x = keep; put(a[2]); return !ok; }
