// Included in namespace arc by star_strip.cpp. See star_sector.md.
// Reverse both projections at a negative fold before calling this.
// c is the cosine. Units for all intervals here are millionths.
bool pinch(I &x, I &y, I &c) {
  L u = max({0LL, x.lo, y.lo}), v = max(x.hi, y.hi), w = min(x.hi, y.hi);
  assert(u < 10 * Z && w > -10 * Z && (w >= infP || w < 10 * Z));
  if (v < 0)
    return false;
  if (w < 0) {
    if (!v)
      return false;
    if (v >= infP)
      c.lo = max(0LL, c.lo);
    else
      c.lo = max(c.lo, truncDown(-w * Z, v));
  } else if (u && w < u)
    c.lo = max(c.lo, truncDown(-w * Z, u));
  if (c.lo > c.hi)
    return false;
  if (c.hi < 0) {
    L low = truncDown(u * (-c.hi));
    x.lo = max(x.lo, low);
    y.lo = max(y.lo, low);
    if (w < infP) {
      L high = truncUp(w * Z, -c.hi);
      x.hi = min(x.hi, high);
      y.hi = min(y.hi, high);
    }
  }
  return width(x) >= 0 && width(y) >= 0;
}
// Squared support of the nonnegative combinations of the two
// projection directions. If the upper bound reaches cap^2 it is ignored.
L dual(L x, L y, L c, bool ceiling) {
  if (x < y)
    swap(x, y);
  if (ceiling && (c >= Z || x >= cap))
    return cap * cap;
  if (x <= 0)
    return 0;
  assert(x < cap && (ceiling || x < 100 * Z));
  if (y <= -infP)
    return x * x;
  assert(y > -10 * Z);
  L w = y * Z + c * x;
  if (w <= 0 || c <= -Z)
    return x * x;
  if (c >= Z)
    return cap * cap;
  L d = L(Z) * Z - c * c;
  return L(min<W>(cap * cap, x * x + (W(w) * w + (ceiling ? d - 1 : 0)) / d));
}
// Regression test the interval operations at exact rational points,
// including the two singular cosines. No sampling enters the bound.
int checkSector() {
  int checks = 0;
  for (int i = -13; i <= 13; i++)
    for (int j = -13; j <= 13; j++)
      for (int k = -17; k <= 17; k++) {
        // x=i/7, y=j/7, c=k/17. Retain all signed sector points.
        if (17 * i + k * j < 0 || 17 * j + k * i < 0 || i + j < 0)
          continue;
        if (k == 17 && i + j != 0)
          continue;
        L p = 289 * (i * i + j * j) + 34 * k * i * j, q = 49 * (289 - k * k);
        if (abs(k) == 17) {
          p = i * i + (k > 0 ? 49 : 0);
          q = 49;
        }
        auto enc = [](L n, L d, L r) {
          return I{truncDown(n * Z, d) - r, truncUp(n * Z, d) + r};
        };
        for (L pad : {0LL, 1LL, 125000LL, 500000LL}) {
          I x = enc(i, 7, pad), y = enc(j, 7, pad / 2),
            c = meet(enc(k, 17, pad), {-Z, Z});
          if (pad == 500000) {
            if (i < 0)
              x.lo = -infP;
            else
              x.hi = infP;
            if (j < 0)
              y.lo = -infP;
            else
              y.hi = infP;
          }
          assert(pinch(x, y, c));
          auto inside = [](I b, L n, L d) {
            return b.lo * d <= n * Z && n * Z <= b.hi * d;
          };
          assert(inside(x, i, 7) && inside(y, j, 7) && inside(c, k, 17));
          L low = dual(x.lo, y.lo, c.lo, false),
            high = dual(x.hi, y.hi, c.hi, true);
          assert(W(low) * q <= W(p) * Z * Z && W(p) * Z * Z <= W(high) * q);
          checks++;
        }
      }
  return checks;
}
