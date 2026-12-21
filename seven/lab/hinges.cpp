// Numerical proposal generator for hinges.py. Every accepted mesh still
// needs a separate certificate from patch_exact.py. The triangle tests here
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
struct Fan {
  int v, a, b, p, q, ia, ib, freea, freeb, ok;
};
// Rotate on the circle of unit apices above an old unit edge.
V turn(V ax, V y, double angle) {
  return ax * .5 + (y - ax * .5) * cos(angle) + ax.cross(y) * sin(angle);
}
static_assert(sizeof(int) == 4 && sizeof(V) == 24 && sizeof(T) == 12 &&
              sizeof(Fan) == 40);
// Faces ia, ib contain apices a, b. Insert the link a,p[,q],b at v.
// A neighboring job can freeze either apex by using it first.
extern "C" int spin(V *x, T *faces, int n, Fan *jobs, int count, int angles,
                    int samples, int maxpairs, int seed, double tolerance) {
  mt19937 rng(seed);
  int total = 0;
  vector<T> all(faces, faces + n);
  for (int ii = 0; ii < count; ii++) {
    auto &job = jobs[ii];
    auto [v, a, b, p, q, ia, ib, fa, fb, _] = job;
    V o = x[v], origA = x[a], origB = x[b];
    vector<Tri> around;
    for (int i = 0; i < int(all.size()); i++) {
      if (i == ia || i == ib)
        continue;
      auto t = all[i];
      if (((x[t[0]] + x[t[1]] + x[t[2]]) * (1. / 3) - o).sq() < 2.51)
        around.emplace_back(t, x);
    }
    // Test each apex separately before sampling angle pairs.
    auto choices = [&](int z, int ind, int free) {
      vector<V> out{x[z]};
      if (!free)
        return out;
      auto f = all[ind];
      int w = f[0] == v ? f[2] : f[0];
      V ax = x[w] - o, m = x[z];
      for (int j = 1; j < angles; j++) {
        x[z] = o + turn(ax, m - o,
                        (j + generate_canonical<double, 32>(rng) - .5) *
                            6.283185307179586 / angles);
        if (!Tri(f, x).blocked(around))
          out.push_back(x[z]);
      }
      x[z] = m;
      return out;
    };
    auto A = choices(a, ia, fa), B = choices(b, ib, fb);
    vector<pair<int, int>> pairs;
    for (int i = 0; i < int(A.size()); i++)
      for (int j = 0; j < int(B.size()); j++)
        pairs.emplace_back(i, j);
    shuffle(pairs.begin() + 1, pairs.end(), rng);
    V bestA{}, bestB{}, bestP{}, bestQ{};
    double best = tolerance == 0 ? 1e-15 : tolerance * tolerance;
    bool found = false;
    auto rnd = [&]() { return generate_canonical<double, 32>(rng); };
    auto jiggle = [&](V d) {
      double t = rnd() * .80;
      return (d + V{rnd() - .5, rnd() - .5, rnd() - .5} * t).unit();
    };
    auto err = [](double l) {
      double d = sqrt(l) - 1;
      return d * d;
    };
    for (int id = 0;
         id < min((int)pairs.size(), maxpairs) && (tolerance > 0 || !found);
         id++) {
      auto [i, j] = pairs[id];
      x[a] = A[i];
      x[b] = B[j];
      Tri l(all[ia], x), r(all[ib], x);
      if (l.collides(r))
        continue;
      auto check = [&](const Tri &t) {
        return t.collides(l) || t.collides(r) || t.blocked(around);
      };
      V L = x[a] - o, R = x[b] - o;
      double phase = generate_canonical<double, 32>(rng) * 6.283185307179586;

      int trials = (p == q ? max(6, samples / 4) : samples);
      if (pairs.size() < 10)
        trials *= 8;
      if (tolerance == 0)
        trials = p == q ? 1 : samples;
      for (int k = 0; k < trials && (tolerance > 0 || !found); k++) {
        V P = L;
        if (p != q) {
          P = turn(L, L * .5 + L.cross(R).unit() * sqrt(.75),
                   phase + 2.399963229728653 * k);
          if (tolerance > 0 && k % 4 == 1)
            P = jiggle(P);
        }
        double h = P.dot(R);
        if (h < -.999999 || h > .99999999)
          continue;
        if (tolerance == 0 && h < -.5)
          continue;
        // For unit directions P and R, the two closing directions are
        // m +/- u. Allow inexact proposals when a batch will be relaxed.
        V m = h < -.5 ? (P + R).unit() : (P + R) * (.5 / (1 + h)),
          u = P.cross(R).unit() * sqrt(max(0., 1 - m.sq()));
        for (double sign : {1., -1.}) {
          V Q = m + u * sign;
          if (tolerance > 0 && (k % 3 != 0 || h < -.5))
            Q = jiggle(Q);
          double radius = tolerance == 0 || k % 4 == 0
                              ? 1.
                              : 1. - min(.74, sqrt(best)) * rnd();
          V U = p == q ? L : P * radius, W = Q * radius;
          double loss = err((W - U).sq()) + err((W - R).sq()) + err(W.sq());
          if (p != q)
            loss += err(U.sq()) + err((U - L).sq());
          if (!(loss < best))
            continue;
          x[p] = o + U;
          x[q] = o + W;
          Tri one({v, a, p}, x), last({v, q, b}, x);
          if (check(last) || check(one) || one.collides(last))
            continue;
          if (p != q && check(Tri({v, p, q}, x)))
            continue;
          found = true;
          best = loss;
          bestA = x[a];
          bestB = x[b];
          bestP = x[p];
          bestQ = x[q];
          if (tolerance == 0)
            break;
        }
      }
    }
    if (found) {
      x[a] = bestA;
      x[b] = bestB;
      x[p] = bestP;
      x[q] = bestQ;
      all.push_back({v, a, p});
      if (p != q)
        all.push_back({v, p, q});
      all.push_back({v, q, b});
      job.ok = 1;
      total++;
      for (int z = ii + 1; z < count; z++) {
        if (jobs[z].a == b)
          jobs[z].freea = 0;
        if (jobs[z].b == a)
          jobs[z].freeb = 0;
      }
    }
    if (!job.ok) {
      x[a] = origA;
      x[b] = origB;
    }
  }
  return total;
}
