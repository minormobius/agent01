// Interval certificate of upper bounds on price curvature. See star_curve.md.
// Included after the score and the elementary interval operations.
namespace curvature {
I mul(I x, L n) { return n < 0 ? -mul(x, -n) : I{x.lo * n, x.hi * n}; }
I whole(L n) { return point(n * Q); }
I mono(I d, int n) {
  assert(n >= 0);
  I x = one;
  for (int i = 0; i < n; i++)
    x = pos(x * d);
  return {x.lo, min(Q, x.hi)};
}
template <int wt, int fixed> I bound(I a, I d) {
  // fixed=0 bounds f''; fixed=4 bounds d^2 f''.
  // a^j times L(d^n) or S(d^n), with a^j factored out.
  auto term = [&](int n, int j, bool s) {
    I r = mono(d, n), v = s ? sq(r) : r;
    I b = inv(one + v), u = (v - one) * b;
    if (fixed) {
      // Euler derivative at fixed |t|. u is L(d^n) or L(d^(2n)).

      int z = wt - 4 * j;
      I e;
      if (s)
        e = mul(r * b, 2) * (whole(z * (z - 1)) - mul(u, (2 * z - 1) * n) +
                             mul(mul(sq(u), 2) - one, n * n));
      else
        e = mul(u, z * (z - 1)) +
            mul((one - sq(u)) * half * (whole(2 * z - 1) - mul(u, n)), n);
      return wt ? e * d : e;
    }
    // Ordinary derivatives at fixed a, valid through d = 0.
    I bb = sq(b);
    I f1 = mul(mono(d, n - 1) * bb, n * 2);
    if (s)
      f1 = f1 * (one - v);
    I g;
    if (n == 1) {
      assert(s);
      g = d * (mul(v, 2) - whole(6));
    } else
      g = mono(d, n - 2) *
          (whole(n - 1) +
           (s ? mul(sq(v), n + 1) - mul(v, 6 * n) : -mul(v, n + 1)));
    I f2 = mul(g * bb * b, n * 2);
    return wt ? f2 * d + mul(f1, 2) : f2;
  };
  auto A = [&](int n, int j) { return term(n, j, false); };
  auto B = [&](int n, int j) { return term(n, j, true); };
  I P = number(9182) * A(4, 0) - number(482) * A(8, 0) +
        number(313) * A(24, 0) +
        a * (number(4732) * A(2, 1) - number(643) * A(8, 1)) -
        number(4292) * sq(a) * A(24, 2);
  auto power = [&](int n, int j) {
    int h = wt + n - fixed * j;
    return h == 0 || h == 1
               ? zero
               : mul(mono(d, n + wt - (fixed ? 0 : 2)), h * (h - 1));
  };
  I d16 = root(I{curt(d.lo), curt(d.hi) + 1});
  int z = 6 * wt + (fixed ? -19 : 19);
  I fractional =
      mul(mono(d, wt + (fixed ? 3 : 1)) * d16, z * (z - 6)) * inv(whole(36));
  I R = number(10686) * p19(a) * fractional -
        number(1436) * sq(sq(a)) * power(8, 4) -
        number(1648) * a * power(0, 1) - number(520) * cube(a) * power(0, 3) +
        (number(14783) * a * B(4, 1) +
         sq(a) * (number(11094) * power(0, 2) + number(4933) * B(1, 2))) *
            inv(pi);
  // Both signs of P occur for K at fixed a. Only an upper bound
  // on curvature is needed, so take the hull with the other sign.
  if (!wt && !fixed) {
    L m = max(P.hi, -P.lo);
    P = {-m, m};
  }
  return P + R * I{-3142 * 1000000000LL, 3142 * 1000000000LL};
}
array<L, 4> verify() {
  array<L, 4> maxima{};
  constexpr int n = 256, m = 64;
  for (int i = 0; i < n; i++)
    for (int j = 0; j < m; j++) {
      I d{i * Q / n, (i + 1) * Q / n}, a{j * Q / m, (j + 1) * Q / m};
      I v[4] = {bound<0, 0>(a, d), bound<1, 0>(a, d), bound<0, 4>(a, d),
                bound<1, 4>(a, d)};
      for (int k = 0; k < 4; k++)
        maxima[k] = max(maxima[k], v[k].hi);
    }
  assert(max(maxima[0], maxima[1]) < 80 * Q &&
         max(maxima[2], maxima[3]) < 192 * Q);
  // 80/(8*512^2) < 40 millionths. Fixed |t| costs 24/k^2 at compact index k.
  static_assert(80LL * 1000000 < 40 * 8 * 512 * 512);
  static_assert(16LL * Q / 256 + 1 < Q / 12);
  return maxima;
}
} // namespace curvature
