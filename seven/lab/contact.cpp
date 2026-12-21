// Numerical search only. search8.py supplies the mesh and growth schedule.
// Cache nearby vertex-face and edge-edge pairs in bounding-box trees.
// The gap in the log is capped at the contact target. Always check the
// final mesh independently with patch_exact.py.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <ctime>
#include <deque>
#include <fstream>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>
using namespace std;
struct V {
  double x, y, z;
  double &operator[](int i) { return i == 0 ? x : i == 1 ? y : z; }
  V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
  V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
  V operator*(double b) const { return {x * b, y * b, z * b}; }
  double dot(V b) const { return x * b.x + y * b.y + z * b.z; }
  double sq() const { return dot(*this); }
};
using X = vector<V>;
double dot(const X &a, const X &b) {
  double s = 0;
  for (int i = 0; i < a.size(); i++)
    s += a[i].dot(b[i]);
  return s;
}
void axpy(X &a, double t, const X &b) {
  for (int i = 0; i < a.size(); i++)
    a[i] = a[i] + b[i] * t;
}
double maxnorm(const X &a) {
  double m = 0;
  for (auto v : a)
    m = max(m, v.sq());
  return sqrt(m);
}
struct E {
  int a, b;
};
struct T {
  int a, b, c;
};
struct Pair {
  int a, b, c, d;
  bool ee;
};
vector<T> tris;
vector<E> edges;
struct Box {
  V l, r;
  void add(V p) {
    for (int i = 0; i < 3; i++)
      l[i] = min(l[i], p[i]), r[i] = max(r[i], p[i]);
  }
  bool near(Box b, double d) const {
    return !(l.x > b.r.x + d || r.x + d < b.l.x || l.y > b.r.y + d ||
             r.y + d < b.l.y || l.z > b.r.z + d || r.z + d < b.l.z);
  }
};
struct Tree {
  struct Node {
    Box box;
    int end;
    int item;
  };
  vector<Node> a;
  vector<Box> bb;
  vector<int> ix;
  int build(int i, int j) {
    int id = a.size();
    a.emplace_back();
    Box b = bb[ix[i]];
    for (int k = i + 1; k < j; k++) {
      b.add(bb[ix[k]].l);
      b.add(bb[ix[k]].r);
    }
    if (j - i > 1) {
      V r = b.r - b.l;
      int m = (i + j) / 2;
      int c = r.x > r.y ? 0 : 1;
      if (r.z > r[c])
        c = 2;
      nth_element(ix.begin() + i, ix.begin() + m, ix.begin() + j,
                  [&](int u, int v) {
                    return bb[u].l[c] + bb[u].r[c] < bb[v].l[c] + bb[v].r[c];
                  });
      build(i, m);
      build(m, j);
    }
    a[id] = {b, int(a.size()), j == i + 1 ? ix[i] : -1};
    return id;
  }
  void init() {
    ix.resize(bb.size());
    iota(ix.begin(), ix.end(), 0);
    a.reserve(2 * bb.size());
    build(0, ix.size());
  }
  template <class F> void query(Box b, double d, F f) {
    int i = 0;
    while (i < a.size()) {
      Node &n = a[i];
      if (!b.near(n.box, d))
        i = n.end;
      else {
        if (n.item >= 0)
          f(n.item);
        i++;
      }
    }
  }
};
double sat(double v) { return min(1., max(0., v)); }
struct Result {
  double a, b, c, d;
  V p;
};
// Signed barycentric weights and closest-point difference.
inline Result evaluate(const X &x, Pair k) {
  V a = x[k.a], b = x[k.b], c = x[k.c], d = x[k.d];
  if (k.ee) {
    V u = b - a, v = d - c, w = a - c;
    double A = u.sq(), B = u.dot(v), C = v.sq(), D = u.dot(w), F = v.dot(w),
           den = A * C - B * B;
    double s = den > 1e-15 * A * C ? sat((B * F - C * D) / den) : 0;
    double t = (B * s + F) / C;
    if (t < 0)
      t = 0, s = sat(-D / A);
    else if (t > 1)
      t = 1, s = sat((B - D) / A);
    return {1 - s, s, t - 1, -t, w + u * s - v * t};
  }
  V u = c - b, v = d - b, w = a - b;
  double A = u.sq(), B = u.dot(v), C = v.sq(), D = u.dot(w), F = v.dot(w);
  if (D <= 0 && F <= 0)
    return {1, -1, 0, 0, w};
  double h = D - A, j = F - B;
  if (h >= 0 && j <= h)
    return {1, 0, -1, 0, a - c};
  double r = D * j - h * F;
  if (r <= 0 && D >= 0 && h <= 0) {
    double s = D / A;
    return {1, s - 1, -s, 0, w - u * s};
  }
  double l = D - B, m = F - C;
  if (m >= 0 && l <= m)
    return {1, 0, 0, -1, a - d};
  double q = l * F - D * m;
  if (q <= 0 && F >= 0 && m <= 0) {
    double t = F / C;
    return {1, t - 1, 0, -t, w - v * t};
  }
  double z = h * m - l * j;
  if (z <= 0 && j >= h && l >= m) {
    double t = (j - h) / (j - h + l - m);
    return {1, 0, t - 1, -t, a - c - (d - c) * t};
  }
  double s = q / (q + r + z), t = r / (q + r + z);
  return {1, s + t - 1, -s, -t, w - u * s - v * t};
}
vector<Pair> ps;
X base;
int builds = 0;
void refresh(const X &x, double reach) {
  base = x;
  builds++;
  ps.clear();
  Tree e, t;
  for (auto [a, b] : edges) {
    Box box{x[a], x[a]};
    box.add(x[b]);
    e.bb.push_back(box);
  }
  for (auto [a, b, c] : tris) {
    Box box{x[a], x[a]};
    box.add(x[b]);
    box.add(x[c]);
    t.bb.push_back(box);
  }
  e.init();
  t.init();
  auto consider = [&](Pair p) {
    if (evaluate(x, p).p.sq() < reach * reach)
      ps.push_back(p);
  };
  for (int i = 0; i < x.size(); i++)
    t.query({x[i], x[i]}, reach, [&](int j) {
      auto [a, b, c] = tris[j];
      if (i != a && i != b && i != c)
        consider({i, a, b, c, false});
    });
  for (int i = 0; i < edges.size(); i++)
    e.query(e.bb[i], reach, [&](int j) {
      if (j <= i)
        return;
      auto [a, b] = edges[i];
      auto [c, d] = edges[j];
      if (a != c && a != d && b != c && b != d)
        consider({a, b, c, d, true});
    });
}
vector<double> L0;
// These pairs are not edges. A two-step link can only close if its
// endpoints are at distance <= sqrt(3). Penalize longer chords.
vector<E> chords;
double chord_limit;
double gap, err, weight = 1, goal, dist0, skin = .08;
// Squared spring residuals plus weight * (goal-d)^2 * goal/d
// below the target. Skin is extra reach for the cached pair list.
double energy(const X &x, double tau, X &g) {
  fill(g.begin(), g.end(), V{});
  double val = 0;
  err = 0;
  gap = goal;
  dist0 = 0;
  for (int i = 0; i < x.size(); i++)
    dist0 = max(dist0, (x[i] - base[i]).sq());
  dist0 = sqrt(dist0);
  for (int i = 0; i < edges.size(); i++) {
    auto [a, b] = edges[i];
    V u = x[a] - x[b];
    double l = sqrt(u.sq()), f = l - (1 - tau) * L0[i] - tau;
    val += f * f;
    err = max(err, abs(f));
    V t = u * (f / l);
    g[a] = g[a] + t;
    g[b] = g[b] - t;
  }
  for (auto [a, b] : chords) {
    V u = x[a] - x[b];
    double l = sqrt(u.sq()), f = l - chord_limit;
    if (f <= 0)
      continue;
    val += f * f;
    V t = u * (f / l);
    g[a] = g[a] + t;
    g[b] = g[b] - t;
  }
  for (auto p : ps) {
    auto r = evaluate(x, p);
    double s = r.p.sq();
    if (s >= goal * goal)
      continue;
    double d = sqrt(s);
    gap = min(gap, d);
    double f = d - goal;
    double ratio = goal / d;
    val += weight * f * f * ratio;
    V t = r.p * (weight * f * ratio * (1 - .5 * f / d) / d);
    g[p.a] = g[p.a] + t * r.a;
    g[p.b] = g[p.b] + t * r.b;
    g[p.c] = g[p.c] + t * r.c;
    g[p.d] = g[p.d] + t * r.d;
  }
  return val * .5;
}
// Limit motion along current separating axes. This only guards
// the numerical iteration. Parallel features can be ill-conditioned.
double safe(const X &x, const X &v, double step) {
  double reach = 2 * step * maxnorm(v);
  for (auto p : ps) {
    auto r = evaluate(x, p);
    double d = r.p.sq();
    if (d > reach * reach)
      continue;
    double a = v[p.a].dot(r.p), b = v[p.b].dot(r.p), c = v[p.c].dot(r.p),
           h = v[p.d].dot(r.p);
    double delta = p.ee ? max(c, h) - min(a, b) : max(b, max(c, h)) - a;
    if (step * delta > .85 * d)
      step = .85 * d / delta;
  }
  return step;
}
struct Hist {
  X s, y;
  double rho, alpha;
};
int main(int argc, char **argv) {
  if (argc != 2)
    return 2;
  static_assert(sizeof(V) == 3 * sizeof(double));
  int n, m, k;
  if (!(cin >> n >> m >> k) || min({n, m, k}) <= 0)
    return 2;
  X x(n), g(n), v(n), y(n), h(n);
  for (auto &u : x)
    cin >> u.x >> u.y >> u.z;
  tris.resize(m);
  edges.resize(k);
  L0.resize(k);
  for (auto &[a, b, c] : tris)
    cin >> a >> b >> c;
  for (int i = 0; i < k; i++) {
    auto &[a, b] = edges[i];
    cin >> a >> b >> L0[i];
  }
  int count;
  if (!(cin >> count >> chord_limit) || count < 0)
    return 2;
  chords.resize(count);
  for (auto &[a, b] : chords) {
    if (!(cin >> a >> b) || min(a, b) < 0 || max(a, b) >= n)
      return 2;
  }
  deque<Hist> hist;
  double tau, stop, inc, floor;
  int its;
  string file = argv[1];
  int moves = 0;
  while (cin >> tau >> stop >> inc >> floor >> weight >> its >> skin) {
    if (inc <= 0 || stop > 1 || floor <= 0 || skin <= 0)
      return 2;
    refresh(x, floor + skin);
    for (; tau <= stop + 1e-10; tau += inc) {
      tau = min(tau, 1.);
      goal = floor;
      double val = energy(x, tau, g);
      int iter = 0;
      for (; iter < its && val > 1e-20; iter++, moves++) {
        if (dist0 > .35 * skin) {
          refresh(x, goal + skin);
          dist0 = 0;
        }
        // L-BFGS two-loop recursion.
        v = g;
        for (auto it = hist.rbegin(); it != hist.rend(); ++it) {
          it->alpha = it->rho * dot(it->s, v);
          axpy(v, -it->alpha, it->y);
        }
        double coef =
            hist.empty()
                ? .15
                : 1 / (hist.back().rho * dot(hist.back().y, hist.back().y));
        for (auto &u : v)
          u = u * coef;
        for (auto &it : hist)
          axpy(v, it.alpha - it.rho * dot(it.y, v), it.s);
        for (auto &u : v)
          u = u * (-1);
        double step = min(1., (.49 * skin - dist0) / maxnorm(v)),
               slope = dot(g, v);
        if (step * 2 * maxnorm(v) >= gap)
          step = safe(x, v, step);
        double nv;
        while (true) {
          y = x;
          axpy(y, step, v);
          nv = energy(y, tau, h);
          if (nv <= val + 1e-4 * step * slope)
            break;
          step *= .5;
          if (step < 1.e-15)
            break;
        }
        if (step < 1.e-15) {
          hist.clear();
          break;
        }
        val = nv;
        x.swap(y);
        g.swap(h);
        for (int i = 0; i < n; i++)
          h[i] = g[i] - h[i], y[i] = x[i] - y[i];
        double sy = dot(y, h);
        if (sy > 1e-23) {
          if (hist.size() >= 12)
            hist.pop_front();
          hist.push_back({y, h, 1 / sy, 0});
        }
        if ((iter + 1) % 500 == 0)
          cerr << "it " << iter + 1 << " val " << val << " gap " << gap
               << " err " << err << " time " << clock() * 1. / CLOCKS_PER_SEC
               << endl;
      }
      cerr << tau << " val " << val << " err " << err << " gap " << gap
           << " pairs " << ps.size() << " iter " << iter << " moves " << moves
           << " builds " << builds << " time " << clock() * 1. / CLOCKS_PER_SEC
           << endl;
      ofstream out(file + ".temp", ios::binary);
      out.write((char *)x.data(), 24 * n);
      out.close();
      if (!out || rename((file + ".temp").c_str(), file.c_str()))
        return 3;
      if (tau >= 1)
        break;
    }
  }
}
