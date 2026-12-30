// How much room is left in a sheet: ./freedom SHEET.bin... prints one JSON line per sheet.
// A sheet of n layers has as many ways to bend as rim corners, less three. For each corner u on the last ring but one, everything is held still
// except the new corners between the two that u's star shares with its neighbours. With one such corner it has two places (the other is the
// mirror image: "flip"). With two they swing on a closed curve ("swing"): the share of it that crosses nothing, and the share
// that can be reached from where they are without crossing.
#include "disk.hpp"
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
using std::vector;
struct P { double x, y, z; };
static P operator+(P a, P b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; } static P operator-(P a, P b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; } static P operator*(double s, P a) { return {s * a.x, s * a.y, s * a.z}; }
static double dot(P a, P b) { return a.x * b.x + a.y * b.y + a.z * b.z; } static P cross(P a, P b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; } static P unit(P a) { return (1 / std::sqrt(dot(a, a))) * a; }
static bool pierce(P p, P q, P a, P b, P c) { P n = cross(b - a, c - a); double s = dot(p - a, n), t = dot(q - a, n); if (s * t > 0 || s == t) return false; P h = p + (s / (s - t)) * (q - p); return dot(cross(b - a, h - a), n) >= 0 && dot(cross(c - b, h - b), n) >= 0 && dot(cross(a - c, h - c), n) >= 0; }
int main(int argc, char** argv) {
  for (int f = 1; f < argc; f++) {
    FILE* g = fopen(argv[f], "rb"); int h[2]; if (!g || fread(h, 4, 2, g) != 2) continue; Disk D = makeDisk(h[0]); vector<P> x(D.V); if (fread(x.data(), 24, D.V, g) != (size_t)D.V) continue; fclose(g);
    int n = h[0]; 
    long flips = 0, flipOK = 0; double swing = 0, reach = 0, lsw = 0, lre = 0; long swings = 0, shut = 0; double rhoSum = 0; vector<double> dl(40, 0), dr(40, 0); vector<long> dn(40, 0); vector<long> hist(20, 0);
    const int R = (int)D.prim.size();
    for (int i = 0; i < R; i++) { const int u = D.prim[i]; vector<int> ch{D.apex[(i + R - 1) % R]}; ch.insert(ch.end(), D.extra[i].begin(), D.extra[i].end()); ch.push_back(D.apex[i]);   // the new corners round u, in order
      int m = (int)ch.size(); if (m != 3 && m != 4) continue; P o = x[u]; int a = ch.front(), b = ch.back(); P A = x[a] - o, B = x[b] - o;
      double area = 0; vector<int> near; for (size_t t = 0; t < D.T.size(); t++) { bool own = false; int hit = 0; for (int v : D.T[t]) hit += v == u; if (hit) for (int v : D.T[t]) for (int i = 1; i + 1 < m; i++) own |= v == ch[i]; if (own) continue; P c = (1 / 3.) * (x[D.T[t][0]] + x[D.T[t][1]] + x[D.T[t][2]]); if (dot(c - o, c - o) < 2.6) near.push_back((int)t); if (!hit && dot(c - o, c - o) < 1) area += std::sqrt(3.) / 4; }
      const double rho = area / (4 * M_PI / 3);                     // sheet per unit volume within one edge of u, u's own star not counted
      auto free3 = [&](const int* w, const P* p) { for (int t : near) { auto& q = D.T[t]; int sh = 0; bool in[3], wi[3] = {0, 0, 0}; for (int i = 0; i < 3; i++) { in[i] = q[i] == w[0] || q[i] == w[1] || q[i] == w[2]; sh += in[i]; for (int j = 0; j < 3; j++) wi[j] |= q[i] == w[j]; } if (sh >= 2) continue;
          for (int i = 0; i < 3; i++) { int j = (i + 1) % 3; if (!wi[i] && !wi[j] && pierce(p[i], p[j], x[q[0]], x[q[1]], x[q[2]])) return false; if (!in[i] && !in[j] && pierce(x[q[i]], x[q[j]], p[0], p[1], p[2])) return false; } } return true; };
      auto star = [&](const vector<P>& c) { for (int i = 0; i + 1 < m; i++) { int w[3] = {u, ch[i], ch[i + 1]}; P p[3] = {o, c[i], c[i + 1]}; if (!free3(w, p)) return false; }
        if (m == 4) { P q[4] = {c[0], c[1], c[2], c[3]}; if (pierce(q[0], q[1], o, q[2], q[3]) || pierce(q[2], q[3], o, q[0], q[1])) return false; } return true; };
      // directions at 60 degrees from both A and M: two of them; K = steps of half a degree
      auto third = [&](P L, P R, int side, P& out) { double c = dot(L, R); P k = cross(L, R); double s2 = dot(k, k); if (s2 < 1e-14) return false; double t = 0.5 / (1 + c); P e = t * (L + R); double r = 1 - dot(e, e); if (r < 0) return false; out = e + (side ? 1 : -1) * std::sqrt(r / s2) * k; return true; };
      if (m == 3) { P M = x[ch[1]] - o, e = unit(cross(A, B)); P N = M - 2 * dot(M, e) * e; flips++; flipOK += star({x[a], o + N, x[b]}); continue; }
      P e1 = unit(cross(A, B)), e2 = cross(A, e1); const int K = 720; const double r3 = std::sqrt(.75); vector<char> ok(2 * K, 2);   // 2 = the chain does not reach
      auto place = [&](double p, int s, P& M1, P& M2) { M1 = 0.5 * A + r3 * (std::cos(p) * e1 + std::sin(p) * e2); return third(M1, B, s, M2); };
      long good = 0, all = 0; for (int s = 0; s < 2; s++) for (int k = 0; k < K; k++) { P M1, M2; if (!place(2 * M_PI * k / K, s, M1, M2)) continue; all++; bool y = star({x[a], o + M1, o + M2, x[b]}); ok[s * K + k] = y; good += y; }
      P C1 = x[ch[1]] - o, C2 = x[ch[2]] - o; double p0 = std::atan2(dot(C1, e2), dot(C1, e1)); if (p0 < 0) p0 += 2 * M_PI; int k0 = (int)std::lround(p0 / (2 * M_PI) * K) % K, s0 = 0; { P M1, M2; double best = 9; for (int s = 0; s < 2; s++) if (place(p0, s, M1, M2) && dot(M2 - C2, M2 - C2) < best) { best = dot(M2 - C2, M2 - C2); s0 = s; } }
      // reachable: walk along the curve; at the end of the chain's reach the two sides join
      long seen = 0; { vector<char> v(2 * K, 0); vector<int> st{s0 * K + k0}; v[st[0]] = 1; while (!st.empty()) { int q = st.back(); st.pop_back(); seen++; int s = q / K, k = q % K; for (int d : {1, K - 1}) { int w = s * K + (k + d) % K; if (ok[w] == 2) w = (1 - s) * K + k; if (ok[w] == 1 && !v[w]) { v[w] = 1; st.push_back(w); } } } }
      double fs = double(std::max(good, 1L)) / all, fr = double(seen) / all; swings++; swing += fs; reach += fr; lsw += std::log(fs); lre += std::log(fr); shut += fr <= 1. / 180; rhoSum += rho; { int b = std::min(39, (int)(rho * 4)); dn[b]++; dl[b] += std::log(fs); dr[b] += rho; } hist[std::min(19, (int)(fr * 20))]++;
    }
    printf("{\"file\": \"%s\", \"n\": %d, \"flips\": %ld, \"flip_free\": %.5f, \"swings\": %ld, \"swing_free\": %.5f, \"swing_reach\": %.5f, \"log_free\": %.4f, \"log_reach\": %.4f, \"shut\": %.4f, \"hist\": [", argv[f], n, flips, double(flipOK) / flips, swings, swing / swings, reach / swings, lsw / swings, lre / swings, double(shut) / swings); for (int i = 0; i < 20; i++) printf("%s%ld", i ? ", " : "", hist[i]); printf("], \"rho\": %.4f, \"by_rho\": [", rhoSum / swings); { bool first = true; for (int b = 0; b < 40; b++) if (dn[b]) { printf("%s[%.3f, %.3f, %ld]", first ? "" : ", ", dr[b] / dn[b], dl[b] / dn[b], dn[b]); first = false; } } printf("]}\n"); fflush(stdout);
  }
}
