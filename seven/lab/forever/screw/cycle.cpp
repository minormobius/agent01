// Certificate for cycle.md. Compile with assertions and signed overflow checks.
// The stage numbers follow the order of the replay in that note.
#include "wheel_interval.h"
#include <cstdlib>

// The slope bands and the elementary crossing predicate use the conventions
// of eleven.cpp. No search output or floating point input is read.
struct Band {
  int a, b, lo, hi;
};
constexpr Band bands[] = {
    {-190, -100, 10, 91}, {-100, -50, 3, 115}, {-50, 10, -4, 156},
    {10, 40, -8, 190},    {40, 90, -12, 222},  {90, 130, 0, 225},
    {130, 180, 36, 230},  {180, 220, 84, 235}, {220, 251, 114, 241}};
I sq(I t) {
  I r = t * t;
  if (t.lo <= 0 && t.hi >= 0)
    r.lo = 0;
  return r;
}
I sinT(I t) { return t * inv(root(one + sq(t))); }
int sign(I a) { return (a.lo > 0) - (a.hi < 0); }
// D and E strictly straddle ABC. The line must meet the open
// triangle, certified by three nonzero barycentric numerators.
bool hit(V D, V E, V A, V B, V C) {
  V n = cross(B - A, C - A);
  int i = sign(dot(D - A, n));
  if (!i || i != -sign(dot(E - A, n)))
    return false;
  V e = E - D;
  int j = sign(dot(cross(A - D, B - D), e));
  return j && j == sign(dot(cross(B - D, C - D), e)) &&
         j == sign(dot(cross(C - D, A - D), e));
}

static_assert(Q % 1000 == 0);
const I rad = root(one - half * half);
I c(int v) { return point(v * (Q / 1000)); }
I en(int a, int b) { return {c(a).lo, c(b).hi}; }

// 1. At a short fan, prove the lower bound on the amount of motion
// along the parent ray. Both axes are measured at the first child.
struct Limit {
  int end, amount;
};
constexpr Limit limits[] = {{-200, 1120}, {-150, 830}, {-100, 640}, {-50, 530},
                            {0, 460},     {120, 450},  {250, 420}};
int cl(I r) {
  for (auto entry : limits)
    if (r.hi <= c(entry.end).hi)
      return entry.amount;
  std::abort();
}
int wcnt = 0, wdepth = 0;
bool bound(I z, int a) {
  V u[3], x[3];
  u[0] = {z, root(one - sq(z)), zero};
  x[0] = {one, zero, zero};
  for (int j = 0; j < 2; j++) {
    I t = j % 2 ? -z : z;
    V e = ((x[j] - u[j]) * half +
           cross(x[j], u[j]) * root((half - t) * inv(one + t))) *
          inv(one - t);
    u[j + 1] = clip(u[j] + e);
    x[j + 1] = clip(e - x[j]);
  }
  // Two parent normals, two end normals and four normals at the pin.
  Row r[9];
  int m = 0;
  for (int j = 0; j < 2; j++)
    r[m++] = {cross(u[j], u[j + 1]), zero};
  V B = {zero, zero, zero};
  for (int j = 0; j < 2; j++) {
    I t = j % 2 ? -z : z;
    V v = u[j] - x[j] * t, w = cross(x[j], u[j]);
    V fan[] = {x[j], u[j + 1] - u[j], -u[j], u[(j + 2) % 3] - u[j], -x[j]};
    for (int k = 0; k < (j == 0 ? 2 : 4); k++) {
      V n = cross(fan[k], fan[k + 1]);
      I h = dot(n, w);
      r[m++] = {u[j] * dot(n, v) + B * h, j % 2 ? -h : h};
    }
    if (j == 1)
      break;
    I f = root((half - z) * (one + z));
    B = (u[j] + u[j + 1]) * ((one + t) * half * inv(f));
  }
  assert(m == 8);
  // Adjoin the opposite inequality. A strictly positive dependence
  // among five rows of rank four leaves only the zero motion.
  r[8] = {u[0], -c(a)};
  for (int i : {3, 4, 5, 6})
    for (int j = i + 1; j < 8; j++) {
      int s[] = {0, 1, i, j, 8};
      bool pos = true, neg = true;
      for (int k = 0; k < 5 && (pos || neg); k++) {
        I v = det(r[s[k]], r[s[(k + 1) % 5]], r[s[(k + 2) % 5]],
                  r[s[(k + 3) % 5]]);
        pos &= v.lo > 0;
        neg &= v.hi < 0;
      }
      if (pos || neg)
        return true;
    }
  return false;
}
void coverW(I z, int a, int d = 0) {
  wdepth = max(wdepth, d);
  if (z.hi - z.lo < Q / 200 && bound(z, a)) {
    wcnt++;
    return;
  }
  if (d > 28) {
    printf("W fail %d %.9f ", a, z.lo / double(Q));
    exit(1);
  }
  L m = (z.lo + z.hi) / 2;
  coverW({z.lo, m}, a, d + 1);
  coverW({m, z.hi}, a, d + 1);
}

// 2. Read the long fan from either end. The origin for A,B,C,W is P.
// The ray u goes from the parent to P. The reverse quiet ray at C is -x3.
struct Frame {
  I H, d, K;
  V u, A, B, C, W, e, x3;
  Frame(I z) {
    H = root(one - sq(z));
    d = root((half * half - sq(z)) * inv(one - sq(z)));
    u = {z, H, zero};
    A = V{half, -(one + z) * half * inv(H), root((half - z) * inv(one - z))};
    e = {-half - d, ((d - half) + z * (d + half)) * inv(H),
         z * root((half + z) * inv(one + z)) * inv(one - z)};
    B = A + e;
    K = sq(z) * point(3 * Q) * inv(one - sq(z)) * inv(one + d + d);
    C = e * K;
    W = V{one, zero, zero} + e * point(2 * Q);
    x3 = C - W;
  }
};
// Both half-circles, with the parameter a in [-1,1].
pair<I, I> circle(I a, int s) {
  auto x = [](I h) { return (h + h) * inv(one + sq(h)); };
  auto y = [](I h) { return (sq(h) - one) * inv(one + sq(h)); };
  I xx = {x(point(a.lo)).lo, x(point(a.hi)).hi};
  I yy = {y(point(a.lo <= 0 && a.hi >= 0 ? 0 : min(abs(a.lo), abs(a.hi)))).lo,
          y(point(max(abs(a.lo), abs(a.hi)))).hi};
  if (s)
    return {-xx, -yy};
  return {xx, yy};
}
I tri(V a, V b, V d) { return dot(a, cross(b, d)); }
bool straddles(V B, V C, V W0, V R, V D, V e, I z) {
  // WB versus RPD or RD versus BCW. The missing barycentric
  // numerators are opposites. Even a zero forces contact in all
  // sufficiently close patches because the other tests are strict.
  I bw = tri(B, W0, R), dw = tri(B, W0, D), rb = tri(B, R, D),
    rw = tri(W0, R, D);
  if (rb.lo > 0 && rw.hi < 0 && bw.hi < 0 && dw.lo > 0) {
    if (tri(R - B, C - B, W0 - B).lo > 0 && tri(D - B, C - B, W0 - B).hi < 0 &&
        tri(D - R, B - R, C - R).hi < 0 && tri(D - R, C - R, W0 - R).hi < 0)
      return true;
  }
  // BC versus RPD. Remove the common positive factor K in C=K*e
  // from the three tests that carry it. Do not cancel at z=0.
  if (sign(z) && rb.lo > 0 && tri(e, R, D).hi < 0 && tri(B, e, R).hi < 0 &&
      tri(B, e, D).lo > 0 && tri(D - R, B - R, C - R).hi < 0)
    return true;
  return false;
}
// The short parent R is on a circle about the edge PL.
int testP(I z, I t, I a, int s) {
  auto [ca, sa] = circle(a, s);
  I H = root(one - sq(z));
  I co = inv(root(one + sq(t)));
  I si = {sinT(point(t.lo)).lo, sinT(point(t.hi)).hi};
  auto T = [&](V v) -> V {
    return {v[0], si * v[1] - co * v[2], -si * v[2] - co * v[1]};
  };
  V O = {zero, zero, zero}, Z = {-half, rad, zero};
  V L = T({-z, -H, zero});
  V R = T({-z * half + rad * H * ca, -H * half - rad * z * ca, rad * sa});
  if (cross(R, L)[2].hi < 0)
    return 1;
  I r = -dot(Z, R);
  r.lo = max(r.lo, -Q / 4);
  r.hi = min(r.hi, Q / 4);
  if (r.lo > r.hi)
    return 2;
  I p = -R[2], b = cross(R, Z)[2];
  // A box only passes if both choices for the first short edge fail.
  int fail = 3;
  for (int j : {1, -1}) {
    I q = j > 0 ? p : -p;
    if (q.lo > 0 || (q - c(cl(r)) * b).lo > 0)
      continue;
    I f = root((half - r) * (one + r));
    if ((r * f * q + (one + r) * half * b).lo > 0 ||
        (f * q + (one + r) * half * b).lo > 0) {
      fail = max(fail, 4);
      continue;
    }
    V D = ((Z + R) * half +
           cross(R, Z) * (j > 0 ? f * inv(one + r) : -f * inv(one + r))) *
          inv(one - r);
    if (cross(Z, D)[2].hi < 0 || cross(D, R)[2].hi < 0) {
      fail = max(fail, 5);
      continue;
    }
    Frame g(z);
    V B = T(g.B), C = T(g.C), W0 = T(g.W);
    if (straddles(B, C, W0, R, D, T(g.e), z) || hit(W0, B, R, O, D) ||
        hit(R, D, B, C, W0) || hit(B, C, R, O, D) || hit(C, L, R, O, D)) {
      fail = 6;
      continue;
    }
    return 0;
  }
  return fail;
}
using Bx = array<I, 3>;
long long cntP[7] = {};
int depthP = 0;
void search(Bx b, int s, int depth) {
  depthP = max(depthP, depth);
  auto [z, t, a] = b;
  int j = testP(z, t, a, s);
  cntP[j]++;
  if (j)
    return;
  if (depth >= 43) {
    printf("FAIL P %d ", s);
    for (I v : b)
      printf("%.9f:%.9f ", v.lo / double(Q), v.hi / double(Q));
    printf(" after %lld\n", cntP[0]);
    exit(1);
  }
  // Split choices affect runtime only. Recurse on both closed halves.
  L best = -1;
  int ix = -1;
  for (int k = 0; k < 3; k++) {
    L w = b[k].hi - b[k].lo;
    if (k == 1)
      w = W(w) * Q / (Q + sq(t).lo);
    if (k == 2)
      w = 2 * W(w) * Q / (Q + sq(a).lo);
    if (w > best)
      best = w, ix = k;
  }
  L mid = (b[ix].lo + b[ix].hi) / 2;
  assert(mid > b[ix].lo && mid < b[ix].hi);
  Bx h = b;
  b[ix].hi = mid;
  h[ix].lo = mid;
  search(b, s, depth + 1);
  search(h, s, depth + 1);
}

// Units of 1/1000. In the last three bands also restrict the circle
// parameter of every survivor to the window, on half-circle 0.
constexpr int small[] = {640, 640, 900, 900, 1130, 1320, 1500, 1560, 1560};
const I window = en(-520, 150);

// 3. Compare the two ends of one long fan. A strict positive
// combination of face normals bounds the weighted mean slope.
int testE(I z, I a, I b, int cut, bool low) {
  Frame f(z);
  V u = f.u, v = u + f.A, w = u + f.B, y = u + f.C;
  V n0 = cross(u, v), n1 = cross(v, w), n2 = cross(w, y);
  I aa = (one + z) * half * inv(root((half - z) * (one + z)));
  I bb = (one - z) * half * inv(root((half + z) * (one - z)));
  V obj = (u + y) * (aa - c(cut)) + (v + w) * (aa - bb);
  auto enough = [&](V r, V s, V d) {
    int l = sign(tri(r, s, d));
    return l && sign(tri(obj, s, d)) == l && sign(tri(r, obj, d)) == l &&
           sign(tri(r, s, obj)) == l;
  };
  if (low)
    return enough(n0, n1, n2) ? 1 : 0;
  const V X = {one, zero, zero};
  auto [ac, as] = circle(a, 0);
  auto [bc, bs] = circle(b, 0);
  V M = ((X - u * z) * ac + cross(X, u) * as) * (rad * inv(f.H)) + u * half;
  V N = ((-f.x3 - y * z) * bc + cross(f.x3, y) * bs) * (rad * inv(f.H)) +
        y * half;
  if ((dot(M, N) - c(875)).lo > 0)
    return 2;
  // Nonadjacent arcs of the parent link must not cross.
  int left = sign(tri(u, M, f.e)), right = sign(tri(y, N, -f.e));
  if (left && left == -sign(tri(u, M, N)) && right &&
      right == -sign(tri(y, N, M)))
    return 3;
  V n3 = cross(M, u), n4 = cross(y, N);
  V list[] = {n0, n1, n2, n3, n4};
  for (int i = 0; i < 5; i++)
    for (int j = i + 1; j < 5; j++)
      for (int k = j + 1; k < 5; k++)
        if (enough(list[i], list[j], list[k]))
          return 4;
  return 0;
}
long long cntE[5] = {};
int depE = 0;
void Es(Bx b, int index, int depth = 0) {
  depE = max(depE, depth);
  auto [z, a, v] = b;
  int j = testE(z, a, v, small[index], index < 6);
  cntE[j]++;
  if (j)
    return;
  if (depth >= 48) {
    printf("FAIL E ");
    for (I v : b)
      printf("%.9f:%.9f ", v.lo / double(Q), v.hi / double(Q));
    printf(" after %lld\n", cntE[0]);
    exit(1);
  }
  L best = -1;
  int ix = -1;
  for (int k = 0; k < 3; k++) {
    L w = b[k].hi - b[k].lo;
    if (!k)
      w *= 4;
    else if (index < 6)
      continue;
    if (w > best)
      best = w, ix = k;
  }
  L mid = (b[ix].lo + b[ix].hi) / 2;
  assert(mid > b[ix].lo && mid < b[ix].hi);
  Bx h = b;
  b[ix].hi = mid;
  h[ix].lo = mid;
  Es(b, index, depth + 1);
  Es(h, index, depth + 1);
}

int main() {
  int previous = -250, amount = 2000;
  for (auto l : limits) {
    assert(l.end > previous && l.amount > 0 && l.amount <= amount);
    I r = en(previous, l.end);
    assert(cl(r) == l.amount);
    coverW(r, l.amount);
    // For opposite branch signs 2 f/(1+r) is at least the chosen constant.
    I a = c(l.amount);
    assert(((half - r) * point(4 * Q) - a * a * (one + r)).lo > 0);
    previous = l.end;
    amount = l.amount;
  }
  assert(previous == 250);
  printf("Short fan: %d leaves, depth %d.\n", wcnt, wdepth);
  previous = -190;
  for (int i = 0; i < 9; i++) {
    auto v = bands[i];
    assert(v.a == previous && v.a < v.b && v.lo * 10 < small[i] &&
           small[i] <= v.hi * 10);
    previous = v.b;
    I z = en(v.a, v.b), t = en(v.lo * 10, v.hi * 10);
    if (i < 6)
      t.hi = c(small[i]).hi;
    search({z, t, en(-1000, 1000)}, 1, 0);
    search({z, t, {-Q, window.lo}}, 0, 0);
    search({z, t, {window.hi, Q}}, 0, 0);
    t.hi = c(small[i]).hi;
    search({z, t, window}, 0, 0);
    Es({z, window, window}, i);
  }
  assert(previous == 251);
  long long np = 0, ne = 0;
  for (int k = 1; k < 7; k++)
    np += cntP[k];
  for (int k = 1; k < 5; k++)
    ne += cntE[k];
  assert(np == cntP[0] + 36 && ne == cntE[0] + 9);
  printf("Junction: %lld leaves, depth %d.\n", np, depthP);
  printf("Long fan: %lld leaves, depth %d.\n", ne, depE);
  printf("  inner products %lld, arc crossings %lld, slope bounds %lld.\n",
         cntE[2], cntE[3], cntE[1] + cntE[4]);
}
