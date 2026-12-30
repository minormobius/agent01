// Is there room for one more layer?  g++ -O3 -march=native -ffast-math -fopenmp -std=c++17 -o nextlayer nextlayer.cpp;  ./nextlayer [-m TRIES] SHEET.bin...
// The sheet is held still. For each rim corner alone, complete its star with random unit triangles between its two rim edges and count the
// completions that cross neither the sheet nor themselves. A rim corner for which none is found cannot be completed unless the sheet bends
// (a random search: "none in TRIES", not a proof). Stars of neighbouring rim corners are not looked at together, so the real room is less.
#include "disk.hpp"
#include "solver.hpp"
#include <cstring>
#include <random>
int main(int c, char** a) {
  long tries = 20000; for (int f = 1; f < c; f++) { if (!strcmp(a[f], "-m")) { tries = atol(a[++f]); continue; }
    FILE* h = fopen(a[f], "rb"); int hd[2]; if (!h || fread(hd, 4, 2, h) != 2) { printf("cannot read %s\n", a[f]); continue; } vector<V3> x(hd[1]); if (fread(x.data(), 24, hd[1], h) != (size_t)hd[1]) return 1; fclose(h); int n = hd[0]; Disk D = makeDisk(n);
    vector<vector<int>> at(D.V); for (size_t t = 0; t < D.T.size(); t++) for (int v : D.T[t]) at[v].push_back((int)t); int m = (int)D.rim.size(); vector<double> share(m); vector<int> need(m);
#pragma omp parallel for schedule(dynamic, 1)
    for (int i = 0; i < m; i++) { int v = D.rim[i], p = D.rim[(i + m - 1) % m], q = D.rim[(i + 1) % m]; int k = 7 - (int)at[v].size(); need[i] = k; V3 O = x[v], P = x[p] - O, Q = x[q] - O; std::mt19937_64 g(i + 1); std::normal_distribution<double> N;
      vector<int> near; for (size_t t = 0; t < D.T.size(); t++) { V3 z = (1. / 3) * (x[D.T[t][0]] + x[D.T[t][1]] + x[D.T[t][2]]) - O; if (dot(z, z) < 1.6 * 1.6) near.push_back((int)t); } long good = 0;
      for (long s = 0; s < tries; s++) { vector<V3> d{P}; bool ok = true; for (int j = 0; j < k - 2; j++) { V3 e = d.back(), r = {N(g), N(g), N(g)}; r = unit(r - dot(r, e) * e); d.push_back(0.5 * e + std::sqrt(0.75) * r); }
        V3 e = d.back(); double co = dot(e, Q), y = 0.5 / (1 + co); V3 w = cross(e, Q); double b = 1 - 2 * y * y * (1 + co), l = norm(w); if (b <= 0 || l < 1e-9) continue; d.push_back(y * (e + Q) + ((g() & 1 ? 1. : -1.) * std::sqrt(b) / l) * w); d.push_back(Q); int R = (int)d.size() - 1; V3 Z{0, 0, 0};
        for (int j = 0; j < R && ok; j++) for (int u = 0; u < R && ok; u++) if (u != j && u != j + 1 && u + 1 != j) ok = !Solver::pierces(d[u], d[u + 1], Z, d[j], d[j + 1]);
        for (size_t z = 0; z < near.size() && ok; z++) { auto& T = D.T[near[z]]; V3 X[3] = {x[T[0]] - O, x[T[1]] - O, x[T[2]] - O}; int own = -1; for (int j = 0; j < 3; j++) if (T[j] == v) own = j; bool tp = T[0] == p || T[1] == p || T[2] == p, tq = T[0] == q || T[1] == q || T[2] == q;
          for (int j = 0; j < R && ok; j++) { bool a0 = j == 0 && tp, a1 = j == R - 1 && tq; for (int u = 0; u < 3 && ok; u++) { int A = u, B = (u + 1) % 3; if (A == own || B == own) continue; if (j == 0 && (T[A] == p || T[B] == p)) continue; if (j == R - 1 && (T[A] == q || T[B] == q)) continue; ok = !Solver::pierces(X[A], X[B], Z, d[j], d[j + 1]); }
            if (ok && !a0 && !a1) ok = !Solver::pierces(d[j], d[j + 1], X[0], X[1], X[2]); }
          for (int j = 1; j < R && ok && own < 0; j++) ok = !Solver::pierces(Z, d[j], X[0], X[1], X[2]); }
        good += ok; }
      share[i] = (double)good / tries; }
    long none = 0; for (double s : share) none += s == 0; std::sort(share.begin(), share.end()); double mean = 0; for (double s : share) mean += s / m; printf("%s: %d layers, %d rim corners; none of %ld completions fits at %ld of them; share that fits: mean %.2g, median %.2g\n", a[f], n, m, tries, none, mean, share[m / 2]); fflush(stdout); }
}
