// The abstract {3,7} disk of n layers, numbered exactly as ../lab/disk.py and ../lattice.js number it.
#pragma once
#include <array>
#include <vector>
#include <algorithm>
#include <cstdint>
struct Disk {
  int n = 0, V = 0;
  std::vector<std::array<int,3>> T;
  std::vector<std::array<int,2>> E;          // u < v
  std::vector<int> ring;                     // layer of each corner
  std::vector<int> layerV, layerT;           // corners / triangles in the first k layers
  std::vector<int> rim;                      // boundary corners in order
  // how the last layer was attached: rim edge i of the disk before got apex[i]; corner i got extra[i] (0..2 more)
  std::vector<int> prim, apex; std::vector<std::vector<int>> extra;
};
inline Disk makeDisk(int n) {
  Disk D; D.n = n; D.V = 1; D.ring = {0}; D.layerV = {1}; D.layerT = {0};
  std::vector<int> b, deg(8, 0);
  for (int i = 1; i <= 7; i++) { b.push_back(i); D.ring.push_back(1); }
  D.V = 8;
  auto tri = [&](int a, int c, int d) { D.T.push_back({a, c, d}); deg[a]++; deg[c]++; deg[d]++; };
  for (int i = 0; i < 7; i++) tri(0, b[i], b[(i + 1) % 7]);
  D.layerV.push_back(D.V); D.layerT.push_back((int)D.T.size());
  for (int r = 2; r <= n; r++) {
    int m = (int)b.size(); std::vector<int> nb, ap(m); std::vector<std::vector<int>> ex(m);
    for (int i = 0; i < m; i++) { ap[i] = D.V++; D.ring.push_back(r); deg.push_back(0); }
    for (int i = 0; i < m; i++) tri(b[i], ap[i], b[(i + 1) % m]);
    for (int i = 0; i < m; i++) {
      int v = b[i], need = 7 - deg[v]; std::vector<int> ch{ap[(i + m - 1) % m]};
      for (int k = 0; k < need - 1; k++) { ch.push_back(D.V++); D.ring.push_back(r); deg.push_back(0); ex[i].push_back(ch.back()); }
      ch.push_back(ap[i]);
      for (size_t k = 0; k + 1 < ch.size(); k++) tri(v, ch[k], ch[k + 1]);
      nb.insert(nb.end(), ch.begin(), ch.end() - 1);
    }
    D.prim = b; D.apex = ap; D.extra = ex; b = nb;
    D.layerV.push_back(D.V); D.layerT.push_back((int)D.T.size());
  }
  D.rim = b;
  for (auto& t : D.T) for (int i = 0; i < 3; i++) { int u = t[i], v = t[(i + 1) % 3]; if (u > v) std::swap(u, v); D.E.push_back({u, v}); }
  std::sort(D.E.begin(), D.E.end()); D.E.erase(std::unique(D.E.begin(), D.E.end()), D.E.end());
  return D;
}
