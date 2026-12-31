// Floating-point proposal generator for long_straight_cover_search.py. No proof
// decisions here. Only the exact reconstruction from the saved guide integers
// is authoritative.
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <iostream>
#include <random>
#include <vector>
using namespace std;

struct V {
  double x, y, z;
  V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
  V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
  V operator*(double a) const { return {a * x, a * y, a * z}; }
  double dot(V b) const { return x * b.x + y * b.y + z * b.z; }
  double sq() const { return dot(*this); }
  V cross(V b) const {
    return {y * b.z - z * b.y, z * b.x - x * b.z, x * b.y - y * b.x};
  }
};
struct Id {
  int type, index;
};
struct Face {
  array<Id, 3> id;
  array<V, 3> p;
  V center;
};
using Tri = array<V, 3>;
bool gap(const Tri &a, const Tri &b, V n) {
  auto span = [&](const Tri &f) {
    return minmax({f[0].dot(n), f[1].dot(n), f[2].dot(n)});
  };
  auto x = span(a), y = span(b);
  return max(x.first - y.second, y.first - x.second) > 1e-8;
}
bool clearPair(const Face &A, const Face &B) {
  if ((A.center - B.center).sq() > 1.334)
    return true;
  int i0 = -1, j0 = -1;
  for (int i = 0; i < 3; i++)
    for (int j = 0; j < 3; j++) {
      if (A.id[i].type != B.id[j].type || A.id[i].index != B.id[j].index)
        continue;
      if (i0 >= 0)
        return true; // Coplanarity and every shared-edge case checked in
                     // Python.
      i0 = i;
      j0 = j;
    }
  Tri b;
  const Tri &a = A.p;
  for (int j = 0; j < 3; j++)
    b[j] = B.p[j];
  if (i0 >= 0) {
    // A nonnegative dependence of u,v,-d,-e would be a common ray.
    V u = a[(i0 + 1) % 3] - a[i0], v = a[(i0 + 2) % 3] - a[i0];
    V d = b[(j0 + 1) % 3] - a[i0], e = b[(j0 + 2) % 3] - a[i0];
    V n = d.cross(e), m = u.cross(v);
    auto r = minmax({v.dot(n), -u.dot(n), -e.dot(m), d.dot(m)});
    return r.second > 1e-8 && r.first < -1e-8;
  }
  Tri u{a[1] - a[0], a[2] - a[1], a[0] - a[2]},
      v{b[1] - b[0], b[2] - b[1], b[0] - b[2]};
  if (gap(a, b, u[0].cross(u[1])) || gap(a, b, v[0].cross(v[1])))
    return true;
  for (V x : u)
    for (V y : v)
      if (gap(a, b, x.cross(y)))
        return true;
  return false;
}

struct Iso {
  V a, b, c, o;
  V operator()(V p) { return o + a * p.x + b * p.y + c * p.z; }
};
V unit(V a) { return a * (1 / sqrt(a.sq())); }
using Group = vector<Face>;
struct Step {
  vector<Id> v;
};
struct Gen {
  int locked, n, span, steps, bud, seed, off;
  vector<Step> rows;
  vector<V> p;
  vector<int> sign, used, order;
  vector<Iso> S;
  Group placed;
  mt19937 rng;
  double rand() { return generate_canonical<double, 32>(rng); }
  int mult(int a, int b) { return a + ((a % 2) ? -b : b); }
  V pos(Id a) {
    assert(abs(a.index) <= off && a.type >= 0 && a.type < n);
    return S[off + a.index](p[a.type]);
  }
  Face apply(const Face &f, int w) {
    Face t = f;
    for (int j = 0; j < 3; j++) {
      t.id[j].index = mult(w, f.id[j].index);
      t.p[j] = S[off + w](f.p[j]);
    }
    t.center = S[off + w](f.center);
    return t;
  }
  Face face(Id a, Id b, Id c) {
    Face f;
    f.id = {a, b, c};
    f.p = {pos(a), pos(b), pos(c)};
    f.center = (f.p[0] + f.p[1] + f.p[2]) * (1. / 3);
    return f;
  }
  void add(const Face &f) {
    for (int w = -span; w <= span; w++)
      placed.push_back(apply(f, w));
  }
  bool test(Face f) {
    for (int i = placed.size(); i-- > 0;) {
      const auto &q = placed[i];
      if ((f.center - q.center).sq() > 1.3341)
        continue;
      if (!clearPair(f, q))
        return false;
    }
    for (int w = -span; w <= span; w++) {
      if (w && !clearPair(f, apply(f, w)))
        return false;
    }
    add(f);
    return true;
  }
  void read() {
    int nf;
    cin >> locked >> n >> nf >> span >> off >> seed >> steps >> bud;
    rng.seed(seed);
    S.resize(2 * off + 1);
    for (auto &f : S)
      for (auto v : {&f.a, &f.b, &f.c, &f.o})
        cin >> v->x >> v->y >> v->z;
    p.resize(n);
    sign.resize(n);
    rows.resize(n);
    used.resize(n);
    for (int i = 0; i < locked; i++)
      cin >> p[i].x >> p[i].y >> p[i].z;
    for (int i = 0; i < nf; i++) {
      Id a, b, c;
      cin >> a.type >> a.index >> b.type >> b.index >> c.type >> c.index;
      add(face(a, b, c));
    }
    for (int i = locked; i < n; i++) {
      int k;
      cin >> k;
      rows[i].v.resize(k);
      for (auto &h : rows[i].v)
        cin >> h.type >> h.index;
    }
    assert(cin);
  }
  void dump(int k) {
    vector<bool> active(n);
    for (int u = 0; u < k; u++)
      active[order[u]] = true;
    cout << k << " [";
    for (int i = locked; i < n; i++) {
      if (i > locked)
        cout << ",";
      if (!active[i])
        cout << "null";
      else if (rows[i].v.size() == 3)
        cout << sign[i];
      else
        cout << "[" << llround(p[i].x * 1e9) << "," << llround(p[i].y * 1e9)
             << "," << llround(p[i].z * 1e9) << "]";
    }
    cout << "]" << endl;
  }
  int attempts = 0;
  void want(int t) {
    if (t < locked || used[t])
      return;
    used[t] = true;
    for (auto p : rows[t].v)
      want(p.type);
    order.push_back(t);
  }
  struct State {
    vector<V> x;
    vector<int> sg;
    vector<char> ok;
    int ready;
    double score;
  };
  vector<vector<int>> near;
  int mid, high, take;
  State best, cur;
  bool tryone(int j, bool trial) {
    auto &h = rows[j].v;
    if (trial && !test(face(h[0], h[1], {j, 0})))
      return false;
    if (!trial)
      add(face(h[0], h[1], {j, 0}));
    if (h.size() == 2)
      return true;
    if (trial)
      return test(face(h[0], {j, 0}, h[2]));
    add(face(h[0], {j, 0}, h[2]));
    return true;
  }
  // Rebuild deleted vertices in dependency order, stopping at a local trial
  // budget.
  bool fillat(int k, int stop) {
    if (k > take) {
      best = {p, sign, cur.ok, n - int(order.size()) + k, 0};
      take = k;
    }
    if (k == int(order.size()))
      return true;
    if (attempts >= stop)
      return false;
    int v = order[k];
    auto &h = rows[v].v;
    auto a = pos(h[0]), b = pos(h[1]), u = b - a;
    V center, w, z;
    double phi = rand() * 6.283185307;
    int loop = 2;
    if (h.size() == 3) {
      auto d = pos(h[2]) - a, norm = u.cross(d);
      double q = 1 + u.dot(d);
      if (q < .500000001 || norm.sq() < 1e-12)
        return false;
      center = a + (u + d) * (.5 / q);
      z = unit(norm) * sqrt(1 - .5 / q);
      sign[v] = cur.ok[v] ? cur.sg[v] : (rng() % 2 ? 1 : -1);
    } else {
      center = (a + b) * .5;
      z = unit(u.cross(abs(u.x) < .79 ? V{1, 0, 0} : V{0, 1, 0})) * sqrt(.75);
      w = u.cross(z);
      loop = 16;
      if (cur.ok[v]) {
        V delta = cur.x[v] - center;
        phi = atan2(w.dot(delta), z.dot(delta));
      }
    }
    size_t mark = placed.size();
    for (int t = 0; t < loop && attempts < stop; t++) {
      attempts++;
      if (h.size() == 3) {
        if (t)
          sign[v] *= -1;
        p[v] = center + z * sign[v];
      } else {
        double r = phi + t * 2.39996323;
        if (cur.ok[v] && t % 3 != 2)
          r = phi +
              ((!t && rand() < .15) ? 0. : (2 * rand() - 1) * exp(-7 * rand()));
        p[v] = center + z * cos(r) + w * sin(r);
      }
      if (tryone(v, true) &&
          fillat(k + 1, min(stop, attempts + 50 + int(rng() % 280))))
        return true;
      placed.resize(mark);
    }
    return false;
  }
  int pick(int a) {
    assert(a > 0);
    return rng() % a;
  }
  template <class T> int item(T &x) { return x[pick(x.size())]; }
  // Open a random neighborhood of a hole and release all descendants.
  State perturb(State &s) {
    p = s.x;
    sign = s.sg;
    cur = s;
    vector<int> missing, dist(n, 100);
    order.clear();
    fill(used.begin(), used.end(), 1);
    for (int i = locked; i < n; i++)
      if (!s.ok[i]) {
        missing.push_back(i);
        used[i] = 0;
      }
    int aim = item(missing);
    dist[aim] = 0;
    int radius = 1 + pick(6);
    double rate = .015 + .44 * rand();
    for (int r = 0; r < radius; r++)
      for (int i = 0; i < n; i++)
        if (dist[i] == r) {
          for (int j : near[i])
            if (dist[j] > r + 1) {
              dist[j] = r + 1;
              if (j >= locked && rand() < rate)
                used[j] = 0;
            }
        }
    if (pick(2) == 0) {
      int k = aim;
      for (int it = pick(6); it > 0; it--)
        k = item(near[k]);
      if (k >= locked)
        used[k] = 0;
      if (pick(3) == 0) {
        for (int k2 : near[k])
          if (k2 >= locked && pick(2))
            used[k2] = 0;
      }
    }
    for (int i = locked; i < n; i++)
      for (Id a : rows[i].v)
        if (!used[a.type])
          used[i] = 0;
    size_t base = placed.size();
    vector<int> tmp;
    for (int i = locked; i < n; i++) {
      if (used[i])
        tryone(i, false);
      else if (s.ok[i])
        tmp.push_back(i);
    }
    if (pick(2))
      want(aim);
    shuffle(tmp.begin(), tmp.end(), rng);
    for (int i : tmp)
      want(i);
    want(aim);
    shuffle(missing.begin(), missing.end(), rng);
    for (int i : missing)
      want(i);
    attempts = 0;
    take = -1;
    fillat(0, 70 + pick(bud));
    placed.resize(base);
    for (size_t i = 0; i < order.size(); i++)
      best.ok[order[i]] = int(i) < take;
    double score = best.ready;
    for (int i = locked; i < n; i++) {
      if (!best.ok[i])
        continue;
      if (i < mid)
        score += 1.8;
      if (rows[i].v.size() == 3)
        score += .35;
    }
    best.score = score;
    return best;
  }
  void report(State &q) {
    p = q.x;
    sign = q.sg;
    order.clear();
    for (int t = locked; t < n; t++)
      if (q.ok[t])
        order.push_back(t);
    dump(order.size());
  }
  // Keep competing repairs. Output records have priority by number of vertices.
  void evolve() {
    read();
    near.resize(n);
    for (int i = locked; i < n; i++) {
      for (auto t : rows[i].v) {
        near[t.type].push_back(i);
        near[i].push_back(t.type);
      }
    }
    cin >> mid;
    vector<char> ok(n);
    for (int i = 0; i < mid; i++)
      ok[i] = true;
    for (int i = locked; i < n; i++) {
      int k;
      cin >> k;
      ok[i] = k;
      if (k)
        cin >> p[i].x >> p[i].y >> p[i].z >> sign[i];
    }
    assert(cin);
    high = count(ok.begin(), ok.end(), 1);
    vector<State> pool = {{p, sign, ok, high, double(high)}};
    report(pool[0]);
    if (high == n)
      return;
    double peak = 0;
    for (int k = 0; k < steps; k++) {
      if (k % 24 == 0) {
        shuffle(pool.begin(), pool.end(), rng);
        stable_sort(pool.begin(), pool.end(),
                    [](auto &a, auto &b) { return a.score > b.score; });
        if (pool.size() > 25)
          pool.resize(25);
      }
      int r = pick(pick(4) ? min(8, int(pool.size())) : int(pool.size()));
      auto q = perturb(pool[r]);
      if (q.ready > high || (q.ready == high && q.score > peak)) {
        high = q.ready;
        peak = q.score;
        cerr << k << " " << high << "/" << n << " " << peak << endl;
        report(q);
        if (high == n)
          return;
      }
      if (q.score >= pool[r].score - 5)
        pool.push_back(move(q));
    }
  }
};
int main() {
  Gen g;
  g.evolve();
}
