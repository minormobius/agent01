// The two nonzero V kinds. Coefficients are rational enclosures of
// the exact second-payment decimals. See star_v_price.md.
#define SEVEN_V_LIBRARY
#include "star_v_grid.cpp"
namespace vprice {
using namespace vcheck;
I coeff[3][155];
struct Poly {
  I p, q, c;
};
Poly payment(int kind, int sign, bool slow, I a, I d) {
  I d2 = sq(d), r = sq(d2), r2 = sq(r), r6 = sq(r2) * r2;
  I w = pos(a * d2), a2 = sq(a), a3 = cube(a);
  I h[] = {a, a2, a3, w, p19(w), sq(w) * root(w), sq(sq(w))};
  I u[] = {rat(d2), rat(r), rat(r2), rat(r6)};
  if (!slow)
    for (auto &x : u)
      x = -x;
  I z[] = {one, sech(r), sech(d)};
  I sg = point(sign * Q);
  // Base payment and the exact correction -2*rho on V2.
  I p = one + number(9182) * u[1] - number(482) * u[2] + number(313) * u[3] +
        a * (number(4732) * u[0] - number(643) * u[2]) -
        number(4292) * a2 * u[3];
  if (kind == 2)
    p = p + root(point(5 * Q)) - point(3 * Q);
  I q =
      sg *
      (-number(10686) * h[4] + number(1436) * h[6] + number(1648) * a +
       number(520) * a3 -
       (number(14783) * a * z[1] + (number(11094) + number(4933) * z[2]) * a2) *
           inv(pi));
  I linear = zero, c = zero;
  auto m = coeff[kind];
  auto add = [&](I &y, int i, I term) {
    if (m[i].lo || m[i].hi)
      y = y + m[i] * term;
  };
  I a4[] = {one, a, a2, w}, v[] = {u[0], u[2], u[3]};
  // Columns in the worker's order. Linear and quadratic terms
  // use the normalized fold.
  for (int i = 0; i < 42; i++)
    add(i % 2 ? p : linear, i, sg * h[i / 6] * z[(i % 6) / 2]);
  for (int i = 42; i < 74; i++)
    add(i % 2 ? linear : p, i, u[(i - 42) / 8] * a4[((i - 42) % 8) / 2]);
  auto even = [&](int first, I &target) {
    for (int i = 0; i < 12; i++)
      add(target, i + first, a4[i / 3] * z[i % 3]);
    for (int i = 0; i < 9; i++)
      add(target, i + first + 12, sg * v[i / 3] * a4[1 + i % 3]);
  };
  even(74, p);
  even(95, linear);
  even(128, c);
  I odd[] = {w * z[1], a, a3 * z[2]};
  for (int i = 0; i < 3; i++) {
    int j = 116 + 4 * i;
    add(c, j, v[i]);
    add(c, j + 1, v[i] * a);
    add(c, j + 2, sg * odd[i]);
    add(c, j + 3, v[i] * w);
  }
  for (int i = 0; i < 6; i++)
    add(c, 149 + i, sg * (i < 3 ? a : w) * z[i % 3]);
  return {p, q + linear * inv(pi), c * inv(pi) * inv(pi)};
}
// A negative test for the relaxation which retains only the two
// interior face sums. End rays have zero price but cannot be deleted.
void relaxation() {
  I dw = root(root(point(3 * Q / 5))), de = root(root(point(4 * Q / 5)));
  I a = {5 * Q / 6, 5 * Q / 6 + 1};
  auto w = payment(1, 1, true, a, dw), e = payment(2, 1, false, one, de);
  I theta = phiBox(root(point(8 * Q)), point(-Q));
  I value = point(2 * Q) * dw * w.p + e.p + theta * e.q + sq(theta) * e.c;
  assert(value.hi < -15 * Q / 100);
  I x = H - root(point(6 * Q)) * point(Q / 4);
  assert(x.lo > 0 && sq(x).hi < 11 * Q / 100);
  assert((point(2 * Q) * x * inv(point(3 * Q))).hi < diag.lo);
  fprintf(stderr, "Relaxed pole score in [%lld, %lld] trillionths.\n", value.lo,
          value.hi);
}
// Direct intervals at fixed height and fold ranges with an optional
// upper speed (zero means absent). Only used near the specified pole.
L minPrice(int kind, I t, I f, L lower = 0, L upper = 0) {
  assert(t.lo > Q / 3);
  constexpr int count = 4096;
  L best = 100 * Q;
  for (bool slow : {false, true})
    for (L j = 0; j < count; j++) {
      I d{j * Q / count, ((j + 1) * Q + count - 1) / count}, r = sq(sq(d));
      if (slow) {
        if (r.hi < max(lower, t.lo) || (upper && r.lo > upper))
          continue;
      } else {
        if ((point(lower) * r).lo > Q || (upper && (point(upper) * r).hi < Q))
          continue;
      }
      I a = slow ? meet({0, Q}, t * inv(r)) : t;
      if (width(a) < 0)
        continue;
      auto y = payment(kind, 1, slow, a, d);
      I row = y.p + y.q * f + y.c * sq(f);
      best = min(best, row.lo);
      if (slow)
        best = min(best, (d * row).lo);
    }
  assert(best < 100 * Q);
  return best;
}
void poleBox(L rad, L capW, L goal, int strip = -1) {
  Five t, f;
  for (int i = 0; i < 5; i++) {
    L v = i == 2 ? Q : (i == 0 || i == 4 ? -Q / 2 : Q / 2);
    t[i] = {v - rad, min(Q, v + rad)};
  }
  I endSum = zero;
  if (strip < 0) {
    assert(!reason(t, &f));
  } else {
    // Both central longitudes exceed pi/2 and one exceeds 3pi/4.
    // Thus 1-t2^2 <= 3 rad^2. This also holds at the pole.
    Five ph;
    assert(!reason(t, &f, &ph));
    I jump = pi + pi - ph[4] - ph[0] - ph[3];
    assert(jump.lo > pi.hi + pi2.hi);
    I delta = point(rad);
    assert((one - sq(half + delta)).lo > 2 * Q / 3);
    t[2].lo = max(t[2].lo, root(one - point(3 * Q) * sq(delta)).lo);
    for (int i : {1, 3})
      t[i].lo = Q / 2;
    assert(!reason(t, &f, &ph));
    for (int it = 0; it < 3; it++)
      assert(linkPass(t, ph, f));
    // Partition the sum of the other two outer longitudes.
    const L part = Q / 100;
    I sum = ph[0] + ph[3];
    assert(sum.lo >= 0 && sum.hi <= 15 * part);
    I bend = meet(sum, {strip * part, (strip + 1) * part});
    assert(width(bend) >= 0);
    I j, jj;
    assert(eps(t[2], t[1], root(exactDisc(t[2], t[1])), j));
    assert(eps(t[2], t[3], root(exactDisc(t[2], t[3])), jj));
    f[2] = meet(f[2], pi - ph[4] - bend - j - jj);
    assert(width(f[2]) >= 0);
    // theta0 + theta4 = pi + To04 + To40 - bend + e01 + e43.
    I a = pi2 + inclination(t[0], t[4]), b = pi2 + inclination(t[4], t[0]);
    assert(eps(-t[0], -t[1], root(exactDisc(t[0], t[1])), j));
    assert(eps(-t[4], -t[3], root(exactDisc(t[4], t[3])), jj));
    // The sign follows from the two numerators even when rounding
    // an arctangent at zero gives an interval straddling zero.
    assert(t[1].lo >= Q / 2 && t[3].lo >= Q / 2);
    I halfSum = (a + b - bend) * half;
    assert(halfSum.lo > 0 && halfSum.hi < pi2.lo);
    endSum = point(2 * Q) * cs(halfSum);
    // Use common enclosures for the two W price calls.
    t[1] = hull(t[1], t[3]);
  }
  I m[5], c[5];
  for (int i = 0; i < 5; i++) {
    m[i] = (t[i] + t[(i + 1) % 5]) * diag;
    c[i] = cs(f[i]);
    if (i != 2)
      assert(c[i].lo > 0);
  }
  assert(f[2].lo > pi2.hi);
  L w = minPrice(1, t[1], hull(f[1], f[3]));
  L high = minPrice(1, t[1], hull(f[1], f[3]), capW);
  L e = minPrice(2, t[2], f[2]);
  // Sum the two end constraints, then eliminate the adjacent W
  // projections using the other four face sums.
  I r = m[4];
  if (strip >= 0) {
    assert(m[1].lo > 0 && m[2].lo > 0);
    r = r + endSum * point(max(m[1].hi, m[2].hi));
  }
  L k = Q;
  for (int j : {0, 4}) {
    int b = j == 0 ? 1 : 3;
    I factor = c[j] * c[b];
    k = min(k, factor.lo);
    I s = sine(f[b], c[b]);
    // sin theta >= theta on the negative half.
    if (strip >= 0)
      s = point(min(0LL, f[b].lo));
    else
      r = r + factor * m[j == 0 ? 1 : 2];
    r = r + c[j] * m[j == 0 ? 0 : 3] +
        c[j] * point(max(0LL, -s.lo)) * point(capW);
  }
  // At E, X and Y are nonnegative and X+Y >= p(1-cos theta).
  I denominator = point(k) * (one - c[2]);
  assert(denominator.lo > 0 && r.hi >= 0);
  L p = (r * inv(denominator)).hi;
  L gE = root(one + sq(point(p))).hi;
  L x = max(0LL, min(m[1].lo, m[2].lo) - p);
  L gW = root(sq(t[1]) + sq(point(x))).lo;
  L low = 2 * minPrice(1, t[1], hull(f[1], f[3]), gW) +
          minPrice(2, t[2], f[2], 0, gE);
  assert(w + high + e > goal && low > goal);
  if (strip >= 0)
    fprintf(stderr, "Strip %d. ", strip);
  fprintf(stderr,
          "Pole radius %lld, cap %lld, large-speed sum >= %lld, bounded-speed "
          "sum >= %lld (trillionths).\n",
          rad, capW, w + high + e, low);
}

template <int size> struct Table {
  static_assert(size == 1 || size == 2);
  static constexpr int D = 256 * size, A = 192 * size, BT = 128 * size,
                       F = 128 * size;
  static constexpr L span = 6400000000000LL;
  static_assert(span % F == 0);
  int tab[3][2][BT][F];
  // Nonnegative height magnitude, with the final bin closed.
  int tbin(L a) { return int(min<L>(BT - 1, max(0LL, a) * BT / Q)); }
  int fbin(L a) {
    assert(-span / 2 <= a && a < span / 2);
    return int((a + span / 2) / (span / F));
  }
  I cell(int i, int ncells) {
    return {Q * i / ncells, (Q * (i + 1) + ncells - 1) / ncells};
  }
  void build() {
    for (int k : {1, 2})
      for (int n : {0, 1}) {
        for (auto &x : tab[k][n])
          for (auto &b : x)
            b = inf;
        for (bool slow : {false, true})
          for (int j = 0; j < D; j++)
            for (int i = 0; i < A; i++) {
              I a = cell(i, A), d = cell(j, D), t = slow ? a * sq(sq(d)) : a;
              auto poly = payment(k, n ? -1 : 1, slow, a, d);
              assert(far0(poly.p) < 7 * Q && far0(poly.q) < 6 * Q &&
                     far0(poly.c) < Q / 2);
              // Coefficients and fold endpoints in millionths.
              L p = truncDown(poly.p.lo), q0 = truncDown(poly.q.lo),
                q1 = truncUp(poly.q.hi), c = truncDown(poly.c.lo);
              int lo = tbin(t.lo), hi = tbin(t.hi);
              for (int h = 0; h < F; h++) {
                static_assert(span % (F * M) == 0);
                I r{(h - F / 2) * (span / (F * M)),
                    (h + 1 - F / 2) * (span / (F * M))};
                L y = c < 0 ? far0(r) : near0(r);
                L v = p +
                      truncDown(
                          min({q0 * r.lo, q1 * r.lo, q0 * r.hi, q1 * r.hi})) +
                      truncDown(c * y * y, Q);
                // A positive slow price takes the smallest allowed gain.
                if (slow && v > 0)
                  v = truncDown(v * j, D);
                assert(llabs(v) < inf / 2);
                for (int w = lo; w <= hi; w++)
                  tab[k][n][w][h] = min(tab[k][n][w][h], int(v));
              }
            }
        for (auto &x : tab[k][n])
          for (auto b : x)
            assert(b < inf);
      }
  }
  int cost(int k, I a, I f) {
    int best = inf;
    for (int n : {0, 1}) {
      I t = n ? -a : a;
      if (t.hi < 0)
        continue;
      for (int i = tbin(t.lo); i <= tbin(t.hi); i++)
        for (int h = fbin(f.lo); h <= fbin(f.hi); h++)
          best = min(best, tab[k][n][i][h]);
    }
    assert(best < inf);
    return best;
  }
  int countV;
  bool prove(Five t, int depth) {
    if (++countV > (size == 1 ? 4000 : 12000))
      return false;
    Five f, phi;
    if (!presolve(t) || reason(t, &f, &phi))
      return true;
    for (int pass = 0; pass < (size == 1 ? 0 : 2); pass++) {
      for (int i : {0, 4}) {
        I &a = f[i], &b = f[i ? 3 : 1];
        a = meet(a, {0, pi2.hi});
        if (width(a) < 0)
          return true;
        I ca = pos(cs(a)), sa = sine(a, ca);
        I delta = meet({0, pi2.hi}, phiBox(sa, ca + ca));
        if (width(delta) < 0)
          return true;
        // cos(B+delta)>=0. The isolated 3*pi/2 endpoint matters.
        I allow = I{-pi2.hi, pi2.hi} - delta;
        if (a.hi >= pi2.lo && b.hi >= pi.lo)
          allow = hull(allow, pi);
        b = meet(b, allow);
        if (width(b) < 0)
          return true;
      }
      if (!linkPass(t, phi, f))
        return true;
    }
    int val = cost(1, t[1], f[1]) + cost(2, t[2], f[2]) + cost(1, t[3], f[3]);

    if (val > 1000)
      return true;
    if (!depth)
      return false;
    int k = 0;
    for (int i = 1; i < 5; i++)
      if (width(t[i]) > width(t[k]))
        k = i;
    if (width(t[k]) < 2)
      return false;
    L m = (t[k].lo + t[k].hi) / 2;
    Five low = t;
    low[k].hi = m;
    t[k].lo = m;
    return prove(low, depth - 1) && prove(t, depth - 1);
  }
};
Five initial(int id) {
  Five t;
  for (int j = 4; j >= 0; j--) {
    L x = (id % 8 - 4) * (Q / 4);
    t[j] = {x, x + Q / 4};
    id /= 8;
  }
  return t;
}
template <int size> vector<int> pass(const vector<int> &jobs) {
  auto table = make_unique<Table<size>>();
  table->build();
  vector<int> remaining;
  for (int id : jobs) {
    table->countV = 0;
    bool ok = table->prove(initial(id), size == 1 ? 20 : 26);
    if (!ok)
      remaining.push_back(id);
    printf("%d %d %d %d\n", size, id, ok, table->countV);
  }
  return remaining;
}
} // namespace vprice
int main(int argc, char **argv) {
  using namespace vprice;
  for (int k : {1, 2})
    for (auto &p : coeff[k]) {
      assert(scanf("%lld%lld", &p.lo, &p.hi) == 2 && p.lo <= p.hi);
      assert(width(p) <= 1 && far0(p) < 2 * Q);
    }
  char c;
  assert(scanf(" %c", &c) == EOF && !ferror(stdin));
  relaxation();
  poleBox(0, 4 * Q, Q / 10);
  poleBox(20000000, 3 * Q, 399 * Q / 10000);
  poleBox(50000000, 5 * Q / 2, 15 * Q / 10000);
  for (int j = 0; j < 15; j++)
    poleBox(Q / 500, 4 * Q, 86 * Q / 10000, j);
  if (argc == 2 && string(argv[1]) == "--pole")
    return 0;
  assert(argc == 1);
  vector<int> jobs;
  for (int id = 0; id < 32768; id++) {
    Five t = initial(id);
    int why = vcheck::reason(t);
    vcheck::nodes = 0;
    if (!why && vcheck::empty(t, 24))
      why = 7;
    printf("%d %d\n", why, vcheck::nodes);
    if (!why)
      jobs.push_back(id);
  }
  auto left = pass<1>(jobs);
  pass<2>(left);
}
