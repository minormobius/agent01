// Interval proof for the last ordinary seven-star boxes. See star.md.
#include "wheel_interval.h"

#include <climits>
#include <cstdlib>
#include <cstring>
using namespace std;
constexpr L M = Q / 1000000;
constexpr I pi{3141592653589, 3141592653590};
const I pi2 = pi * half, H = root(point(3 * Q / 4)), diag = inv(H + H);
I pos(I a) { return {max(0LL, a.lo), max(0LL, a.hi)}; }
I sq(I a) {
  W l = W(a.lo) * a.lo, h = W(a.hi) * a.hi;
  assert(max(l, h) / Q < LLONG_MAX - 1);
  return {a.lo <= 0 && a.hi >= 0 ? 0 : L(min(l, h) / Q), L(max(l, h) / Q) + 1};
}
I cube(I a) { return sq(a) * a; }
L curt(L t) {
  assert(t >= 0 && t <= 2 * Q);
  L y = L(cbrt((long double)t * Q * Q));
  W v = W(t) * Q * Q;
  if (W(y) * y * y > v)
    --y;
  assert(W(y) * y * y <= v && W(y + 1) * (y + 1) * (y + 1) > v);
  return y;
}
I p19(I t) {
  t = pos(t);
  I c = {curt(t.lo), curt(t.hi) + 1};
  return t * root(t) * root(root(c));
}
I number(int v) { return point(v * (Q / 10000)); }
I rat(I x) { return (x - one) * inv(one + x); }
I sech(I x) { return (x + x) * inv(one + sq(x)); }
// a=abs(t)/min(g,1), r=min(g,1/g), h = -sign(t)*theta.
I score(I a, I r, I h, bool slow) {
  I b = root(r), d = root(b), r2 = sq(r), r4 = sq(r2), r6 = r4 * r2;
  I w = a * b;
  I P = number(9182) * rat(r) - number(482) * rat(r2) + number(313) * rat(r6) +
        a * (number(4732) * rat(b) - number(643) * rat(r2)) -
        number(4292) * sq(a) * rat(r6);
  I R = number(10686) * p19(w) - number(1436) * sq(sq(w)) - number(1648) * a -
        number(520) * cube(a) +
        (number(14783) * sech(r) * a +
         (number(11094) + number(4933) * sech(d)) * sq(a)) *
            inv(pi);
  I k = one + (slow ? P : -P) + h * R;
  if (slow)
    k.lo = min(k.lo, (d * k).lo);
  return k;
}
// For fast neighbors use rho=1/g. Each of N bins contains 32 closed
// subintervals.
constexpr int N = 2048;
// The separate round-five driver widens two height intervals and
// rechecks all dependent bounds, including the slow chord below.
#ifdef SEVEN_ROUND_FIVE
constexpr bool wider = true;
#else
constexpr bool wider = false;
#endif
constexpr I T[] = {{863000 * M, 884000 * M},
                   {(wider ? 681000 : 683000) * M, 697000 * M},
                   {250000 * M, (wider ? 266000 : 265000) * M}};
constexpr I A[] = {{700000 * M, 1100000 * M},
                   {240000 * M, 500000 * M},
                   {1400000 * M, 1740000 * M}};
struct GridRow {
  L v[2][2];
  void join(const GridRow &y) {
    for (int i : {0, 1})
      for (int j : {0, 1})
        v[i][j] = min(v[i][j], y.v[i][j]);
  }
};
GridRow table[3][2 * N + 1];
L mix(L f, L g, L a, L b) {
  assert(0 <= a && a <= b);
  return L((W(f) * (b - a) + W(g) * a) / b) - 1;
}
L lin(const GridRow &row, int i, I t, L h) {
  L out = 3 * Q;
  assert(T[i].lo <= t.lo && t.hi <= T[i].hi && h >= A[i].lo && h <= A[i].hi);
  for (int j : {0, 1}) {
    L lo = row.v[0][j], hi = row.v[1][j];
    L f = mix(lo, hi, (hi >= lo ? t.lo : t.hi) - T[i].lo, T[i].hi - T[i].lo);
    if (j == 0)
      out = f;
    else
      out = min(f, mix(out, f, h - A[i].lo, A[i].hi - A[i].lo));
  }
  // f'' in |t| <= 6. Linear interpolation error <= 6*width^2/8.
  return out - L((W(3) * (T[i].hi - T[i].lo) * (T[i].hi - T[i].lo)) / (4 * Q)) -
         1;
}
thread_local long long scans = 0;
// Ray 0 uses a binary tree of minima. Rays 1 and 2 use prefix minima
// to handle an arbitrary lower bound on speed. The two axes of GridRow
// store endpoint values for height magnitude and signed fold, respectively.
void init() {
  for (int i = 0; i < 3; i++) {
    for (int k = 0; k < N; k++) {
      GridRow y{};
      for (int a : {0, 1})
        for (int b : {0, 1}) {
          L low = 5 * Q;
          for (int j = 0; j < 32; j++) {
            I r{Q * (32 * k + j) / (32 * N),
                Q * (32 * k + j + 1) / (32 * N) + 1};
            low = min(low, score(point(a ? T[i].hi : T[i].lo), r,
                                 point(b ? A[i].hi : A[i].lo), false)
                               .lo);
          }
          y.v[a][b] = low;
        }
      if (i && k > 0)
        y.join(table[i][k - 1]);
      if (!i)
        table[0][N + k] = y;
      else
        table[i][k] = y;
    }
  }
  for (int k = N - 1; k; k--) {
    table[0][k] = table[0][2 * k];
    table[0][k].join(table[0][2 * k + 1]);
  }
}
// Extra direct bounds on slow and small rays.
long long directVisits = 0;
enum Charge { None, Height, Speed };
void simple(I t, I h, I r, I a, L goal, bool slow, Charge charge = None,
            int depth = 0) {
  // if slow, |t|=a*r. Otherwise |t|=a.
  if (slow) {
    I m = a * r;
    if (m.lo > t.hi || m.hi < t.lo)
      return;
  }
  ++directVisits;
  I s = score(a, r, h, slow);
  if (charge == Speed)
    s.lo -= (number(15500) * point(slow ? min(r.hi, Q / 50) : Q / 50)).hi;
  if (charge == Height) {
    L outside = min(t.hi, slow ? (a * r).hi : a.hi);
    s.lo -= 2 * outside;
  }
  if (s.lo >= goal)
    return;
  if (depth == 50) {
    printf("stuck %lld h%lld %lld : rho %lld %lld a %lld %lld goal %lld got "
           "%lld\n",
           t.lo, h.lo, h.hi, r.lo, r.hi, a.lo, a.hi, goal, s.lo);
    exit(1);
  }
  bool cut = (a.hi - a.lo) > (r.hi - r.lo);
  I w = cut ? a : r;
  L m = (w.lo + w.hi) / 2;
  for (I v : {I{w.lo, m}, I{m, w.hi}})
    simple(t, h, cut ? r : v, cut ? v : a, goal, slow, charge, depth + 1);
}
constexpr L slowL[] = {1960, 1230, 1150};
constexpr L slowR[] = {2510, wider ? 1480 : 1490, 1270};
void extra() {
  for (int j = 0; j < 3; j++) {
    simple(T[j], point(A[j].lo), {T[j].lo, Q}, {T[j].lo, Q},
           slowL[j] * (Q / 1000), true);
    simple(T[j], point(A[j].hi), {T[j].lo, Q}, {T[j].lo, Q},
           slowR[j] * (Q / 1000), true);
  }
  simple({0, Q / 32}, {-120000 * M, 120000 * M}, {0, Q}, {0, Q}, -45 * M, true,
         Speed);
  simple({0, Q / 32}, {-120000 * M, 120000 * M}, {0, Q}, {0, Q / 32}, -45 * M,
         false, Speed);
  // Rays 4 and 5 share the same bound.
  for (int i : {3, 4, 6}) {
    L th = (i == 3 ? 400 : i == 6 ? 1610 : 120) * Q / 1000;
    I t = {0, i == 6 ? 36 * Q / 1000 : Q / 32};
    I h = {-th, i == 6 ? 0 : th};
    simple(t, h, {0, Q}, t, i == 6 ? 570000 * M : -45 * M, false,
           i < 6 ? Height : None);
    if (i < 6)
      simple(t, h, {0, Q}, {0, Q}, i == 3 ? -2100 * M : -45 * M, true, Height);
    else {
      for (auto v : {array<L, 3>{80, 300, 35}, array<L, 3>{300, 498, 333},
                     array<L, 3>{498, 1000, 535}}) {
        simple(t, h, {v[0] * (Q / 1000), v[1] * (Q / 1000)}, {0, Q},
               v[2] * (Q / 1000), true);
      }
    }
  }
}
const L goal = Q * 476713 / 100000; // Then subtract .0021 + .000045 + .000045.
using Shape = array<I, 7>;
// Two half angles, then the alternating series through degree 21.
I atan1(I a) {
  assert(a.lo >= 0 && a.hi <= Q + 128);
  for (int i = 0; i < 2; i++)
    a = a * inv(one + root(one + sq(a)));
  assert(a.hi < Q / 5 && a.lo >= -256);
  I x = sq(a), p = zero;
  for (int k = 21; k >= 1; k -= 2)
    p = inv(point(k * Q)) - x * p;
  I v = point(4 * Q) * a * p;
  return {v.lo - 4, v.hi + 4};
}
I angle(L y, L x) {
  assert(y >= 0 && max(y, llabs(x)) >= Q / 32);
  if (x < 0)
    return pi - angle(y, -x);
  return y > x ? pi2 - atan1(pos(point(x) * inv(point(y))))
               : atan1(pos(point(y) * inv(point(x))));
}
I atan2i(I y, I x) {
  if (y.lo < 0) {
    if (y.hi <= 0)
      return -atan2i(-y, x);
    assert(x.lo > 0);
    return {-angle(-y.lo, x.lo).hi, angle(y.hi, x.lo).hi};
  }
  return {angle(x.hi >= 0 ? y.lo : y.hi, x.hi).lo,
          angle(x.lo >= 0 ? y.hi : y.lo, x.lo).hi};
}
// Sine through degree 17, cosine through degree 16, on [0,1.1].
I sin1(L h, bool cosine) {
  assert(h >= 0 && h <= 11 * Q / 10);
  I a = point(h), x = sq(a), p = one;
  for (L k = 16 + !cosine; k >= 2; k -= 2)
    p = one - x * inv(point((k - 1) * k * Q)) * p;
  if (!cosine)
    p = p * a;
  return {p.lo - 2, p.hi + 2};
}
L prices6[8][37], other6[37], mid6[37];
bool region = false;
constexpr L limit = 953000 * M;
struct Test {
  I t[3];
  L h[3];
  L ca, camin, sa, cb, m0, m1;
  L slow[3];
  L extra3;
  L fast(int i, L g) {
    int k = g <= Q ? N - 1 : min<L>(N - 1, W(N) * Q / g);
    return lin(table[i][k], i, t[i], h[i]);
  }
  L tail(int i, L g) {
    L w = fast(i, g);
    return g > Q ? w : min(slow[i], w);
  }
  bool prove(L y, L cost, int index, int l, int r) {
    scans++;
    L g = Q * N / r;
    L rr = max(0LL, (sq(point(g)) - sq(t[0])).lo);
    L x = (point(camin) * point(y) +
           point(sa) * root(pos(point(rr) - sq(point(y)))))
              .lo;
    // For nonnegative y normal signs also imply -x0 >= y/cos(angle).
    x = max(x, (point(y) * inv(point(ca))).lo);
    I b = point(m0 + x) * inv(point(cb));
    L g1 = root(sq(t[1]) + sq(b)).lo;
    L g2 = root(sq(t[2]) + sq(b + point(m1))).lo;
    L s =
        lin(table[0][index], 0, t[0], h[0]) + tail(1, g1) + tail(2, g2) + cost;
    if (s + extra3 > goal)
      return true;
    if (r - l == 1)
      return false;
    int mid = (l + r) / 2;
    return prove(y, cost, index * 2, l, mid) &&
           prove(y, cost, index * 2 + 1, mid, r);
  }
  bool check(const Shape &q, int heightBin) {
    if (region &&
        (q[1].lo - q[2].hi > limit || 5 * q[1].lo + q[6].lo > 5 * 699000 * M))
      return true;
    t[0] = q[0];
    t[1] = q[1];
    t[2] = -q[2];
    L low6 = 0;
    I J[7], S = pi + pi;
    for (int j = 0; j < 7; j++) {
      I a = q[j], b = q[(j + 1) % 7];
      I d = point(3 * Q / 4) - sq(a) - sq(b) + a * b;
      if (d.hi < 0)
        return true;
      J[j] = root(d);
      if (j < 6)
        S = S - atan2i(J[j], half - a * b);
    }
    if (S.hi < 0)
      return true;
    J[6].hi = min(J[6].hi, (root((one - sq(q[0])) * (one - sq(q[6]))) * S).hi);
    J[6].lo = max(J[6].lo, ((half - q[6] * q[0]) * S).lo);
    if (J[6].hi < J[6].lo)
      return true;
    for (int j = 0; j < 7; j++) {
      I f = atan2i(q[(j + 1) % 7] - q[j] * half, J[j]) +
            atan2i(q[(j + 6) % 7] - q[j] * half, J[(j + 6) % 7]);
      if (j < 3) {
        if (j != 2)
          f = -f;
        if (f.lo < A[j].lo || f.hi > A[j].hi)
          return false;
        h[j] = f.lo;
        // F is concave in D. The chord has positive slope.
        slow[j] = mix(slowL[j] * (Q / 1000), slowR[j] * (Q / 1000),
                      f.lo - A[j].lo, A[j].hi - A[j].lo);
      } else if (j == 6) {
        assert(f.lo >= 0);
        int band = clamp<L>((1610 * Q / 1000 - f.hi) / (Q / 100), 0, 7);
        low6 = prices6[band][heightBin];
        if (f.hi > 1610 * Q / 1000)
          return false;
      } else if (max(-f.lo, f.hi) > (j == 3 ? 400 : 120) * Q / 1000)
        return false;
    }
    ca = sin1(h[0], true).hi;
    camin = sin1(h[0], true).lo;
    sa = sin1(h[0], false).lo;
    cb = sin1(h[1], true).hi;
    m0 = ((t[0] + t[1]) * diag).lo;
    m1 = ((t[1] - t[2]) * diag).lo;
    L ybase = ((t[0] + q[6]) * diag).lo;
    L z0 = lin(table[0][1], 0, t[0], h[0]);
    L crude = min(z0, slow[0]) + tail(1, 0) + tail(2, 0);
    extra3 = 0;
    for (int i : {3, 4, 5})
      extra3 += 2 * max({0LL, q[i].lo, -q[i].hi});
    if (crude + extra3 + 535 * Q / 1000 <= goal)
      return false;
    // Upper bounds on X6 may be absolute or relative to t6. In the
    // latter case |Y6| has the same bound and forces motion at 5.
    struct Case {
      L absolute, relative, price;
    };
    const L charge5 = 2 * max({0LL, q[5].lo, -q[5].hi});
    for (Case v : {Case{498, 0, 3330}, Case{300, 0, 350},
                   Case{80, 0, mid6[heightBin]}, Case{40, 0, other6[heightBin]},
                   Case{0, 5000, low6 + 50}, Case{0, 2100, low6}}) {
      L y = ybase - v.absolute * Q / 1000;
      L score = v.price * (Q / 10000);
      if (v.relative) {
        y = ybase - (q[6].hi * v.relative + 9999) / 10000;
        L bySpeed = (number(15500) * (half - H * number(v.relative)) * q[6]).lo;
        score += max(0LL, bySpeed - charge5);
      }
      if (crude + extra3 + score > goal)
        continue;
      if (y < 0)
        return false;
      // g0<=1, same lower bound using only y.
      I b = (point(m0) + point(y) * inv(point(ca))) * inv(point(cb));
      if (slow[0] + extra3 + tail(1, root(sq(t[1]) + sq(b)).lo) +
              tail(2, root(sq(t[2]) + sq(b + point(m1))).lo) + score <=
          goal)
        return false;
      if (!prove(y, score, 1, 0, N))
        return false;
    }
    return true;
  }
};

thread_local long long nodes = 0, terminal = 0;
thread_local int deep = 0;
// Point evaluations only propose prices. Each must then hold on a
// whole closed box, including any limiting slow speeds.
void prices() {
  for (int j = 1; j <= 36; j++) {
    other6[j] =
        score(number(9000), point(j * Q / 900), number(-16100), true).lo /
            (Q / 10000) -
        15;
    mid6[j] =
        min(0LL,
            score(point(j * Q / 40), number(400), number(-16100), true).lo /
                (Q / 10000)) -
        20;
    simple({0, j * Q / 1000}, {-1610 * Q / 1000, 0}, {0, 40 * Q / 1000},
           {0, 900 * Q / 1000}, other6[j] * (Q / 10000), true);
    simple({0, j * Q / 1000}, {-1610 * Q / 1000, 0},
           {40 * Q / 1000, 80 * Q / 1000}, {0, Q}, mid6[j] * (Q / 10000), true);
    for (L b = 0; b < 8; b++) {
      prices6[b][j] = score(one, point(j * Q / 1000),
                            point(-(1610 - b * 10) * (Q / 1000)), true)
                              .lo /
                          (Q / 10000) -
                      3;
      for (L k : {0, 1})
        simple({0, j * Q / 1000}, {-(1610 - b * 10) * (Q / 1000), 0},
               {0, 40 * Q / 1000}, {0, Q - k * Q / 50},
               (prices6[b][j] + 50 * k) * (Q / 10000), true);
    }
  }
}
bool tree(Shape q, int d) {
  nodes++;
  deep = max(deep, d);
  int l = (q[6].hi + Q / 1000 - 1) / (Q / 1000);
  if (Test().check(q, max(l, 1))) {
    terminal++;
    return true;
  }
  int i = -1;
  L biggest = 0;
  int mul[] = {80, 40, 40, 2, 1, 1, 10};
  for (int j = 0; j < 7; j++) {
    L w = mul[j] * (q[j].hi - q[j].lo);
    if (w > biggest)
      biggest = w, i = j;
  }
  if (d >= 63 || i < 0 || q[i].hi - q[i].lo <= 1)
    return false;
  Shape p = q;
  p[i].hi = q[i].lo = (q[i].lo + q[i].hi) / 2;
  return tree(p, d + 1) && tree(q, d + 1);
}
// Divide the region into 256 closed boxes. Each word chooses the
// lower or upper half at eight successive cuts. The tables are read-only.
bool regionTree(Shape rootBox) {
  long long leaves = 0, work = 0;
  int depth = 0, passed = 0;
  const int axes[] = {0, 0, 2, 1, 0, 6, 2, 1};
#ifdef _OPENMP
#pragma omp parallel for schedule(dynamic) reduction(+ : leaves, work, passed) \
    reduction(max : depth)
#endif
  for (int word = 0; word < 256; word++) {
    Shape q = rootBox;
    for (int i = 0; i < 8; ++i) {
      I &x = q[axes[i]];
      L m = (x.lo + x.hi) / 2;
      if (word & (1 << i))
        x.lo = m;
      else
        x.hi = m;
    }
    nodes = terminal = scans = deep = 0;
    if (tree(q, 8)) {
      assert(nodes == 2 * terminal - 1);
      passed++;
      leaves += terminal;
      work += scans;
      depth = max(depth, deep);
    } else
      fprintf(stderr, "Unresolved in region part %d.\n", word);
  }
  if (passed != 256)
    return false;
  terminal = leaves;
  scans = work;
  deep = depth;
  return true;
}
#ifndef SEVEN_ROUND_FIVE
int main(int argc, char **argv) {
  assert(argc == 1 || (argc == 2 && strcmp(argv[1], "--region") == 0));
  region = argc == 2;
  // Root intervals must satisfy all domain restrictions used for the tables.
  extra();
  prices();
  init();
  printf("Direct bound visits %lld.\n", directVisits);
  assert(goal - 2190 * M + root(point(5 * Q)).lo - 7 * Q > 1007900000LL);
  assert(36 <= 2 * 20); // t6/2 <= .020
  assert(4 * (100 - 81) <= 81);
  assert(10000 * (2500 - 2401) <= 21 * 21 * 2401);
  int count;
  assert(scanf("%d", &count) == 1 && count > 0);
  if (region)
    assert(count == 1);
  for (int n = 0; n < count; n++) {
    Shape q;
    for (auto &v : q) {
      assert(scanf("%lld %lld", &v.lo, &v.hi) == 2);
      assert(v.lo >= -Q && v.lo <= v.hi && v.hi <= Q);
    }
    for (int j = 0; j < 3; j++) {
      I v = j == 2 ? -q[j] : q[j];
      assert(v.lo >= T[j].lo && v.hi <= T[j].hi);
    }
    for (int j : {3, 4, 5})
      assert(q[j].lo >= -Q / 32 && q[j].hi <= Q / 32);
    assert(q[6].lo >= 0 && q[6].hi <= 36 * Q / 1000);
    // The archive checks cover each input in full. Only the explicit
    // --region replay clips the box to the two stated inequalities.
    if (!region) {
      assert(q[1].hi - q[2].lo <= limit);
      assert(5 * q[1].hi + q[6].hi <= 5 * 699000 * M);
    }
    if (!(region ? regionTree(q) : tree(q, 0))) {
      fprintf(stderr, "Unresolved at box %d.\n", n + 1);
      return 1;
    }
  }
  char c;
  assert(scanf(" %c", &c) == EOF && !ferror(stdin));

  if (!region)
    assert(nodes == 2 * terminal - count);
  printf("%d inputs passed, %lld leaves, depth %d, %lld speed nodes.\n", count,
         terminal, deep, scans);
}
#endif
