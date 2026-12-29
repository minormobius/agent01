// The high and low fold combination on the three-pole box. See star_balance.md.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"
namespace balanced {
using namespace exact;
// x>0 near the pole. y is the lower neighbour.
// Return phi(x,y)-T(x,y)-T(y,x)/2 - pi/4, also at x=1.
I residual(I x, I y) {
  assert(x.lo >= 9 * Q / 10 && x.hi <= Q && y.lo >= Q / 4 && y.hi <= 3 * Q / 4);
  I j = clippedJ(x, y), q = y + half, v = x - y * half;
  I h = point(3 * Q / 4) * (one + x) - (y - x * half) * q;
  I w = H * root(one - sq(y)) + v;
  I den = h * w + q * sq(j);
  assert(den.lo > 0);
  return incBox(j * (h - q * w), den);
}
I band(I x, I y) {
  I r = zero;
  // Take zero on the boundary. No stationary point in the interior.
  for (L a : {x.lo, x.hi}) {
    I u = point(a);
    for (L b : {y.lo, y.hi})
      r = hull(r, residual(u, point(b)));
    I d = root((one - u) * (point(13 * Q) - u));
    for (I p : {d, -d}) {
      I z = meet(y, (one + u + p) * point(Q / 4));
      if (width(z) >= 0)
        r = hull(r, residual(u, z));
    }
  }
  for (L b : {y.lo, y.hi})
    if (x.lo <= 2 * b && x.hi >= 2 * b)
      r = hull(r, residual(point(2 * b), point(b)));
  return meet(r, residual(x, y));
}
I lowpair(I x, I y) {
  if (x.lo >= Q / 2 && y.hi <= Q / 2)
    swap(x, y);
  assert(x.lo >= Q / 4 && x.hi <= Q / 2 && y.lo >= Q / 2 && y.hi <= 3 * Q / 4);
  assert(exactDisc(x, y).lo > 0);
  auto eval = [](I a, I b) {
    return longitude(a, b) - (inclination(a, b) + inclination(b, a)) * half;
  };
  return {eval(point(x.lo), point(y.hi)).lo, eval(point(x.hi), point(y.lo)).hi};
}
I bound(const Shape &t) {
  I sum = lowpair(t[1], t[2]) - pi2;
  for (int j : {0, 3, 5})
    for (int i : {(j + 6) % 7, (j + 1) % 7})
      sum = sum + band(t[j], t[i]);
  return sum;
}
} // namespace balanced
#ifndef SEVEN_BALANCE_LIBRARY
int main() {
  Shape t;
  for (auto &x : t)
    assert(scanf("%lld%lld", &x.lo, &x.hi) == 2 && x.lo <= x.hi);
  char c;
  assert(scanf(" %c", &c) == EOF && !ferror(stdin));
  for (int j : {0, 3, 5}) {
    assert(t[j].lo >= 31 * Q / 32 && t[j].hi <= Q);
    for (int i : {(j + 6) % 7, (j + 1) % 7}) {
      I w = balanced::band(t[j], t[i]);
      assert(width(w) >= 0);
      L r = Q - t[j].lo;
      // The sharper box computation should also pass the coarser
      // analytic estimate, allowing one billionth for endpoints.
      assert(5 * w.lo >= -3 * r - 5000 && 2 * w.hi <= r + 2000);
      printf("High %d to low %d residual [%lld,%lld].\n", j, i, w.lo, w.hi);
    }
  }
  I a = balanced::lowpair(t[1], t[2]);
  printf("Low pair [%lld,%lld].\n", a.lo, a.hi);
  I v = balanced::bound(t);
  assert(width(v) > 0 && v.lo > -720909000000LL && v.hi < -627422000000LL);
  printf("Weighted signed cost angles [%lld,%lld]. Width %lld.\n", v.lo, v.hi,
         width(v));
  refinement = 2;
  Shape f, p;
  p.fill(allPhi);
  Relation r;
  assert(geometry(t, f, r, p) && r.count == 3 && r.sign[0] && r.sign[3] &&
         r.sign[5]);
  printf("High folds alone [%lld,%lld]. Width %lld.\n", r.rhs.lo, r.rhs.hi,
         width(r.rhs));
}
#endif
