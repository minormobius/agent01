// Integer certificate for forced.md, five.md, ends.md, fifth.md and turn.md. Use C++17 with signed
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
#include <cstring>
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
  // Repair a guess rounded up at a near-square before checking it.
  if (p * p > n * Q)
    --p;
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

// Speeds bounded by eps/Q. Modes -5 and -6 allow small projections.
// Each of the three chosen values gives exact eps^2 and 2.1 eps on the grid.
L eps;
L sq() { return eps * eps / Q; }
L opposite() { return 21 * eps / 10; }
I band(L t) { return {-t, t}; }

// Unit r with b.r=1/2 and v.r=-1/2+e, |e|<=cap/Q.
// Keep both signs, including a possible repeated root.
bool ray(V b, V v, I z, int sign, V &r, L cap) {
  assert(z.l >= -9 * Q / 10 && z.r <= Q / 2 + cap);
  I e = band(cap), scale = inv(one + z);
  I t = half - z;
  V center = (b - v) * half;
  if (cap) {
    t = t + e - e * e * scale;
    center = center + (v - b * z) * (e * scale);
  }
  t = t * scale;
  if (t.r < 0)
    return false;
  I f = {down(max(0LL, t.l)), down(t.r) + 1};
  r = (center + cross(b, v) * (sign < 0 ? -f : f)) * inv(one - z);
  return unit(r);
}

// One end of E W E W E, with shared child ray R at the middle E.
// The second call sees the same middle star in reverse.
// The first call always bounds the preceding W (at K).
// Mode -6 bounds both flanking W tips. The second call also
// allows the opposite-child error at the middle E.
bool end_possible(V A, V B, V C, V K, V pa, V pc, V R, I z, bool reverse,
                  bool bounded) {
  V v = K - A, b = B - A, l = C - B;
  if (bounded)
    z.l = max(z.l, -Q / 4 - 2 * eps - 6 * sq());
  L cap = bounded ? 11 * sq() : opposite();
  z.r = min(z.r, Q / 2 + cap);
  if (z.l > z.r)
    return false;
  if (reverse && eps)
    for (auto &a : R)
      a = a + band(opposite());
  V y = l + R;
  if (!unit(y) || dot(y, b).r < Q / 4 - 2 * eps - 4 * sq())
    return false;
  for (int sign : {-1, 1}) {
    V u;
    if (!ray(b, v, z, sign, u, cap))
      continue;
    V x = u - b;
    if (!unit(x) || !holds(dot(x, y), -half + band(7 * sq())) ||
        dot(x, l).l > -Q / 4 + 2 * eps + 4 * sq())
      continue;
    V ub = cross(x, y);
    if (!unit(ub))
      continue;
    if (dot(ub, cross(l, pc - B)).r < -2 * eps ||
        dot(ub, cross(pc - B, pa - B)).r < -2 * eps ||
        dot(ub, cross(pa - B, A - B)).r < -2 * eps)
      continue;
    if (bounded) {
      V ua = cross(u, v);
      if (!unit(ua))
        continue;
      if (dot(ua, cross(b, pa - A)).r < -2 * eps ||
          dot(ua, cross(pa - A, v)).r < -2 * eps)
        continue;
      // The separation below ensures |ua.b| > 2 eps/Q, with
      // sign -sign. Compare the directions on the common edge.
      I p = dot(ub, b);
      if (z.r < Q / 2 - 24 * sq() &&
          ((sign == -1 && p.r < -2 * eps) || (sign == 1 && p.l > 2 * eps)))
        continue;
    }
    return true;
  }
  return false;
}

// At C, check successive oriented faces starting at the ray to Y.
// The link closes across one or two more inactive children.
template <size_t N> bool faces(V m, const V (&link)[N]) {
  for (size_t i = 1; i < N; i++)
    if (dot(m, cross(link[i - 1], link[i])).r < 0)
      return false;
  return true;
}

// A whole first rim with quiet children (strip_mode.md). The first
// two rims of the limiting *shape* repeat. No velocity repeats here.
int uniform_rim(const V W[3], const V E[3], const I angles[3]) {
  V u[3][2];
  bool ok[3][2];
  for (int i = 0; i < 3; i++) {
    I z = angles[i];
    z.r = min(z.r, Q / 2);
    if (z.l > z.r)
      return 3;
    for (int j = 0; j < 2; j++)
      ok[i][j] = ray(W[i] - E[i], W[(i + 2) % 3] - E[i], z, 2 * j - 1,
                     u[i][j], 0);
  }
  for (int mask = 0; mask < 8; mask++) {
    // At E[i] the extreme quiet rays are u[i] toward W[i] and
    // -u[i] toward W[i-1]. At W[i] the extremes are x,y.
    bool viable = true;
    V N[3];
    for (int i = 0; i < 3; i++) {
      int k = (i + 1) % 3, a = (mask >> i) & 1, b = (mask >> k) & 1;
      if (!ok[i][a] || !ok[k][b]) {
        viable = false;
        break;
      }
      V x = E[i] - W[i] + u[i][a], y = E[k] - W[i] - u[k][b];
      if (!unit(x) || !unit(y) || !holds(dot(x, y), -half)) {
        viable = false;
        break;
      }
      V n = cross(x, y);
      V link[] = {y, E[k] - W[i], P[k] - W[i], P[i] - W[i], E[i] - W[i], x};
      if (!unit(n) || !faces(n, link)) {
        viable = false;
        break;
      }
      N[i] = n;
    }
    if (!viable)
      continue;
    // Products at adjacent W sites give weak signs at E. Inside the
    // open z range the two indicated signs violate U.(u cross r) >= 0.
    for (int i = 0; i < 3; i++) {
      int k = (i + 2) % 3, a = (mask >> i) & 1;
      if (angles[i].r >= Q / 2 || angles[i].l <= -Q / 4)
        continue;
      I r = dot(N[i], W[i] - E[i]), l = dot(N[k], W[k] - E[i]);
      if ((a && r.l > 0 && l.r < 0) || (!a && r.r < 0 && l.l > 0)) {
        viable = false;
        break;
      }
    }
    if (viable)
      return 0;
  }
  return 4;
}

// Mode -12 tests the uniform rim in strip_mode.md.
// Modes -9 and -8 test the last two cases in ends.md.
// The letter d is J-L. The four tips are A=W[2], B=E[2], C=W[1], L=E[1].
int last_child(int mode, V B, V C, V last, V a, V l, V d, I z) {
  V f = C - last;
  if (mode == -9) {
    // The only active child is the last one, on LJ.
    I j = dot(a, l);
    j.r = min(j.r, -Q / 4);
    if (j.l > j.r)
      return 7;
    if (j.l <= -9 * Q / 10)
      return 0; // subdivide rather than invert close to zero
    for (int sign : {-1, 1}) {
      V H;
      if (!ray(l, a, j, sign, H, 0))
        continue;
      V link[] = {a, B - C, P[2] - C, P[1] - C, l, H};
      if (!faces(cross(H, a), link))
        continue;
      V u = H - l;
      if (!unit(u))
        continue;
      V n = cross(u, d);
      V seq[] = {u, f, P[1] - last, d};
      if (faces(n, seq) || faces(n * val(-Q), seq))
        return 0;
    }
    return 8;
  }
  // Isolated child Z on CL, with lateral neighbors G and T inactive.
  assert(mode == -8);
  z.r = min(z.r, Q / 2);
  if (z.l > z.r)
    return 7;
  for (int sign : {-1, 1}) {
    V u;
    if (!ray(f, d, z, sign, u, 0))
      continue;
    V H = u - f, t = (u + d) * val(-Q);
    if (!unit(H) || !unit(t))
      continue;
    I j = dot(H, a);
    j.l = max(j.l, -Q / 2);
    j.r = min(j.r, Q / 4);
    if (j.l > j.r)
      continue;
    for (int k : {-1, 1}) {
      V g;
      if (!ray(H, a * val(-Q), -j, k, g, 0))
        continue;
      if (!holds(dot(t, g), z - half))
        continue;
      V link[] = {a, B - C, P[2] - C, P[1] - C, l, H, g};
      if (faces(cross(g, a), link))
        return 0;
    }
  }
  return 8;
}

// Tests -7, -6 and -5 allow nonzero speeds as in five.md.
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
  if (rot == -12)
    return uniform_rim(W, E, angles);
  if (rot == -11) {
    // turn.md. Three consecutive four-ray arcs at P, Q, R.
    V K = E[0], O = W[2], N = E[2], F = W[1], G = E[1];
    V v = W[0] - K, b = O - K, nt = N - O;
    V first = F + (F - G), l = first - N;
    if (!holds(dot(F - G, N - F), half) || !unit(l) || !unit(nt))
      return 3;
    I z = angles[0];
    z.l = max(z.l, -Q / 2);
    z.r = min(z.r, Q / 2);
    if (z.l > z.r)
      return 4;
    for (int p : {-1, 1}) {
      V u;
      if (!ray(b, v, z, p, u, 0))
        continue;
      V B = b - u, V0 = (v + u) * val(-Q); // O-P, T-P
      if (!unit(B) || !unit(V0))
        continue;
      for (int q : {-1, 1}) {
        V w;
        if (!ray(B, V0, -z, q, w, 0))
          continue;
        V C = B - w, V1 = (V0 + w) * val(-Q); // O-Q, X-Q
        if (!unit(C) || !unit(V1) || !holds(dot(nt, C + V1), -z))
          continue;
        for (int r : {-1, 1}) {
          V a;
          if (!ray(C, V1, z, r, a, 0))
            continue;
          V D = C - a, V2 = (V1 + a) * val(-Q); // O-R, Y-R
          if (!unit(D) || !unit(V2))
            continue;
          V m = nt + D; // N-R
          if (!unit(m) || !holds(dot(D, m), half) || !holds(dot(m, V2), -half))
            continue;
          V g = V2 * val(-Q) - m; // S-N
          if (!unit(g) || !holds(dot(g, l), -half))
            continue;
          for (int s : {-1, 1}) {
            V n;
            if (!ray(D, V2, -z, s, n, 0))
              continue;
            V dif = m - n;
            if (holds(dif[0]) && holds(dif[1]) && holds(dif[2]))
              return 0;
          }
        }
      }
    }
    return 5;
  }
  if (rot == -10) {
    // K = E[0], J = W[0], O = W[2], N = E[2] in fifth.md.
    // The surviving branch has (J-K).(O-K)=0 and (J-K).(N-O)=-1/2.
    if (!holds(angles[0]))
      return 3;
    return holds(dot(W[0] - E[0], E[2] - W[2]), -half) ? 0 : 4;
  }
  if (rot <= -4 && rot >= -6) {
    V K = W[0], A = E[0], B = W[2], C = E[2], D = W[1], F = E[1];
    I z = angles[2];
    z.r = min(z.r, Q / 2 + opposite());
    if (z.l > z.r)
      return 3;
    for (int sign : {-1, 1}) {
      V r;
      if (!ray(B - C, D - C, z, sign, r, opposite()))
        continue;
      if (end_possible(A, B, C, K, P[0], P[2], r, angles[0], false, true) &&
          end_possible(F, D, C, K, P[1], P[2], r * val(-Q), angles[1], true,
                       rot == -6))
        return 0;
    }
    return 4;
  }
  V v = W[2] - E[0], b = E[2] - W[2], r = W[1] - E[2], l = E[1] - W[1],
    d = W[0] - E[1];
  if (!unit(v) || !unit(b) || !unit(r) || !unit(l) || !unit(d))
    return 3;
  if (rot == -7) {
    // W E W between two slow E tips. Allow error t for each of
    // the three child ray pairs that would be opposite at zero.
    L t = opposite();
    if (!holds(dot(v, b), half + band(t)))
      return 4;
    V x = b - v;
    if (!holds(dot(x, r), half + band(2 * t)))
      return 5;
    L lower = 0;
    for (I h : x - r + l) {
      L dist = max({0LL, h.l, -h.r});
      if (dist > 3 * t)
        return 6;
      lower += dist * dist;
    }
    return lower > 9 * t * t ? 7 : 0;
  }
  if (!holds(dot(v, b), half))
    return 4;
  V x = b - v;
  if (!unit(x) || !holds(dot(x, r), half))
    return 5;
  V a = x - r;
  if (!unit(a))
    return 6;
  if (rot == -8 || rot == -9)
    return last_child(rot, E[2], W[1], E[1], a, l, d, angles[1]);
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
  eps = (start == -6 || start == -7) ? Q / 40 : start == -5 ? Q / 100 : 0;
  assert(eps * eps % Q == 0 && (21 * eps) % 10 == 0);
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
int main(int argc, char **argv) {
  if (argc == 2 && strcmp(argv[1], "--uniform") == 0) {
    run(-12, 0);
    return 0;
  }
  if (argc != 1)
    return 2;
  run(-2, 0);
  run(-1, 0);
  for (int step : {-1, 1})
    for (int start = 0; start < 3; start++)
      if (step != -1 || start != 0)
        run(start, step);
  run(-3, 0);
  run(-4, 0);
  run(-5, 0);
  run(-6, 0);
  run(-7, 0);
  run(-8, 0);
  run(-9, 0);
  run(-10, 0);
  run(-11, 0);
}
