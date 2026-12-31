// The ball for the page: g++ -O3 -march=native -fopenmp -std=c++17 -o /tmp/bake bake.cpp && xz -dc ../../seven/roll/data/far_20.bin.xz > /tmp/far.bin && /tmp/bake /tmp/far.bin ../ball.bin && gzip -9n ../ball.bin
// In: a sheet of seven/roll/far.cpp (ring, address in the tiling and place of every corner; triangles). Out, little endian:
//   4 x int32: "SEV1", corners V, triangles F, rings R. Then R+1 uint32: where ring r starts (corners go ring by ring, in tiling order round each ring).
//   float32 s, and the places as 24-bit integers k, x = k / s: first all low bytes of all x, then middle, then high; y; z. Rounding is below 1.3e-6 of an edge.
//   triangles (m, a, b) in the order they grew, all turned the same way: m the closed corner whose star brought it. As differences (m to the last m, a - m, b - m), zigzag, 9 planes of bytes.
//   shade: how open the air is over each corner of each triangle, 0 to 15, above and below: 3 bytes a triangle, low half above.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <map>
#include <string>
#include <unordered_map>
#include <vector>
using std::vector; struct V3 { double x, y, z; };
static V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; } static V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; } static V3 operator*(double s, V3 a) { return {s * a.x, s * a.y, s * a.z}; }
static double dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; } static V3 cross(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; } static V3 unit(V3 a) { return (1 / std::sqrt(dot(a, a))) * a; }
int main(int c, char** arg) {
  FILE* f = fopen(arg[1], "rb"); int h[4]; if (c < 3 || !f || fread(h, 4, 4, f) != 4 || h[0] != 0x31524146) { printf("not a far sheet\n"); return 2; }
  const int V = h[1], F = h[2]; vector<int> ring(V); vector<std::string> ad(V); vector<V3> x(V); vector<std::array<int, 3>> T(F);
  for (int v = 0; v < V; v++) { char a[33] = {0}; if (fread(&ring[v], 4, 1, f) != 1 || fread(a, 1, 32, f) != 32 || fread(&x[v], 8, 3, f) != 3) return 2; ad[v] = a; } if (fread(T.data(), 12, F, f) != (size_t)F) return 2; fclose(f);
  vector<int> by(V), at(V); for (int v = 0; v < V; v++) by[v] = v; std::sort(by.begin(), by.end(), [&](int a, int b) { return ring[a] != ring[b] ? ring[a] < ring[b] : ad[a] < ad[b]; }); for (int i = 0; i < V; i++) at[by[i]] = i;
  { auto r = ring; auto y = x; for (int v = 0; v < V; v++) { ring[at[v]] = r[v]; x[at[v]] = y[v]; } } for (auto& t : T) for (int& v : t) v = at[v]; const V3 o = x[0]; for (auto& p : x) p = p - o;
  vector<int> deg(V); for (auto& t : T) for (int v : t) deg[v]++;                                            // seven triangles: closed
  std::unordered_map<uint64_t, std::array<int, 2>> E; auto key = [&](int a, int b) { return (uint64_t)std::min(a, b) * V + std::max(a, b); };
  for (int i = 0; i < F; i++) for (int k = 0; k < 3; k++) { auto& e = E.try_emplace(key(T[i][k], T[i][(k + 1) % 3]), std::array<int, 2>{-1, -1}).first->second; e[e[0] >= 0] = i; }
  { vector<char> seen(F); vector<int> q{0}; seen[0] = 1; for (size_t i = 0; i < q.size(); i++) for (int k = 0; k < 3; k++) { int a = T[q[i]][k], b = T[q[i]][(k + 1) % 3]; for (int t : E[key(a, b)]) if (t >= 0 && !seen[t]) { seen[t] = 1; q.push_back(t); for (int j = 0; j < 3; j++) if (T[t][j] == a && T[t][(j + 1) % 3] == b) { std::swap(T[t][0], T[t][1]); break; } } } if ((int)q.size() != F) { printf("not one piece\n"); return 3; } }
  for (auto& t : T) { int m = -1; for (int k = 0; k < 3; k++) if (deg[t[k]] == 7 && (m < 0 || t[k] < t[m])) m = k; if (m < 0) { printf("a triangle without a closed corner\n"); return 3; } std::rotate(t.begin(), t.begin() + m, t.end()); } std::sort(T.begin(), T.end());
  const int R = 1 + *std::max_element(ring.begin(), ring.end()); vector<uint32_t> start(R + 1); for (int r : ring) start[r + 1]++; for (int r = 0; r < R; r++) start[r + 1] += start[r];
  // shade: rays from just over the triangle, nearer to its corner, no longer than reach
  const double reach = 1.4; const int rays = 48; const int G = 48; auto cell = [&](double u) { return std::clamp((int)std::floor(u) + G / 2, 0, G - 1); }; vector<vector<int>> grid(G * G * G); vector<V3> e1(F), e2(F), nn(F);
  for (int i = 0; i < F; i++) { V3 a = x[T[i][0]], b = x[T[i][1]], d = x[T[i][2]]; e1[i] = b - a; e2[i] = d - a; nn[i] = unit(cross(e1[i], e2[i])); auto lo = [&](double p, double q, double r) { return cell(std::min({p, q, r})); }; auto hi = [&](double p, double q, double r) { return cell(std::max({p, q, r})); };
    for (int X = lo(a.x, b.x, d.x); X <= hi(a.x, b.x, d.x); X++) for (int Y = lo(a.y, b.y, d.y); Y <= hi(a.y, b.y, d.y); Y++) for (int Z = lo(a.z, b.z, d.z); Z <= hi(a.z, b.z, d.z); Z++) grid[(X * G + Y) * G + Z].push_back(i); }
  auto hit = [&](V3 p, V3 d, int own) { double best = reach; V3 q = p; double s = 0; int last = -1; while (s < best) { int id = (cell(q.x) * G + cell(q.y)) * G + cell(q.z); if (id != last) { last = id; for (int i : grid[id]) if (i != own) { V3 w = cross(d, e2[i]); double z = dot(e1[i], w); if (std::fabs(z) < 1e-12) continue; V3 t = p - x[T[i][0]]; double u = dot(t, w) / z; if (u < 0 || u > 1) continue; V3 k = cross(t, e1[i]); double v = dot(d, k) / z; if (v < 0 || u + v > 1) continue; double r = dot(e2[i], k) / z; if (r > 1e-6 && r < best) best = r; } }
      double step = 1e9; for (auto [a, b] : {std::pair<double, double>{q.x, d.x}, {q.y, d.y}, {q.z, d.z}}) if (b > 1e-9) step = std::min(step, (std::floor(a) + 1 - a) / b); else if (b < -1e-9) step = std::min(step, (std::floor(a) - a) / b); step = std::max(step, 0.) + 1e-6; s += step; q = p + s * d; } return best; };
  vector<uint8_t> shade(3 * (size_t)F); double mean = 0;
#pragma omp parallel for schedule(dynamic, 256) reduction(+ : mean)
  for (int i = 0; i < F; i++) for (int k = 0; k < 3; k++) { int two[2]; V3 p = .7 * x[T[i][k]] + .15 * (x[T[i][(k + 1) % 3]] + x[T[i][(k + 2) % 3]]);
      for (int side = 0; side < 2; side++) { V3 n = (side ? -1. : 1.) * nn[i], a = unit(e1[i]), b = cross(n, a); double open = 0, turn = (i * 3 + k) * .754877666; for (int j = 0; j < rays; j++) { double u = (j + .5) / rays, w = 2 * M_PI * (j * .618033989 + turn), s = std::sqrt(u); open += std::pow(hit(p + 1e-5 * n, s * std::cos(w) * a + s * std::sin(w) * b + std::sqrt(1 - u) * n, i) / reach, .8); } two[side] = std::min(15, (int)(16 * open / rays)); mean += open / rays; }
      shade[3 * (size_t)i + k] = two[0] | two[1] << 4; }
  double big = 0; for (auto& p : x) big = std::max({big, std::fabs(p.x), std::fabs(p.y), std::fabs(p.z)}); const float s = (float)(8388600 / big); vector<uint8_t> out; auto put = [&](const void* p, size_t n) { out.insert(out.end(), (const uint8_t*)p, (const uint8_t*)p + n); }; int hd[4] = {0x31564553, V, F, R}; put(hd, 16); put(start.data(), 4 * (R + 1)); put(&s, 4);
  for (int k = 0; k < 3; k++) for (int b = 0; b < 3; b++) for (auto& p : x) { int32_t q = (int32_t)std::lround((k == 0 ? p.x : k == 1 ? p.y : p.z) * s); out.push_back(q >> (8 * b) & 255); }
  for (int k = 0; k < 3; k++) for (int b = 0; b < 3; b++) for (int i = 0; i < F; i++) { int d = k == 0 ? T[i][0] - (i ? T[i - 1][0] : 0) : T[i][k] - T[i][0]; uint32_t z = d < 0 ? -2 * d - 1 : 2 * d; if (z >> 24) return 3; out.push_back(z >> (8 * b) & 255); }
  put(shade.data(), shade.size()); f = fopen(arg[2], "wb"); fwrite(out.data(), 1, out.size(), f); fclose(f); int closed = 0; for (int d : deg) closed += d == 7;
  printf("%d corners in %d rings, %d of them closed, %d triangles, openness %.2f on average, %zu bytes\n", V, R, closed, F, mean / 6 / F, out.size());
}
