// Extrema of m phi - a T(x,y) - b T(y,x). See star_charge.md.
// All three multipliers are integers. Divide by 16 in the prices.
namespace chord {
using namespace exact;
I scale(I x, int k) {
  if (k < 0)
    return -scale(x, -k);
  return {x.lo * k, x.hi * k};
}
I ratio(I x, int k) {
  assert(k);
  if (k < 0)
    return ratio(-x, -k);
  return {truncDown(x.lo, k), truncUp(x.hi, k)};
}
I box(I u, I v, int a, int b, int m) {
  assert(m > 0 && m <= 16 && abs(a) <= m && abs(b) <= m);
  I out{200 * Q, -200 * Q};
  auto edge = [&](L x, I y, int p, int q, bool corners) {
    auto add = [&](I t) {
      if (width(t) < 0)
        return;
      I s = point(x);
      I j = clippedJ(s, t);
      I z;
      // Avoid losing a polar cancellation in interval arithmetic.
      auto pole = [&](I X, I Y, int i, int k) {
        if (X.hi <= -3 * Q / 4)
          X = -X, Y = -Y, i = -i, k = -k;
        if (X.lo < 3 * Q / 4)
          return false;
        I e;
        if (!eps(X, Y, j, e))
          return false;
        z = scale(pi2 + e, m) + scale(incBox(Y - X * half, j), m - i) -
            scale(incBox(X - Y * half, j), k);
        return true;
      };
      if (!pole(s, t, p, q) && !pole(t, s, q, p))
        z = scale(phiBox(j, half - s * t), m) -
            scale(incBox(t - s * half, j), p) -
            scale(incBox(s - t * half, j), q);
      out = hull(out, z);
    };
    // Corners outside the legal disk are harmless extra candidates.
    if (corners) {
      add(point(y.lo));
      add(point(y.hi));
    }
    // 2p*y^2 - (m+2qx)*y + 2mx + q - 2p.
    L n = m * Q + 2 * q * x, h = 2 * m * x + (q - 2 * p) * Q;
    if (p) {
      W d = W(n) * n - 8 * W(p) * h * Q;
      if (d >= 0) {
        L w = L(sqrt((long double)d));
        if (W(w) * w > d)
          --w;
        assert(w >= 0 && W(w) * w <= d && W(w + 1) * (w + 1) > d);
        I r{w, w + 1};
        add(meet(y, ratio(point(n) + r, 4 * p)));
        add(meet(y, ratio(point(n) - r, 4 * p)));
      }
    } else if (n && abs(h) <= abs(n)) {
      L r = L(W(h) * Q / n);
      add(meet(y, {r - 1, r + 1}));
    }
    // At an ellipse boundary, the value is constant up to the next
    // pole. Include all boundary endpoints lying on this edge.
    if (abs(x) == Q) {
      if (2 * y.lo <= x && x <= 2 * y.hi) {
        int s = x > 0 ? 1 : -1;
        out = hull(out, scale(pi2, s * (p - q)) + scale(allPhi, m - s * p));
      }
    } else {
      I d = point(x) * half, w = H * root(one - sq(point(x)));
      add(meet(y, d + w));
      add(meet(y, d - w));
    }
  };
  for (L x : {u.lo, u.hi})
    edge(x, v, a, b, true);
  for (L y : {v.lo, v.hi})
    edge(y, u, b, a, false);
  assert(width(out) >= 0);
  return out;
}
using Coeff = array<int, 7>;
Coeff choose(const Shape &t, int m) {
  // Pick the nearest coefficient to m times the midpoint,
  // align exactly at a possible pole and use zero across a sign change.
  Coeff a;
  for (int i = 0; i < 7; i++) {
    a[i] = int((m * (t[i].lo + t[i].hi) + (t[i].lo >= 0 ? Q : -Q)) / (2 * Q));
    if (near0(t[i]) == 0 && t[i].lo < 0 && t[i].hi > 0)
      a[i] = 0;
    if (far0(t[i]) == Q && (t[i].lo >= 0 || t[i].hi <= 0))
      a[i] = t[i].lo >= 0 ? m : -m;
  }
  return a;
}
I bounds(const Shape &t, const Coeff &a, int m) {
  I g = -scale(pi + pi, m);
  for (int i = 0; i < 7; i++) {
    int j = (i + 1) % 7;
    g = g + box(t[i], t[j], a[i], a[j], m);
  }
  return g;
}
bool adjust(const Shape &t, Shape &f, const Relation &rel, array<int, 7> &toll,
            int &credit, int m) {
  auto a = choose(t, m);
  for (int i = 0; i < 7; i++)
    toll[i] = abs(a[i]);
  I g = bounds(t, a, m);
  for (int r = 0; r < 2; r++) {
    I sum = zero;
    I terms[7];
    for (int i = 0; i < 7; i++) {
      terms[i] = scale(f[i], a[i]);
      sum = sum + terms[i];
    }
    // g encloses the negative weighted sum of the signed folds.
    g = meet(g, -sum);
    if (width(g) < 0)
      return false;
    for (int i = 0; i < 7; i++)
      if (a[i]) {
        I rest{sum.lo - terms[i].lo, sum.hi - terms[i].hi};
        f[i] = meet(f[i], ratio(-g - rest, a[i]));
        if (width(f[i]) < 0)
          return false;
      }
    if (!rel.tighten(f))
      return false;
  }
  credit = int(truncDown(g.lo, 16 * M));
  assert(abs(credit) < 23 * Z);
  return true;
}
} // namespace chord
