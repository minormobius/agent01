// Integer certificate for pair separation. Floating point only proposes
// directions. C++17, on a compiler supporting signed __int128. Input from
// check.py.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <iostream>
#include <map>
#include <vector>
using namespace std;
using I = int64_t;
using Wide = __int128;
using P = array<I, 3>;
using D = array<double, 3>;
using F = array<int, 3>;
constexpr I scale = 10000000000000000LL;
constexpr I pad = 2;
struct Box {
  P lo, hi;
};
void require(bool b) {
  if (!b) {
    cerr << "Invalid input or bound\n";
    exit(1);
  }
}
D delta(P a, P b) {
  return {double(a[0] - b[0]), double(a[1] - b[1]), double(a[2] - b[2])};
}
D cross(const D &a, const D &b) {
  return {a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2],
          a[0] * b[1] - a[1] * b[0]};
}
Wide dot(P a, P b) {
  return Wide(a[0]) * b[0] + Wide(a[1]) * b[1] + Wide(a[2]) * b[2];
}
I clearance = scale;
bool separate(const P *a, int m, const P *b, int n) {
  auto test = [&](const D &axis) {
    double norm = max({fabs(axis[0]), fabs(axis[1]), fabs(axis[2])});
    if (!(norm > 0))
      return false;
    P u;
    I sum = 0;
    for (int k = 0; k < 3; k++) {
      double x = axis[k] / norm * scale;
      if (!(abs(x) <= 2 * scale))
        return false;
      u[k] = llround(x);
      sum += abs(u[k]);
    }
    if (!sum)
      return false;
    Wide aa = dot(a[0], u), ab = aa, ba = dot(b[0], u), bb = ba;
    for (int i = 1; i < m; i++) {
      Wide d = dot(a[i], u);
      aa = min(aa, d);
      ab = max(ab, d);
    }
    for (int i = 1; i < n; i++) {
      Wide d = dot(b[i], u);
      ba = min(ba, d);
      bb = max(bb, d);
    }
    Wide margin = max(ba - ab, aa - bb) - Wide(2 * pad) * sum;
    if (margin <= 0)
      return false;
    if (margin < Wide(clearance) * sum)
      clearance = I(margin / sum);
    return true;
  };
  D u[3], v[3];
  int l = m == 3 ? 3 : m - 1, r = n == 3 ? 3 : n - 1;
  for (int i = 0; i < l; i++)
    u[i] = delta(a[i], a[(i + 1) % m]);
  for (int i = 0; i < r; i++)
    v[i] = delta(b[i], b[(i + 1) % n]);
  if (m == 3 && test(cross(u[0], u[1])))
    return true;
  if (n == 3 && test(cross(v[0], v[1])))
    return true;
  for (int i = 0; i < l; i++)
    for (int j = 0; j < r; j++)
      if (test(cross(u[i], v[j])))
        return true;
  for (int i = 0; i < m; i++)
    for (int j = 0; j < n; j++) {
      auto d = delta(a[i], b[j]);
      if (test(d))
        return true;
      for (int k = 0; k < l; k++)
        if (test(cross(u[k], cross(d, u[k]))))
          return true;
      for (int k = 0; k < r; k++)
        if (test(cross(v[k], cross(d, v[k]))))
          return true;
    }
  return false;
}
I cell(I x) { return x / scale - (x % scale < 0); }
int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, t;
  require(bool(cin >> n >> t) && n > 0 && t > 0 && t < 10000000 && n <= 3 * t);
  vector<P> x(n);
  for (P &p : x)
    for (I &c : p)
      require(bool(cin >> c) && c >= -100 * scale && c <= 100 * scale);
  vector<F> faces(t);
  vector<Box> boxes(t);
  map<P, vector<int>> cells;
  vector<int> stamp(t, -1);
  I checked[3] = {};
  for (int i = 0; i < t; i++) {
    F &a = faces[i];
    for (int &k : a)
      require(bool(cin >> k) && k >= 0 && k < n);
    Box &A = boxes[i];
    for (int k = 0; k < 3; k++) {
      A.lo[k] = min({x[a[0]][k], x[a[1]][k], x[a[2]][k]}) - pad;
      A.hi[k] = max({x[a[0]][k], x[a[1]][k], x[a[2]][k]}) + pad;
    }
    for (I p = cell(A.lo[0]); p <= cell(A.hi[0]); p++)
      for (I q = cell(A.lo[1]); q <= cell(A.hi[1]); q++)
        for (I r = cell(A.lo[2]); r <= cell(A.hi[2]); r++) {
          auto &list = cells[{p, q, r}];
          for (int j : list) {
            if (stamp[j] == i)
              continue;
            stamp[j] = i;
            Box &B = boxes[j];
            bool skip = false;
            for (int k = 0; k < 3; k++)
              if (A.lo[k] > B.hi[k] || B.lo[k] > A.hi[k])
                skip = true;
            if (skip)
              continue;
            F b = faces[j];
            int common = 0;
            for (int l = 0; l < 3; l++)
              for (int h = 0; h < 3; h++)
                if (a[l] == b[h])
                  common++;
            require(common <= 2);
            checked[common]++;
            for (int s = 0; s < (1 << common); s++) {
              P y[3], z[3];
              int ny = 0, nz = 0, bit = 1;
              for (int k : a) {
                if (find(b.begin(), b.end(), k) == b.end())
                  y[ny++] = x[k];
                else {
                  if (s & bit)
                    y[ny++] = x[k];
                  else
                    z[nz++] = x[k];
                  bit *= 2;
                }
              }
              for (int k : b)
                if (find(a.begin(), a.end(), k) == a.end())
                  z[nz++] = x[k];
              if (!separate(y, ny, z, nz)) {
                cerr << "unseparated " << i << " vs " << j << " assignment "
                     << s << "\n";
                return 2;
              }
            }
          }
          list.push_back(i);
        }
  }
  // Nonoverlapping padded integer boxes already have a one-grid-unit gap.
  cout << "Overlapping boxes " << checked[0] << " " << checked[1] << " "
       << checked[2] << "\n";
  cout << "PASS " << I(t) * (t - 1) / 2
       << " pairs. Smallest certified projection within overlapping boxes "
       << clearance << " grid units.\n";
}
