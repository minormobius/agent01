// The high and low fold combination on the three-pole box. See star_balance.md.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"
namespace balanced {
using namespace exact;
// x>0 near the pole. y is the lower neighbour.
// Return phi(x,y)-T(x,y)-T(y,x)/2 - pi/4, also at x=1.
I residual(I x, I y) {
  assert(x.lo >= Q / 2 && x.hi <= Q && y.lo >= -Q / 4 && y.hi <= 19 * Q / 20);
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
  assert(x.lo >= -Q / 4 && y.lo >= -Q / 4 && x.hi <= 19 * Q / 20 &&
         y.hi <= 19 * Q / 20);
  auto eval = [](I a, I b) {
    return longitude(a, b) - (inclination(a, b) + inclination(b, a)) * half;
  };
  // Include both possible values on the ellipse boundary when needed.
  I out{10 * Q, -10 * Q};
  if (exactDisc(x, y).lo <= 0)
    out = {0, pi2.hi};
  auto edge = [&](I a, I b) {
    for (L t : {a.lo, a.hi}) {
      I u = point(t);
      for (L z : {b.lo, b.hi})
        out = hull(out, eval(u, point(z)));
      I disc = sq(u) - point(6 * Q) * u + point(3 * Q);
      if (disc.hi < 0)
        continue;
      I d = root(pos(disc));
      for (I v : {d, -d}) {
        I z = meet(b, (u + one + v) * half);
        if (width(z) >= 0)
          out = hull(out, eval(u, z));
      }
    }
  };
  edge(x, y);
  edge(y, x);
  return meet(out, eval(x, y));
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
// Compare two independent enclosures for the same weighted sum.
// Report widths only. No new data enter the coverage plans.
int compare() {
  refinement = 2;
  int n;
  assert(scanf("%d", &n) == 1 && 0 < n && n <= 20000);
  for (int it = 0; it < n; it++) {
    Shape t, f, p;
    for (auto &x : t)
      assert(scanf("%lld%lld", &x.lo, &x.hi) == 2 && x.lo >= -Q &&
             x.lo <= x.hi && x.hi <= Q);
    auto high = [](int i) { return i == 0 || i == 3 || i == 5; };
    bool ok = true;
    for (int i = 0; i < 7; i++) {
      if (high(i)) {
        assert(t[i].lo >= 3 * Q / 4);
      } else {
        t[i] = meet(t[i], {-Q / 4, 19 * Q / 20});
        ok &= width(t[i]) >= 0;
      }
    }
    Relation r;
    p.fill(allPhi);
    if (!ok || !trim(t) || !geometry(t, f, r, p)) {
      puts("geometry");
      continue;
    }
    I baseline = zero;
    for (int i = 0; i < 7; i++)
      baseline = baseline - (high(i) ? f[i] : f[i] * half);
    // Include the old simultaneous bound whenever any of the
    // selected steep folds are in the relation. Subtract each
    // coefficient already taken to avoid counting a fold twice.
    I other = -r.rhs;
    for (int j = 0; j < 7; j++) {
      I weight = high(j) ? one : half;
      other = other - (weight - point(Q * r.sign[j])) * f[j];
    }
    baseline = meet(baseline, other);
    assert(width(baseline) >= 0);
    I interval = balanced::bound(t);
    I overlap = meet(baseline, interval);
    if (width(overlap) < 0) {
      puts("empty");
      continue;
    }
    printf("%lld %lld %lld\n", width(baseline), width(interval),
           width(overlap));
  }
  char c;
  assert(scanf(" %c", &c) == EOF && !ferror(stdin));
  return 0;
}
int main(int argc, char **argv) {
  if (argc == 2 && string(argv[1]) == "--compare")
    return compare();
  assert(argc == 1);
  I end = balanced::residual(half, point(-Q / 4));
  I upper = end + end;
  assert(upper.lo > Q / 2 && upper.hi < 508 * Q / 1000);
  printf("Upper coefficient for x>=1/2 [%lld,%lld].\n", upper.lo, upper.hi);
  // The sharp lower coefficient occurs at the largest polar deficit.
  for (L n : {4, 8, 16, 32, 64, 128, 256, 512, 1024}) {
    I x = point(Q - Q / n);
    I y = (one + x + root((one - x) * (point(13 * Q) - x))) * point(Q / 4);
    I a = balanced::residual(x, y);
    I c{-a.hi * n, -a.lo * n};
    assert(c.lo > Q / 2 && c.hi < 746 * Q / 1000);
    if (n >= 32)
      assert(c.hi < 546 * Q / 1000);
    printf("z=1/%lld lower coefficient [%lld,%lld].\n", n, c.lo, c.hi);
  }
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
