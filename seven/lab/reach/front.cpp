// Numerical proposal generator for advance.py. Every accepted mesh still
// needs a separate certificate from check.py. The triangle tests here
// are only filters, especially for nearly coplanar faces.
#include <algorithm>
#include <array>
#include <cmath>
#include <random>
#include <vector>
using namespace std;
struct V {
  double x, y, z;
  V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
  V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
  V operator*(double b) const { return {x * b, y * b, z * b}; }
  double dot(V b) const { return x * b.x + y * b.y + z * b.z; }
  double sq() const { return dot(*this); }
  V cross(V b) const {
    return {y * b.z - z * b.y, z * b.x - x * b.z, x * b.y - y * b.x};
  }
  V unit() const { return *this * (1 / sqrt(sq())); }
};
using T = array<int, 3>;
struct Tri {
  T t;
  V a, b, c, n, lo, hi;
  Tri(T f, const V *x) : t(f) {
    a = x[f[0]];
    b = x[f[1]];
    c = x[f[2]];
    n = (b - a).cross(c - a);
    lo = {min({a.x, b.x, c.x}), min({a.y, b.y, c.y}), min({a.z, b.z, c.z})};
    hi = {max({a.x, b.x, c.x}), max({a.y, b.y, c.y}), max({a.z, b.z, c.z})};
  }
  bool has(int v) const { return t[0] == v || t[1] == v || t[2] == v; }
  bool hit(V p, V q) const {
    double u = (p - a).dot(n), v = (q - a).dot(n);
    if (u * v > 1e-20)
      return false;
    if (abs(u - v) < 1e-14)
      return false;
    auto h = p + (q - p) * (u / (u - v));
    return (b - a).cross(h - a).dot(n) > -1e-11 &&
           (c - b).cross(h - b).dot(n) > -1e-11 &&
           (a - c).cross(h - c).dot(n) > -1e-11;
  }
  bool cuts(const Tri &s) const {
    bool i = has(s.t[0]), j = has(s.t[1]), k = has(s.t[2]);
    return (!i && !j && hit(s.a, s.b)) || (!j && !k && hit(s.b, s.c)) ||
           (!i && !k && hit(s.c, s.a));
  }
  bool collides(const Tri &s) const {
    if (lo.x > s.hi.x || hi.x < s.lo.x || lo.y > s.hi.y || hi.y < s.lo.y ||
        lo.z > s.hi.z || hi.z < s.lo.z)
      return false;
    if (abs(n.dot(s.n)) > sqrt(n.sq() * s.n.sq()) - 1e-12 &&
        abs((s.a - a).dot(n)) < 1e-9)
      return true;
    return cuts(s) || s.cuts(*this);
  }
  bool blocked(const vector<Tri> &ts) const {
    for (auto &tr : ts)
      if (collides(tr))
        return true;
    return false;
  }
};
// Try an entire seven-face star before committing any of its new vertices.
// l,v,r follow the old ring. a,b are the apices shared with adjacent jobs.
struct Job {
  int v, l, r, a, b, p, q, result;
};
static_assert(sizeof(Job) == 32 && sizeof(T) == 12 && sizeof(V) == 24);
#include <map>
using Key = array<int, 3>;
constexpr double pi = 3.141592653589793;
Key box(V x) { return {(int)floor(x.x), (int)floor(x.y), (int)floor(x.z)}; }
struct Hinge {
  V u, m, n;
  Hinge(V y) {
    u = y.unit();
    V axis = abs(u.z) < .8 ? V{0, 0, 1} : V{0, 1, 0};
    m = u.cross(axis).unit() * sqrt(.75);
    n = u.cross(m);
  }
  V at(double t) const { return u * .5 + m * cos(t) + n * sin(t); }
};
extern "C" void layer(V *x, T *faces, int count, Job *job, int jobs, int seed,
                      int angles, int attempts, int turns) {
  mt19937 g(seed);
  auto rand01 = [&]() { return generate_canonical<double, 32>(g); };
  map<Key, vector<T>> cells;
  auto center = [&](T f) { return (x[f[0]] + x[f[1]] + x[f[2]]) * (1. / 3); };
  auto put = [&](T f) { cells[box(center(f))].push_back(f); };
  for (int i = 0; i < count; i++)
    put(faces[i]);
  for (int idx = 0; idx < jobs; idx++) {
    Job &j = job[idx];
    auto [v, l, r, a, b, p, q, res] = j;
    V o = x[v];
    vector<Tri> near;
    Key base = box(o);
    for (int i = -2; i <= 2; i++)
      for (int k = -2; k <= 2; k++)
        for (int h = -2; h <= 2; h++) {
          auto it = cells.find({base[0] + i, base[1] + k, base[2] + h});
          if (it != cells.end())
            for (T f : it->second)
              if ((center(f) - o).sq() < 2.51)
                near.emplace_back(f, x);
        }
    bool fa = isnan(x[a].x), fb = isnan(x[b].x);
    T ta{l, a, v}, tb{v, b, r};
    auto choices = [&](int y, int z, T t, bool free) {
      vector<V> out;
      if (!free)
        out.push_back(x[z]);
      else {
        Hinge arc(x[y] - o);
        double phase = rand01() * 2 * pi;
        for (int k = 0; k < angles; k++) {
          x[z] = o + arc.at(phase + k * 2 * pi / angles);
          if (!Tri(t, x).blocked(near))
            out.push_back(x[z]);
        }
        x[z].x = NAN;
      }
      return out;
    };
    auto A = choices(l, a, ta, fa), B = choices(r, b, tb, fb);
    if (A.empty() || B.empty()) {
      j.result = -1;
      continue;
    }
    bool ok = false;
    j.result = -2;
    for (int k = 0; k < (fa || fb ? attempts : 1) && !ok; k++) {
      x[a] = A[g() % A.size()];
      x[b] = B[g() % B.size()];
      Tri first(ta, x), last(tb, x);
      if (first.collides(last))
        continue;
      auto bad = [&](const Tri &t) {
        return t.collides(first) || t.collides(last) || t.blocked(near);
      };
      V L = (x[a] - o).unit(), R = (x[b] - o).unit();
      Hinge arc(L);
      double start = rand01() * 2 * pi;
      for (int k2 = 0; k2 < (p == q ? 1 : turns) && !ok; k2++) {
        V P = p == q ? L : arc.at(start + 2.399963229728653 * k2);
        double h = P.dot(R);
        if (h <= -.4999999 || h >= .9999999)
          continue;
        j.result = -3;
        if (p != q) {
          x[p] = o + P;
          if (bad(Tri({v, a, p}, x)))
            continue;
        }
        V m = (P + R) * (.5 / (1 + h)),
          u = P.cross(R).unit() * sqrt(1 - m.sq());
        if (g() & 1)
          u = u * (-1);
        for (double s : {1., -1.}) {
          x[q] = o + m + u * s;
          Tri end({v, q, b}, x), begin({v, a, p}, x);
          if (bad(end) || begin.collides(end))
            continue;
          if (p == q ? bad(begin) : bad(Tri({v, p, q}, x)))
            continue;
          if (fa)
            put(ta);
          if (fb)
            put(tb);
          put({v, a, p});
          if (p != q)
            put({v, p, q});
          put({v, q, b});
          j.result = 1;
          ok = true;
          break;
        }
      }
    }
    if (!ok) {
      if (fa)
        x[a].x = NAN;
      if (fb)
        x[b].x = NAN;
    }
  }
}
