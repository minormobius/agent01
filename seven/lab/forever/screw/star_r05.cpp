// Interval replay of the three families outside the first region.
// See star_r05.md for the support estimates and notation.
#define SEVEN_ROUND_FIVE
#include "star.cpp"
#include <vector>

bool inside(I x, I parent) { return parent.lo <= x.lo && x.hi <= parent.hi; }

constexpr L unit = Q / 1000;
I milli(int a, int b) { return I{a * unit, b * unit}; }
I fold(const Shape &q, const Shape &J, int i) {
  return atan2i(q[(i + 1) % 7] - q[i] * half, J[i]) +
         atan2i(q[(i + 6) % 7] - q[i] * half, J[(i + 6) % 7]);
}
// J6 is small in both families. For the twins, also tighten J2 by
// subtracting each possible longitude from their remaining sum.
bool geometry(const Shape &q, Shape &J, Shape &ang, int skip) {
  I z = pi + pi;
  for (int i = 0; i < 7; i++) {
    I a = q[i], b = q[(i + 1) % 7];
    I d = point(3 * Q / 4) - sq(a) - sq(b) + a * b;
    if (d.hi < 0)
      return false;
    J[i] = root(d);
    if (i != 6 && i != skip)
      z = z - atan2i(J[i], half - a * b);
  }
  if (z.hi < 0)
    return false;
  for (int i : {6, skip}) {
    if (i < 0)
      continue;
    I a = q[i], b = q[(i + 1) % 7];
    I w = z;
    if (skip >= 0) {
      int j = i == 6 ? skip : 6;
      w = w - atan2i(J[j], half - q[j] * q[(j + 1) % 7]);
    }
    if (w.hi < 0)
      return false;
    I den = half - a * b;
    assert(den.lo > 0);
    J[i].hi = min(J[i].hi, (root((one - sq(a)) * (one - sq(b))) * w).hi);
    J[i].lo = max(J[i].lo, (den * w).lo);
    if (J[i].lo > J[i].hi)
      return false;
  }
  for (int i = 0; i < 7; i++)
    ang[i] = fold(q, J, i);
  return true;
}
enum Cost { TwinTip, RightTip, Inclined, NearRest };
// Prove just the lower endpoint. On these slow ranges |t|=ar.
L adjustedCost(I a, I r, I f, Cost type) {
  I s = score(a, r, f, true);
  I p = r * root(pos(one - sq(a))), t = a * r;
  if (type == TwinTip) {
    // F_tip + F_next >= -.178 - .87 t + .65 p - .000045
    I forced = pos(half * t - H * p);
    s = s + number(15500) * point(min(20 * unit, forced.lo)) +
        number(8700) * t - number(6500) * p;
  }
  if (type == RightTip)
    s = s + number(19500) * pos(half * t - H * p) + number(16000) * t;
  if (type == Inclined)
    s = s - number(31500) * (t - point(226560 * M)) -
        number(3800) * (f - number(8400));
  if (type == NearRest)
    s = s - number(19500) * point(min(5 * unit, r.hi));
  return s.lo;
}
long long sub = 0;
void check_cost(I t, I angle, I r, I a, L goal, Cost type, int depth = 0) {
  I ar = a * r;
  if (ar.hi < t.lo || ar.lo > t.hi)
    return;
  sub++;
  I f = angle;
  if (type == TwinTip)
    f.lo = max(f.lo, (-pi2 + diag * ar).lo);
  if (adjustedCost(a, r, f, type) >= goal)
    return;
  if (depth >= 52) {
    fprintf(stderr, "fail price %d %.8f a %.9f r %.9f th %.7f t %.8f\n", type,
            goal / 1e12, a.lo / 1e12, r.lo / 1e12, f.lo / 1e12, ar.lo / 1e12);
    exit(1);
  }
  bool cut = a.hi - a.lo > r.hi - r.lo;
  I k = cut ? a : r;
  L m = (k.lo + k.hi) / 2;
  for (I v : {I{k.lo, m}, I{m, k.hi}})
    check_cost(t, angle, cut ? r : v, cut ? v : a, goal, type, depth + 1);
}

namespace twins {

const I outer = milli(870, 890), middle = {562500 * M, 580000 * M},
        tip = milli(10, 63), Beta = milli(1170, 1350),
        theta = milli(1900, 2040);
constexpr int speeds[][2] = {
    {200, 159},   {250, 225},   {300, 286},   {350, 344},   {400, 398},
    {450, 450},   {500, 500},   {550, 549},   {600, 596},   {650, 641},
    {700, 686},   {750, 730},   {800, 773},   {850, 816},   {900, 858},
    {1000, 939},  {1100, 988},  {1200, 1033}, {1300, 1072}, {1450, 1124},
    {1600, 1169}, {1800, 1221}, {2100, 1286}, {2500, 1356}, {3200, 1448},
    {4000, 1522}, {6000, 1635}, {10000, 1710}};
constexpr int slow1[] = {-1650, -1580, -1410, -1260, -1130,
                         -1010, -900,  -800,  -710};
void prices70() {
  for (auto v : speeds) {
    L g = v[0] * unit;
    if (g < Q)
      simple(tip, {-pi2.hi, 0}, {g, Q}, {0, Q}, v[1] * unit, true);
    else
      simple(tip, {-pi2.hi, 0}, {0, L(W(Q) * Q / g) + 1}, tip, v[1] * unit,
             false);
  }
  for (int j = 0; j < 9; j++)
    simple(middle, -theta, {j ? (550 + 50 * j) * unit : middle.lo, Q},
           {middle.lo, Q}, slow1[j] * unit, true);
  simple(outer, Beta, {outer.lo, Q}, {outer.lo, Q}, 2550 * unit, true);
  simple(milli(0, 32), milli(-120, 120), {0, Q}, {0, Q}, -45 * M, true, Speed);
  simple(milli(0, 32), milli(-120, 120), {0, Q}, milli(0, 32), -45 * M, false,
         Speed);
  check_cost(tip, {-pi2.hi, 0}, milli(10, 200), milli(50, 1000), -178 * unit,
             TwinTip);
}
GridRow rt[2][N];
I dom[2] = {outer, middle}, rng[2] = {Beta, -theta};
// Suffix minima for an upper speed bound on an outer ray,
// prefix minima for a lower speed bound on the middle ray.
void build() {
  for (int i = 0; i < 2; i++)
    for (int j = 0; j < N; j++) {
      int k = i ? j : N - 1 - j;
      GridRow &row = rt[i][k];
      for (int a : {0, 1})
        for (int b : {0, 1}) {
          L v = 5 * Q;
          for (int m = 0; m < 32; m++) {
            I r{Q * (k * 32 + m) / (N * 32),
                Q * (k * 32 + m + 1) / (N * 32) + 1};
            v = min(v, score(point(a ? dom[i].hi : dom[i].lo), r,
                             point(b ? rng[i].hi : rng[i].lo), false)
                           .lo);
          }
          row.v[a][b] = v;
        }
      if (j)
        row.join(rt[i][i ? k - 1 : k + 1]);
    }
}
L lookup(int i, L g, I t, I d) {
  assert(t.lo >= dom[i].lo && t.hi <= dom[i].hi && d.lo >= rng[i].lo &&
         d.hi <= rng[i].hi);
  int k = g <= Q ? N - 1 : min<L>(N - 1, W(N) * Q / g);
  L x[2];
  for (int j : {0, 1}) {
    L a = rt[i][k].v[0][j], b = rt[i][k].v[1][j];
    x[j] = mix(a, b, (a < b ? t.lo : t.hi) - dom[i].lo, dom[i].hi - dom[i].lo);
  }
  L v = mix(x[0], x[1], (x[0] < x[1] ? d.lo : d.hi) - rng[i].lo,
            rng[i].hi - rng[i].lo);
  // Fast costs have second height derivative <= 8 on either table.
  // Width <= .020. Bound the error of the chord by .0004.
  v -= 400 * M;
  if (!i)
    return min(v, 2550 * unit);
  if (g <= Q)
    v = min(v, slow1[clamp<L>((g / unit - 550) / 50, 0, 8)] * unit);
  return v;
}
// An open-ended last bin has no upper speed constraint. Use all
// reciprocal bins, including the limit at zero.
constexpr L inf = 10000 * Q;
static_assert(inf > N * Q);
// hi bounds the component of V1 toward this side. Use w to bound
// minus the inward component of the outer ray, and y to bound the
// component toward the tip. need is then forced on the tip.
struct Side {
  I t, d, tipT, m, b;
  L c, sinLo;
  Side(I T, I D, I U, I center)
      : t(T), d(D), tipT(U), m((T + center) * diag), b((T + U) * diag) {
    c = sin1(pi2.hi - d.lo, false).hi;
    sinLo = sin1(pi2.hi - d.lo, true).lo;
  }
  L price(L hi, bool small) {
    L w = hi - m.lo;
    L z = max(w, m.hi);
    L y = w >= 0 ? (point(c) * point(w)).hi : (point(w) * inv(point(c))).hi;
    L need = max(0LL, b.lo - y);
    auto outerPrice = [&](L cap) {
      L g = inf;
      if (hi < inf && cap < inf) {
        L e = max(0LL, (point(c) * point(max(0LL, w))).hi - b.lo + cap);
        g = root(sq(t) + sq(point(z)) + sq(point(e) * inv(point(sinLo)))).hi;
      }
      return lookup(0, g, t, d);
    };
    if (small) {
      if (need > 200 * unit)
        return inf;
      return outerPrice(200 * unit) - 178 * unit +
             (number(6500) * point(need) - number(8700) * tipT).lo;
    }
    L lo = inf;
    for (int j = 0; j < int(size(speeds)); j++) {
      L cap = j + 1 == int(size(speeds)) ? inf : speeds[j + 1][0] * unit;
      if (need <= cap)
        lo = min(lo, outerPrice(cap) + speeds[j][1] * unit);
    }
    return lo;
  }
};
struct Center {
  I t, d;
  L div;
  Center(I t, I theta) : t(t), d(-theta) {
    div = 2 * sin1((theta.hi + 1) / 2, false).hi;
  }
  // The norm of the sum of the two transverse axes is 2 sin(theta/2).
  L price(L a, L b) {
    L p = max({a, b, L(W(a + b) * Q / div)});
    L g = root(sq(t) + sq(point(p))).lo;
    return lookup(1, g, t, d);
  }
};
constexpr L target = 4765100 * M;
void global70() {
  Side a(outer, Beta, tip, middle);
  Center b(middle, theta);
  L value = inf;
  for (int j = 0; j <= 400; j++) {
    L u = j == 400 ? inf : (j + 1) * 20 * unit;
    L v = a.price(u, false);
    for (int k = 0; k <= 400; k++) {
      L x = k == 400 ? inf : (k + 1) * 20 * unit;
      L f = v + b.price(j * 20 * unit, k * 20 * unit) +
            min(a.price(x, true), a.price(x, false));
      value = min(value, f);
    }
  }
  assert(value > target);
}
long long traces = 0, visits = 0;
int maxd = 0;
// For two small tips, subdivide both nonnegative projections.
// Entry count denotes an unbounded upper endpoint, never a lower one.
struct Both {
  Side a, b;
  Center c;
  static constexpr int count = 1024;
  L left[count + 1] = {}, right[count + 1] = {};
  L hi(int i) { return i == count ? inf : i * (8 * Q / count); }
  L cached(int i, Side &side, L *store) {
    if (!store[i])
      store[i] = side.price(hi(i), true);
    return store[i];
  }
  bool pairTest(int i, int j, int k, int l) {
    traces++;
    L y = cached(j, a, left) + cached(l, b, right) + c.price(hi(i), hi(k));
    if (y > target)
      return true;
    if (j - i == 1 && l - k == 1)
      return false;
    if (j - i >= l - k)
      return pairTest(i, (i + j) / 2, k, l) && pairTest((i + j) / 2, j, k, l);
    return pairTest(i, j, k, (k + l) / 2) && pairTest(i, j, (k + l) / 2, l);
  }
};

bool check70(Shape q) {
  Shape J, d;
  if (!geometry(q, J, d, 2))
    return true;

  if (!inside(-d[0], Beta) || !inside(-d[2], Beta))
    return false;

  if (!inside(d[1], theta) || !inside(q[1], middle))
    return false;

  if (d[3].lo < 0 || d[6].lo < 0 || !inside(d[4], milli(-120, 120)) ||
      !inside(d[5], milli(-120, 120)))
    return false;

  Both test{Side(q[0], -d[0], q[6], q[1]), Side(q[2], -d[2], q[3], q[1]),
            Center(q[1], d[1])};
  return test.pairTest(0, test.count, 0, test.count);
}
bool split70(Shape q, int dep) {
  visits++;
  maxd = max(maxd, dep);
  if (check70(q))
    return true;
  if (dep >= 36)
    return false;
  int weights[] = {10, 40, 10, 4, 1, 1, 4};
  int j = -1;
  L best = 0;
  for (int i = 0; i < 7; i++) {
    L w = (q[i].hi - q[i].lo) * weights[i];
    if (w > best) {
      j = i;
      best = w;
    }
  }
  assert(j >= 0 && q[j].hi - q[j].lo > 1);
  Shape p = q;
  p[j].hi = q[j].lo = (q[j].hi + q[j].lo) / 2;
  return split70(p, dep + 1) && split70(q, dep + 1);
}

} // namespace twins
namespace rightFold {

const I U0 = {868800 * M, 870200 * M}, U1 = {433590 * M, 437500 * M},
        U2 = {226560 * M, 230470 * M}, U6 = {5600 * M, 8350 * M};
const I D0 = {1560800 * M, 1580790 * M}, D1 = milli(-400, -370),
        D2 = milli(830, 860), D6 = {-pi2.hi, 0};
constexpr L big = 1000000000LL;
constexpr L tie = 4072900 * M;
void low0(L top, L price) {
  simple(U0, D0, {top == big ? 0 : Q * 1000 / top, Q}, U0, price, false);
}
void low1(L bottom, L price) {
  if (bottom < Q)
    simple(U1, D1, {max(bottom, U1.lo), Q}, {U1.lo, Q}, price, true);
  simple(U1, D1, {0, bottom <= Q ? Q : L(W(Q) * Q / bottom) + 1}, U1, price,
         false);
}
void low6(L bottom, L price) {
  if (bottom < Q)
    simple(U6, D6, {bottom, Q}, {0, Q}, price, true);
  simple(U6, D6, {0, bottom <= Q ? Q : L(W(Q) * Q / bottom) + 1}, U6, price,
         false);
}
// Entries are thousandths. For F0 each speed is an upper cutoff.
// For F1 and F6 it is the lower cutoff of a closed speed interval.
constexpr L bounds0[][2] = {{1300, 2860}, {2100, 2560}, {3100, 2410},
                            {3500, 2370}, {8500, 2210}, {big, 2070}};
constexpr L bounds1[][2] = {{0, 435},     {830, 670},    {1500, 950},
                            {2000, 1090}, {2500, 1200},  {4000, 1400},
                            {9000, 1650}, {30000, 1840}, {47000, 1880}};
constexpr L bounds6[][2] = {{20, 10},   {200, 250},  {400, 465},  {450, 515},
                            {475, 540}, {1000, 980}, {3000, 1430}};
constexpr L wanted = 4765660 * M;
void coarse() {
  assert(D0.lo >= pi2.hi - 10 * unit && D0.hi <= pi2.lo + 10 * unit);
  const I m0 = (U0 + U1) * diag, m6 = (U0 + U6) * diag;
  assert(m0.lo >= 750 * unit && m6.lo >= 500 * unit);
  const I delta = number(100);
  for (size_t i = 0; i < size(bounds1); i++)
    for (size_t j = 0; j < size(bounds6); j++) {
      // The last intervals are unbounded. For them use the unconditional
      // price for ray zero. No truncation of speed is necessary.
      L pay0 = bounds0[size(bounds0) - 1][1];
      if (i + 1 < size(bounds1) && j + 1 < size(bounds6)) {
        L hi1 = bounds1[i + 1][0] * unit, hi6 = bounds6[j + 1][0] * unit;
        I y = m6 + I{-hi6, hi6};
        L wlo = -(delta * point(max(-y.lo, y.hi))).hi;
        L whi = hi1 - m0.lo;
        if (wlo > whi)
          continue;
        L forced = m0.lo + wlo;
        if (forced > 0 && root(sq(U1) + sq(point(forced))).lo > hi1)
          continue;
        I w{wlo, whi};
        I e = I{-delta.hi, delta.hi} * w - y;
        if (e.hi < 0)
          continue;
        L hi0 = root(sq(U0) + sq(w) + sq(pos(e)) * inv(one - sq(delta))).hi;
        for (auto row : bounds0)
          if (row[0] != big && hi0 <= row[0] * unit)
            pay0 = max(pay0, row[1]);
      }
      assert((pay0 + bounds1[i][1] + bounds6[j][1] + 860) * unit > wanted);
    }
  // g6 below .020 forces g0 >= 47 and g1 >= 47. If g2 >= 1
  // use the last F1 cutoff and the fast F2 price.
  assert(bounds1[size(bounds1) - 1][0] == 47000);
  assert((bounds0[size(bounds0) - 1][1] + bounds1[size(bounds1) - 1][1] + 1140 -
          167) * unit -
             (number(16000) * U6).hi >
         wanted);
}
void prices45() {
  simple(U0, D0, {U0.lo, Q}, {U0.lo, Q}, 3 * Q, true);
  for (auto v : bounds0)
    low0(v[0], v[1] * unit);
  for (auto v : bounds1)
    low1(v[0] * unit, v[1] * unit);
  for (auto v : bounds6)
    low6(v[0] * unit, v[1] * unit);
  simple(U2, D2, {0, Q}, U2, 1140 * unit, false);
  simple(U2, D2, {U2.lo, Q}, {U2.lo, Q}, 860 * unit, true);
  I t = milli(0, 4);
  simple(t, milli(-280, 280), {0, Q}, {0, Q}, -700 * M, true, Height);
  simple(t, milli(-280, 280), {0, Q}, t, -700 * M, false, Height);
  simple(t, milli(-20, 20), {0, Q}, {0, Q}, -10 * M, true);
  simple(t, milli(-20, 20), {0, Q}, t, 10 * unit, false);
  check_cost(t, milli(-20, 20), {0, Q}, {0, Q}, -10 * M, NearRest);

  check_cost(U6, D6, milli(5, 20), {0, Q}, -167 * unit, RightTip);
  for (L x : {D2.lo, D2.hi})
    check_cost(U2, point(x), {U2.lo, Q}, {U2.lo, Q}, 865500 * M, Inclined);
}

void paired() {
  // lower cutoff on g0, proposed lower F0 up to the next cutoff
  constexpr L bands[][2] = {
      {47, 2139000},      {55, 2135000},       {70, 2131000},
      {90, 2127000},      {150, 2122000},      {240, 2118000},
      {500, 2109000},     {2000, 2099000},     {10000, 2081000},
      {1000000, 2074800}, {100000000, 2071840}};
  for (int j = 0; j < int(size(bands)); j++) {
    L bot = bands[j][0], v = bands[j][1] * M;
    L lo = j + 1 == int(size(bands)) ? 0 : Q / bands[j + 1][0];
    L hi = 20 * Q / (49 * (bot - 2)) + 1;

    simple(U0, D0, {lo, Q / bot + 1}, U0, v, false);
    simple(U1, D1, {0, hi}, U1, tie - v, false);
  }
}
long long calls = 0;

bool check45(Shape q) {
  Shape J, d;
  if (!geometry(q, J, d, -1))
    return true;

  if (!inside(-d[0], D0) || !inside(-d[1], D1) || !inside(d[2], D2))
    return false;

  if (!inside(d[3], milli(-280, 280)) || !inside(d[4], milli(-20, 20)) ||
      !inside(d[5], milli(-20, 20)) || !inside(-d[6], D6))
    return false;
  // Only g6 < .020, g2 < 1 remains after the coarse tests. That
  // forces cos(theta0)>0. Respect equality at the right angle.
  if (d[0].hi + pi2.hi <= 0)
    return true;

  I F2 = point(865500 * M) + number(31500) * (-q[2] - point(226560 * M)) +
         number(3800) * (d[2] - number(8400));
  I F6 = point(-167 * unit) - number(16000) * q[6];
  return tie + F2.lo + F6.lo + 2 * max({0LL, q[3].lo, -q[3].hi}) > wanted;
}
bool tree45(Shape q, int dep) {
  calls++;
  if (check45(q))
    return true;
  if (dep >= 42)
    return false;
  int weights[] = {50, 4, 4, 2, 1, 1, 25};
  int j = -1;
  L best = 0;
  for (int i = 0; i < 7; i++) {
    L w = (q[i].hi - q[i].lo) * weights[i];
    if (w > best) {
      j = i;
      best = w;
    }
  }
  assert(j >= 0 && q[j].hi - q[j].lo > 1);
  Shape p = q;
  p[j].hi = q[j].lo = (q[j].hi + q[j].lo) / 2;
  return tree45(p, dep + 1) && tree45(q, dep + 1);
}

} // namespace rightFold
vector<Shape> readBoxes(int count, Shape allowed) {
  int n;
  assert(scanf("%d", &n) == 1 && n == count);
  vector<Shape> boxes(n);
  for (auto &q : boxes)
    for (int i = 0; i < 7; i++) {
      I &v = q[i];
      assert(scanf("%lld %lld", &v.lo, &v.hi) == 2);
      assert(v.lo <= v.hi && inside(v, allowed[i]));
    }
  return boxes;
}
void run81(int count) {
  auto boxes = readBoxes(count, {T[0], T[1], -T[2], milli(-32, 32),
                                 milli(-32, 32), milli(-32, 32), milli(0, 36)});
  for (const auto &q : boxes)
    for (int j : {3, 4, 5})
      assert(inside(q[j], {-Q / 32, Q / 32}));
  assert(!region);
  extra();
  prices();
  init();
  assert(goal - 2190 * M == 4764940 * M);
  assert(36 <= 2 * 20 && 4 * (100 - 81) <= 81 &&
         10000 * (2500 - 2401) <= 21 * 21 * 2401);
  long long leaves = 0, work = 0;
  int depth = 0, passed = 0;
#ifdef _OPENMP
#pragma omp parallel for schedule(dynamic) reduction(+ : leaves, work, passed) \
    reduction(max : depth)
#endif
  for (int j = 0; j < count; j++) {
    nodes = terminal = scans = deep = 0;
    if (tree(boxes[j], 0)) {
      assert(nodes == 2 * terminal - 1);
      leaves += terminal;
      work += scans;
      depth = max(depth, deep);
      passed++;
    } else
      fprintf(stderr, "Unresolved in family 81 at %d.\n", j + 1);
  }
  assert(passed == count);
  printf("%d passed, %lld leaves, depth %d, %lld speed nodes.\n", count, leaves,
         depth, work);
  fflush(stdout);
}
void run70(int count) {
  using namespace twins;
  auto boxes = readBoxes(count, {outer, milli(562, 594), outer, tip,
                                 milli(-32, 0), milli(-32, 0), tip});
  assert(target - 90 * M >= 4764940 * M);
  prices70();
  build();
  global70();
  for (int i = 0; i < count; i++)
    if (!split70(boxes[i], 0)) {
      fprintf(stderr, "Unresolved in family 70 at %d.\n", i + 1);
      exit(1);
    }
  printf("%d passed, %lld leaves, depth %d, %lld projection nodes.\n", count,
         (visits + count) / 2, maxd, traces);
  fflush(stdout);
}
void run45(int count) {
  using namespace rightFold;
  auto boxes = readBoxes(
      count, {U0, U1, -U2, milli(-4, 4), milli(-4, 4), milli(-4, 4), U6});
  assert(wanted - 720 * M >= 4764940 * M);
  prices45();
  coarse();
  paired();
  for (int i = 0; i < count; i++)
    if (!tree45(boxes[i], 0)) {
      fprintf(stderr, "Unresolved in family 45 at %d.\n", i + 1);
      exit(1);
    }
  printf("%d passed, %lld leaves.\n", count, (calls + count) / 2);
}
int main() {
  static_assert(wider && T[1].lo == 681000 * M && T[2].hi == 266000 * M);
  assert(4764940 * M + root(point(5 * Q)).lo - 7 * Q > 1007900000LL);
#ifdef SEVEN_ROUND_FOUR
  run81(189);
  run70(20);
  run45(66);
#else
  run81(81);
  run70(70);
  run45(45);
#endif
  char c;
  assert(scanf(" %c", &c) == EOF && !ferror(stdin));
#ifdef SEVEN_ROUND_FOUR
  puts("275 inputs passed.");
#else
  puts("196 inputs passed.");
#endif
}
