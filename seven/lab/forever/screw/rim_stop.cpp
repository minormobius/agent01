// Integer certificate for forced.md and five.md. Use C++17 with signed
// overflow checks.
#ifdef NDEBUG
#error This proof requires assertions.
#endif
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <cstdio>
#include <cstdlib>
using namespace std;
using L = long long;
constexpr L Q = 100000000;
struct I {
  L l, r;
};
I val(L n) { return {n, n}; }
I operator+(I a, I b) { return {a.l + b.l, a.r + b.r}; }
I operator-(I a) { return {-a.r, -a.l}; }
I operator-(I a, I b) { return a + (-b); }
I operator*(I a, I b) {
  auto x = minmax({a.l * b.l, a.l * b.r, a.r * b.l, a.r * b.r});
  return {x.first / Q - 1, x.second / Q + 1};
}
I inv(I a) {
  assert(a.l > 0);
  return {Q * Q / a.r, Q * Q / a.l + 1};
}
L down(L n) {
  L p = sqrt((double)n * Q);
  assert(p * p <= n * Q && (p + 1) * (p + 1) > n * Q);
  return p;
}
I root(I a) {
  assert(a.l > 0);
  return {down(a.l), down(a.r) + 1};
}
template <typename T> using vec = array<T, 3>;
template <typename T> vec<T> operator+(vec<T> a, vec<T> b) {
  return {a[0] + b[0], a[1] + b[1], a[2] + b[2]};
}
template <typename T> vec<T> operator*(vec<T> a, T b) {
  return {a[0] * b, a[1] * b, a[2] * b};
}
template <typename T> vec<T> cross(vec<T> a, vec<T> b) {
  return {a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2],
          a[0] * b[1] - a[1] * b[0]};
}
const I one = val(Q), half = val(Q / 2), quarter = val(Q / 4),
        h = root(val(Q * 3 / 4)), zero = val(0);
// Sine increases and cosine decreases with tan(angle/2) on [0,1].
pair<I, I> trig(I x) {
  auto cosine = [](I u) { return (one - u * u) * inv(one + u * u); };
  auto sine = [](I u) { return (u + u) * inv(one + u * u); };
  return {{cosine(val(x.r)).l, cosine(val(x.l)).r},
          {sine(val(x.l)).l, sine(val(x.r)).r}};
}

using V = vec<I>;
I dot(V a, V b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
V operator-(V a, V b) { return {a[0] - b[0], a[1] - b[1], a[2] - b[2]}; }
const I three = val(3 * Q / 4);
const V P[3] = {{zero, zero, zero}, {one, zero, zero}, {half, h, zero}};
bool holds(I a, I v = zero) { return a.l <= v.r && a.r >= v.l; }
bool unit(V &v) {
  for (auto &x : v) {
    x.l = max(x.l, -Q);
    x.r = min(x.r, Q);
    if (x.l > x.r)
      return false;
  }
  return true;
}

// Unit r with b.r=1/2 and v.r=-1/2, where z=b.v lies in [-.488,.5].
// Include both branches and the repeated root at z=.5.
bool ray(V b, V v, I z, int sign, V &r) {
  assert(z.l >= -488 * Q / 1000 && z.r <= Q / 2);
  I t = (half - z) * inv(one + z);
  assert(t.r >= 0);
  I f = {down(max(0LL, t.l)), down(t.r) + 1};
  r = ((b - v) * half + cross(b, v) * (sign < 0 ? -f : f)) * inv(one - z);
  return unit(r);
}

// One end of E W E W E, with shared child ray R at the middle E.
// The second call sees the same middle star in reverse.
// Only the first call assumes an inactive preceding W (at K).
bool end_possible(V A, V B, V C, V K, V pa, V pc, V R, I z, bool first) {
  V v = K - A, b = B - A, l = C - B;
  if (first)
    z.l = max(z.l, -Q / 4);
  z.r = min(z.r, Q / 2);
  if (z.l > z.r)
    return false;
  V y = l + R;
  if (!unit(y) || dot(y, b).r < Q / 4)
    return false;
  for (int sign : {-1, 1}) {
    V u;
    if (!ray(b, v, z, sign, u))
      continue;
    V x = u - b;
    if (!unit(x) || !holds(dot(x, y), -half) || dot(x, l).l > -Q / 4)
      continue;
    V ub = cross(x, y);
    if (!unit(ub))
      continue;
    if (dot(ub, cross(l, pc - B)).r < 0 ||
        dot(ub, cross(pc - B, pa - B)).r < 0 ||
        dot(ub, cross(pa - B, A - B)).r < 0)
      continue;
    if (first) {
      V ua = cross(u, v);
      if (!unit(ua))
        continue;
      if (dot(ua, cross(b, pa - A)).r < 0 || dot(ua, cross(pa - A, v)).r < 0)
        continue;
      // When z<1/2 the sign of ua.b is -sign. The two products
      // along the same oriented edge cannot be strictly opposite.
      I p = dot(ub, b);
      if (z.r < Q / 2 && ((sign == -1 && p.r < 0) || (sign == 1 && p.l > 0)))
        continue;
    }
    return true;
  }
  return false;
}

// Tests -4 and -3 are the five- and four-tip tests of five.md.
// -2 and -1 are the original three and four. Nonnegative starts
// check pairs of directed starts for the original count.
int rot, delta;
int test(array<I, 3> input) {
  V W[3], E[3];
  I c[3], s[3], angles[3];
  for (int i = 0; i < 3; i++) {
    auto p = trig(input[i]);
    c[i] = p.first;
    s[i] = p.second;
    V m = (P[i] + P[(i + 1) % 3]) * half;
    W[i] = m + (m - P[(i + 2) % 3]) * c[i];
    W[i][2] = h * s[i];
  }
  for (int i : {0, 2, 1}) {
    int k = (i + 2) % 3;
    V w = W[k] - P[i], t = W[i] - P[i];
    I z = val(Q / 8) - val(3 * Q / 8) * (c[k] + c[i] + c[k] * c[i]) +
          three * s[k] * s[i];
    z.l = max(z.l, -488 * Q / 1000);
    z.r = min(z.r, 7 * Q / 8);
    if (z.l > z.r)
      return 1;
    angles[i] = z;
    I f = root((z + half) * inv(one - z));
    V e = ((w + t) * half - cross(w, t) * f) * inv(one + z);
    e[2].l = max(e[2].l, 816 * Q / 1000);
    if (!unit(e) || cross(w, e)[2].r < 0 || cross(e, t)[2].r < 0)
      return 2;
    E[i] = P[i] + e;
  }
  if (rot == -4) {
    V K = W[0], A = E[0], B = W[2], C = E[2], D = W[1], F = E[1];
    I z = angles[2];
    z.r = min(z.r, Q / 2);
    if (z.l > z.r)
      return 3;
    for (int sign : {-1, 1}) {
      V r;
      if (!ray(B - C, D - C, z, sign, r))
        continue;
      if (end_possible(A, B, C, K, P[0], P[2], r, angles[0], true) &&
          end_possible(F, D, C, K, P[1], P[2], r * val(-Q), angles[1], false))
        return 0;
    }
    return 4;
  }
  V v = W[2] - E[0], b = E[2] - W[2], r = W[1] - E[2], l = E[1] - W[1],
    d = W[0] - E[1];
  if (!unit(v) || !unit(b) || !unit(r) || !unit(l) || !unit(d))
    return 3;
  if (!holds(dot(v, b), half))
    return 4;
  V x = b - v;
  if (!unit(x) || !holds(dot(x, r), half))
    return 5;
  V a = x - r;
  if (!unit(a))
    return 6;
  if (rot == -2) {
    // With inactive tips on both ends we need a = -l.
    for (auto t : a + l)
      if (!holds(t))
        return 7;
    return 0;
  }
  // At the third tip the one-sided comparison gives a.l <= -1/4.
  I u = dot(a, l) + quarter;
  if (u.l > 0)
    return 7;
  u.r = min(u.r, 0LL);
  if (rot >= 0) {
    // Shift cyclically or reverse through any of the three vertices.
    int j = rot, k = (rot + delta + 3) % 3;
    V r1 = W[delta < 0 ? k : j] - E[j], b1 = E[k] - W[delta < 0 ? k : j],
      r2 = W[delta < 0 ? (k + 2) % 3 : k] - E[k];
    if (!unit(r1) || !unit(b1) || !unit(r2) || !holds(dot(r1, b1), half))
      return 8;
    V u1 = b1 - r1;
    if (!unit(u1) || !holds(dot(u1, r2), half))
      return 9;
    return 0;
  }
  // Four active tips. The Gram determinant after projecting
  // a, l and d perpendicular to the ray to the last shared child vanishes.
  I y = dot(l, d);
  // Without inactivity at J we still have y<=7/8 by the shape bound.
  L ceiling = rot == -3 ? 7 * Q / 8 : Q / 4;
  if (y.l > ceiling || y.r < -Q / 2)
    return 8;
  y.r = min(y.r, ceiling);
  y.l = max(y.l, -Q / 2);
  I j = y - half;
  I p = dot(a, d) + half * j, q = half * y + quarter;
  if (p.l > Q || p.r < -Q || u.r < -Q)
    return 9;
  p.l = max(p.l, -Q);
  p.r = min(p.r, Q);
  u.l = max(u.l, -Q);
  I det = (three * three - u * u) * (one - j * j) + (u * p * q) * val(2 * Q) -
          three * (p * p + q * q);
  if (!holds(det))
    return 10;
  return 0;
}
L counts[11] = {};
int depth = 0;
void sweep(array<I, 3> a, int n) {
  int k = test(a);
  counts[k]++;
  depth = max(depth, n);
  if (k)
    return;
  if (n >= 64) {
    for (auto x : a)
      printf("%lld..%lld ", x.l, x.r);
    printf(" fail\n");
    exit(1);
  }
  int i = n % 3;
  I u = a[i];
  L m = (u.l + u.r) / 2;
  a[i] = {u.l, m};
  sweep(a, n + 1);
  a[i] = {m, u.r};
  sweep(a, n + 1);
}
void run(int start, int step) {
  rot = start;
  delta = step;
  depth = 0;
  fill_n(counts, 11, 0);
  I u = {0, Q};
  sweep({u, u, u}, 0);
  L leaves = 0;
  for (int j = 1; j <= 10; j++)
    leaves += counts[j];
  assert(leaves == counts[0] + 1);
  printf("(%d,%d) %lld splits, maximum depth %d\n", rot, delta, counts[0],
         depth);
}
int main() {
  run(-2, 0);
  run(-1, 0);
  for (int step : {-1, 1})
    for (int start = 0; start < 3; start++)
      if (step != -1 || start != 0)
        run(start, step);
  run(-3, 0);
  run(-4, 0);
}
