// Measure one or more sheets: ./measure sheet_7.bin ... > lines of JSON, one a sheet.
// For every triangle a ray leaves its centre along each normal; the first other triangle it meets (sharing no corner)
// gives the spacing there, the angle between the two, and which sides face each other.
#include "solver.hpp"
#include <map>
#include <string>
using std::string;
static bool load(const char* f, vector<V3>& x, int& n) { FILE* h = fopen(f, "rb"); if (!h) return false; int hd[2]; bool ok = fread(hd, 4, 2, h) == 2; n = hd[0]; x.resize(hd[1]); ok = ok && fread(x.data(), 24, x.size(), h) == x.size(); fclose(h); return ok; }
template <class T> static void put(const char* k, const vector<T>& v, const char* f) { printf(",\"%s\":[", k); for (size_t i = 0; i < v.size(); i++) { if (i) printf(","); printf(f, v[i]); } printf("]"); }
int main(int c, char** a) {
  std::map<int, Disk> disks;
  for (int f = 1; f < c; f++) {
    vector<V3> x; int n; if (!load(a[f], x, n)) { fprintf(stderr, "cannot read %s\n", a[f]); continue; } if (!disks.count(n)) disks[n] = makeDisk(n); const Disk& D = disks[n]; int V = D.V, F = (int)D.T.size();
    V3 cen{0, 0, 0}; for (auto& p : x) cen = cen + (1. / V) * p; double rg = 0; for (auto& p : x) { V3 q = p - cen; rg += dot(q, q) / V; }
    vector<double> ringR(n + 1, 0); vector<long> ringN(n + 1, 0); for (int v = 0; v < V; v++) { ringR[D.ring[v]] += norm(x[v] - x[0]); ringN[D.ring[v]]++; } for (int r = 0; r <= n; r++) ringR[r] /= ringN[r];
    vector<long> shell(24, 0); for (int v = 0; v < V; v++) { int s = (int)(norm(x[v] - cen) * 2); if (s < 24) shell[s]++; }
    // folds: signed angle from flat at every inner edge (positive = towards the triangle's normal), by ring of its nearer end
    std::map<std::pair<int, int>, vector<int>> et; for (int t = 0; t < F; t++) for (int j = 0; j < 3; j++) { int p = D.T[t][j], q = D.T[t][(j + 1) % 3]; et[{std::min(p, q), std::max(p, q)}].push_back(t); }
    vector<V3> N(F), M(F); for (int t = 0; t < F; t++) { V3 p = x[D.T[t][0]], q = x[D.T[t][1]], r = x[D.T[t][2]]; N[t] = unit(cross(q - p, r - p)); M[t] = (1. / 3) * (p + q + r); }
    // disk.hpp's triangles are not all listed the same way round: orient them by spreading from the first
    { vector<vector<int>> nb(F); for (auto& e : et) if (e.second.size() == 2) { nb[e.second[0]].push_back(e.second[1]); nb[e.second[1]].push_back(e.second[0]); } vector<char> seen(F, 0); vector<int> st{0}; seen[0] = 1; vector<char> flip(F, 0); auto dir = [&](int t, int p, int q) { for (int j = 0; j < 3; j++) if (D.T[t][j] == p && D.T[t][(j + 1) % 3] == q) return true; return false; };
      while (!st.empty()) { int t = st.back(); st.pop_back(); for (int u : nb[t]) if (!seen[u]) { seen[u] = 1; int p = -1, q = -1; for (int v : D.T[t]) for (int w : D.T[u]) if (v == w) (p < 0 ? p : q) = v; flip[u] = dir(t, p, q) == dir(u, p, q) ? !flip[t] : flip[t]; st.push_back(u); } } for (int t = 0; t < F; t++) if (flip[t]) N[t] = -1 * N[t]; }
    vector<vector<long>> fold(n, vector<long>(36, 0)); vector<double> fold2(n, 0), foldN(n, 0); std::map<std::pair<int, int>, double> ang;
    for (auto& e : et) { if (e.second.size() < 2) continue; int t = e.second[0], u = e.second[1], p = e.first.first, q = e.first.second, w = -1; for (int v : D.T[u]) if (v != p && v != q) w = v; double s = dot(N[t], x[w] - x[p]) > 0 ? 1 : -1, th = s * std::acos(std::max(-1., std::min(1., dot(N[t], N[u])))); ang[e.first] = th; int r = std::min(D.ring[p], D.ring[q]); fold[r][std::min(35, (int)((th + M_PI) / (2 * M_PI) * 36))]++; fold2[r] += th * th; foldN[r]++; }
    for (int r = 0; r < n; r++) fold2[r] = std::sqrt(fold2[r] / std::max(1., foldN[r])) * 180 / M_PI;
    // corners: how the seven folds round a full corner turn: signs in order, up to turning, turning over and swapping sides
    std::map<int, long> word; vector<vector<int>> star(V); for (int t = 0; t < F; t++) for (int v : D.T[t]) star[v].push_back(t);
    vector<double> K; for (int v = 0; v < V; v++) { if (D.ring[v] >= n) continue; vector<int> loop; int cur = -1; for (int w : D.T[star[v][0]]) if (w != v) { cur = w; break; } int t = star[v][0]; for (int k = 0; k < 7; k++) { loop.push_back(cur); int nx = -1; for (int w : D.T[t]) if (w != v && w != cur) nx = w; cur = nx; for (int u : star[v]) if (u != t && (D.T[u][0] == cur || D.T[u][1] == cur || D.T[u][2] == cur)) { t = u; break; } }
      int b = 0; double z = 0; for (int k = 0; k < 7; k++) { double th = ang[{std::min(v, loop[k]), std::max(v, loop[k])}]; z += std::fabs(th); if (th > 0) b |= 1 << k; } K.push_back(z); int best = 1 << 7; for (int g = 0; g < 28; g++) { int w = 0; for (int k = 0; k < 7; k++) { int j = (g & 1) ? (7 - k + g / 4) % 7 : (k + g / 4) % 7; bool on = b >> j & 1; if (g & 2) on = !on; if (on) w |= 1 << k; } best = std::min(best, w); } word[best]++; }
    // rays
    const double c0 = 0.4; V3 lo = x[0], hi = x[0]; for (auto& p : x) { lo = {std::min(lo.x, p.x), std::min(lo.y, p.y), std::min(lo.z, p.z)}; hi = {std::max(hi.x, p.x), std::max(hi.y, p.y), std::max(hi.z, p.z)}; } int nx = (int)((hi.x - lo.x) / c0) + 1, ny = (int)((hi.y - lo.y) / c0) + 1, nz = (int)((hi.z - lo.z) / c0) + 1; vector<vector<int>> cell((size_t)nx * ny * nz);
    for (int t = 0; t < F; t++) { int l[3], h[3]; for (int d = 0; d < 3; d++) { double p = 1e9, q = -1e9; for (int v : D.T[t]) { double y = (&x[v].x)[d] - (&lo.x)[d]; p = std::min(p, y); q = std::max(q, y); } l[d] = (int)(p / c0); h[d] = (int)(q / c0); } for (int i = l[0]; i <= h[0]; i++) for (int j = l[1]; j <= h[1]; j++) for (int k = l[2]; k <= h[2]; k++) cell[((size_t)i * ny + j) * nz + k].push_back(t); }
    vector<long> gapH(40, 0), cosH(20, 0), side(3, 0); long out = 0, hitN = 0; double sumG = 0, sumP2 = 0; vector<double> gapR(n + 1, 0); vector<long> gapRn(n + 1, 0); vector<double> p2(8, 0); vector<long> p2n(8, 0); vector<double> all;
    vector<int> ringT(F); for (int t = 0; t < F; t++) ringT[t] = std::max(D.ring[D.T[t][0]], std::max(D.ring[D.T[t][1]], D.ring[D.T[t][2]]));
    for (int t = 0; t < F; t++) for (int s : {1, -1}) { V3 d = (double)s * N[t], o = M[t]; double best = 1e9; int hit = -1; double far = 3.0; for (double r = 0; r < far + c0 && r < best + c0; r += 0.5 * c0) { V3 p = o + r * d - lo; int I = (int)std::floor(p.x / c0), J = (int)std::floor(p.y / c0), K2 = (int)std::floor(p.z / c0); for (int i = I - 1; i <= I + 1; i++) for (int j = J - 1; j <= J + 1; j++) for (int k = K2 - 1; k <= K2 + 1; k++) { if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) continue; for (int u : cell[((size_t)i * ny + j) * nz + k]) { bool sh = false; for (int v : D.T[t]) for (int w : D.T[u]) sh |= v == w; if (sh) continue; double dn = dot(N[u], d); if (std::fabs(dn) < 1e-9) continue; double q = dot(N[u], M[u] - o) / dn; if (q <= 0 || q >= best) continue; V3 h = o + q * d; V3 A = x[D.T[u][0]], B = x[D.T[u][1]], C = x[D.T[u][2]]; double e0 = dot(N[u], cross(B - A, h - A)), e1 = dot(N[u], cross(C - B, h - B)), e2 = dot(N[u], cross(A - C, h - C)); if ((e0 >= 0 && e1 >= 0 && e2 >= 0) || (e0 <= 0 && e1 <= 0 && e2 <= 0)) { best = q; hit = u; } } } }
      if (hit < 0 || best > far) { out++; continue; } double co = dot(N[t], N[hit]); hitN++; sumG += best; all.push_back(best); gapH[std::min(39, (int)(best * 20))]++; cosH[std::min(19, (int)(std::fabs(co) * 20))]++; double P = 1.5 * co * co - 0.5; sumP2 += P; int b = std::min(7, (int)(best * 10)); p2[b] += P; p2n[b]++; gapR[ringT[t]] += best; gapRn[ringT[t]]++; // the ray leaves side s of t and arrives on side -s*sign(co) of the other
      int s2 = co > 0 ? -s : s; side[s == s2 ? (s > 0 ? 0 : 2) : 1]++; }
    for (int r = 0; r <= n; r++) gapR[r] /= std::max(1L, gapRn[r]); for (int b = 0; b < 8; b++) p2[b] /= std::max(1L, p2n[b]); std::sort(all.begin(), all.end());
    // closest approach of parts that share no corner
    Solver S; S.init(D); S.x = x; vector<Contact> C; S.contacts(0.35, C); vector<double> ds; for (auto& q : C) ds.push_back(q.d); std::sort(ds.begin(), ds.end()); vector<long> near_(35, 0); for (double q : ds) near_[std::min(34, (int)(q * 100))]++; std::sort(K.begin(), K.end());
    printf("{\"file\":\"%s\",\"n\":%d,\"V\":%d,\"F\":%d,\"gap\":%.6f,\"rg\":%.4f,\"out\":%.4f,\"spacing\":%.4f,\"spacing_med\":%.4f,\"P2\":%.4f,\"turn_med\":%.4f", a[f], n, V, F, ds.empty() ? 9. : ds[0], std::sqrt(rg), out / (2. * F), sumG / std::max(1L, hitN), all.empty() ? 0 : all[all.size() / 2], sumP2 / std::max(1L, hitN), K.empty() ? 0 : K[K.size() / 2]);
    put("ringR", ringR, "%.4f"); put("shell", shell, "%ld"); put("foldrms", fold2, "%.2f"); for (int r = 0; r < n; r++) { string k = "fold" + std::to_string(r); put(k.c_str(), fold[r], "%ld"); } put("gapH", gapH, "%ld"); put("cosH", cosH, "%ld"); put("side", side, "%ld"); put("gapR", gapR, "%.4f"); put("p2", p2, "%.4f"); put("p2n", p2n, "%ld"); put("near", near_, "%ld");
    printf(",\"words\":{"); bool fi = true; for (auto& w : word) { printf("%s\"%d\":%ld", fi ? "" : ",", w.first, w.second); fi = false; } printf("}}\n");
  }
}
