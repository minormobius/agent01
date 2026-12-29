// Included in namespace exact. See star_cone.md.
// Projection and cosine coordinates are in millionths. The output is
// transverse speed squared in trillionths. The cap weakens both bounds.
namespace cone {
constexpr L ceiling = cap * cap;
inline L support(L x, L y, L c, bool up) {
  if (x < y)
    swap(x, y);
  if (up && c == Z)
    return ceiling;
  if (x <= 0)
    return 0;
  if (x >= cap)
    return ceiling;
  if (y <= -x || c == -Z)
    return x * x;
  // Both coordinates now have magnitude < cap.
  L t = y * Z + x * c;
  if (t <= 0)
    return x * x;
  if (c == Z)
    return ceiling;
  L den = L(Z) * Z - c * c;
  return L(min<W>(ceiling, x * x + (W(t) * t + (up ? den - 1 : 0)) / den));
}

inline bool interval(I x, I y, I c, L &lo, L &hi) {
  L u = max({0LL, x.lo, y.lo});
  L v = max(x.hi, y.hi), w = min(x.hi, y.hi);
  if (v < 0)
    return false;
  if (c.lo == Z && x.lo > -y.lo)
    return false;
  L need = 0, bound = cap;
  if (w < 0) {
    if (c.hi <= 0 || v <= 0)
      return false;
    // B >= -c A, B <= w < 0. Thus A >= -w/c_hi.
    W n = -W(w) * Z;
    if (v < infP && n > W(c.hi) * v)
      return false;
    need = n >= W(cap) * c.hi ? cap : L(n) / c.hi;
  } else if (c.hi < 0 && w < infP) {
    // B >= -c_hi A. At A = w/(-c_hi) the support is exactly A.
    if (W(w) * Z < -W(c.hi) * u)
      return false;
    if (w < cap)
      bound = min(cap, w * Z / (-c.hi) + 1);
  }
  lo = max(need * need, support(x.lo, y.lo, c.lo, false));
  hi = min(bound * bound, support(x.hi, y.hi, c.hi, true));
  return lo <= hi;
}

inline bool rescale(I x, I y, I c, L lo, L &m, L &n) {
  // Scale the transverse components (and p) together. Keep
  // infinite endpoints and round finite endpoints outward.
  constexpr L scale = 100000;
  auto shrink = [](I v) -> I {
    return {v.lo <= -infP ? -infP : truncDown(v.lo, scale),
            v.hi >= infP ? infP : truncUp(v.hi, scale)};
  };
  L low, high;
  if (!cone::interval(shrink(x), shrink(y), c, low, high))
    return false;
  m = max(isq(lo), isq(low) * scale);
  n = high == cone::ceiling ? LLONG_MAX : (isq(high) + 1) * scale + Z;
  return m <= n;
}
} // namespace cone
