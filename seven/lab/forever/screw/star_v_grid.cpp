// Test the V-grid exclusions without floating point trigonometry.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"

namespace vcheck {
using Five = array<I, 5>;
I sine(I a, I c) {
  I y = root(pos(one - sq(c)));
  if (a.lo >= 0)
    return y;
  if (a.hi <= 0)
    return -y;
  return hull(y, -y);
}
int reason(const Five &t, Five *folds = nullptr, Five *phi = nullptr) {
  if (t[1].hi < t[3].lo)
    return 1;
  Five p, j, f;
  I rest = pi + pi;
  for (int i = 0; i < 5; i++) {
    I a = t[i], b = t[(i + 1) % 5];
    I d = exactDisc(a, b);
    if (d.hi < 0)
      return 2;
    j[i] = root(d);
    p[i] = longitude(a, b);
    rest = rest - p[i];
  }
  if (near0(rest) > 0)
    return 3;
  for (int i = 0; i < 5; i++) {
    int l = (i + 4) % 5, r = (i + 1) % 5;
    I a = t[i], b = t[r], c = t[l];
    f[i] = meet(allD, inclination(a, b) + inclination(a, c));
    bool neg = a.hi < 0;
    if (neg)
      a = -a, b = -b, c = -c;
    I eb, ec;
    if (a.lo > 3 * Q / 10 && eps(a, b, j[i], eb) && eps(a, c, j[l], ec)) {
      I pair = {rest.lo + p[i].hi + p[l].hi, rest.hi + p[i].lo + p[l].lo};
      I y = pair - pi - eb - ec;
      f[i] = meet(f[i], neg ? -y : y);
    }
    if (width(f[i]) < 0)
      return 4;
  }
  for (int i : {0, 4}) {
    I a = meet(f[i], {0, pi2.hi}), b = f[i == 0 ? 1 : 3];
    if (width(a) < 0)
      return 5;
    I ca = cs(a), cb = cs(b);
    I z = ca * cb - half * sine(a, ca) * sine(b, cb);
    if (z.hi < 0)
      return 6;
  }
  if (folds)
    *folds = f;
  if (phi)
    *phi = p;
  return 0;
}
bool presolve(Five &t) {
  for (int round = 0; round < 4; round++) {
    t[1].lo = max(t[1].lo, t[3].lo);
    t[3].hi = min(t[3].hi, t[1].hi);
    for (int j : {0, 4}) {
      I &a = t[j], &b = t[(j + 1) % 5], &c = t[(j + 4) % 5];
      a.hi = min(a.hi, b.hi + c.hi);
      b.lo = max(b.lo, a.lo - c.hi);
      c.lo = max(c.lo, a.lo - b.hi);
    }
    for (auto x : t)
      if (width(x) < 0)
        return false;
    for (int i = 0; i < 5; i++) {
      auto up = [](I x) {
        if (x.lo <= Q / 2 && x.hi >= Q / 2)
          return Q;
        I a = point(x.hi < Q / 2 ? x.hi : x.lo);
        return (a * half + H * root(one - sq(a))).hi;
      };
      I y{-up(-t[i]), up(t[i])};
      for (int k : {(i + 1) % 5, (i + 4) % 5}) {
        t[k] = meet(t[k], y);
        if (width(t[k]) < 0)
          return false;
      }
    }
  }
  for (int j : {0, 4}) {
    I a = t[j], u = t[(j + 1) % 5] - half * a, v = t[(j + 4) % 5] - half * a;
    if (u.lo >= 0 && v.lo >= 0 &&
        (sq(u) + sq(v) - point(3 * Q / 4) * (one - sq(a))).lo > 0)
      return false;
  }
  return true;
}
int nodes;
bool empty(Five t, int depth) {
  ++nodes;
  if (!presolve(t) || reason(t))
    return true;
  if (!depth)
    return false;
  int k = 0;
  for (int i = 1; i < 5; i++)
    if (width(t[i]) > width(t[k]))
      k = i;
  if (width(t[k]) < 2)
    return false;
  L m = (t[k].lo + t[k].hi) / 2;
  Five low = t;
  low[k].hi = m;
  t[k].lo = m;
  return empty(low, depth - 1) && empty(t, depth - 1);
}
} // namespace vcheck
#ifndef SEVEN_V_LIBRARY
int main() {
  for (int n = 0; n < 32768; n++) {
    vcheck::Five t;
    int z = n;
    for (int j = 4; j >= 0; j--) {
      L x = (z % 8 - 4) * (Q / 4);
      t[j] = {x, x + Q / 4};
      z /= 8;
    }
    int why = vcheck::reason(t);
    vcheck::nodes = 0;
    if (!why && vcheck::empty(t, 24))
      why = 7;
    printf("%d %d\n", why, vcheck::nodes);
  }
}
#endif
