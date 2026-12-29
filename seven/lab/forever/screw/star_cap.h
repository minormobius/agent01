// Included by star_chain.cpp after the angular interval operations.
// See star_balance.md and star_tilt.md.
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

bool high(int j) { return j == 0 || j == 3 || j == 5; }
// A rotation and simultaneous sign change preserve the inequality.
bool orient(Shape &t) {
  for (int sign : {1, -1})
    for (int m = 0; m < 7; m++) {
      Shape r;
      for (int j = 0; j < 7; j++) {
        r[j] = t[(j + m) % 7];
        if (sign < 0)
          r[j] = -r[j];
      }
      if (min({r[0].lo, r[3].lo, r[5].lo}) >= 3 * Q / 4) {
        t = r;
        return true;
      }
    }
  return false;
}
// Tighten folds and compute an integer lower bound for the part
// of the price that will be restored. Weights on D are in sixteenths.
bool adjust(const Shape &t, Shape &f, const Relation &rel, array<int, 7> &toll,
            int &credit) {
  I g = bound(t);
  if (width(g) < 0)
    return false;
  L slack = 0;
  bool oneSided = true;
  for (int step = 0; step < 2; step++) {
    I sum = zero;
    array<I, 7> terms;
    for (int i = 0; i < 7; i++) {
      oneSided &= (t[i].lo >= 0 || t[i].hi <= 0);
      terms[i] = high(i) ? f[i] : f[i] * half;
      sum = sum + terms[i];
    }
    if (width(meet(sum, -g)) < 0)
      return false;
    slack = g.lo + sum.hi;
    for (int i = 0; i < 7; i++) {
      // Subtract the stored term endpoint by endpoint to recover
      // the sum of the OTHER intervals exactly.
      I rest{sum.lo - terms[i].lo, sum.hi - terms[i].hi};
      I x = -g - rest;
      f[i] = meet(f[i], high(i) ? x : x + x);
      if (width(f[i]) < 0)
        return false;
    }
    if (!rel.tighten(f))
      return false;
  }
  if (oneSided && slack > Q / 20) {
    for (int i = 0; i < 7; i++)
      toll[i] = (t[i].lo >= 0 ? 1 : -1) * (high(i) ? 14 : 7);
    credit = int(truncDown(14 * g.lo, 16 * M));
    assert(abs(credit) < 20 * Z);
  }
  return true;
}
} // namespace balanced
