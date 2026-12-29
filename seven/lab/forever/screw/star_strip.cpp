// A shared local proof for the quarter-height grid. See star_strip.md.
// The tables use 8 or 16 height slices per quarter.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"

using namespace exact;
namespace arc {
#ifndef SEVEN_SLICES
#define SEVEN_SLICES 8
#endif
constexpr int N = SEVEN_SLICES, D = N * 8, bins = 32;
static_assert(N == 8 || N == 16);
using Word = array<int, 7>;
constexpr L span = 3142 * (Q / 1000), interval = span / bins;
static_assert(span % bins == 0);
I t[D];
#ifdef SEVEN_SECTOR
constexpr bool sector = true;
#else
constexpr bool sector = false;
#endif
constexpr int G = sector ? 16 : 8;
static_assert(!sector || N == 8);
#include "star_sector.h"
constexpr int bad = 1 << 29;
using Table = array<Prices, 2 * bins + 1>;
vector<Table> prices;
int heightIndex(int x) { return x < D / 2 ? D / 2 - 1 - x : x - D / 2; }
// Determine the possible speed bins once, using the same constraints
// as Ray::cost. Every finite cell boundary has magnitude at most 3.2.
struct Range {
  const Table *pr;
  I X = {}, Y = {}, C = {}, H = {};
  int l = 0, r = 2 * K;
  int range(L g0, L g1) {
    if constexpr (sector) {
      L lo = dual(X.lo, Y.lo, C.lo, false), hi = dual(X.hi, Y.hi, C.hi, true);
      g0 = max(g0, Z * isq(lo + H.lo * H.lo));
      if (hi < cap * cap)
        g1 = min(g1, Z * (isq(hi + H.hi * H.hi) + 1));
    }
    auto a = (*pr)[0].bins(g0, g1);
    l = a.first;
    r = a.second;
    return l >= r ? inf : 0;
  }
  int huge(L, L) {
    assert(false);
    return inf;
  }
  // All speed minima use the same speed cells at both D knots.
  int low(L d) const {
    assert(-span < d && d < span);
    int k = (span + d) / interval;
    L b = (span + d) % interval;
    int a0 = (*pr)[k].getmin(l, r), a1 = (*pr)[k + 1].getmin(l, r);
    assert(abs(a0) < 14000000 && abs(a1) < 14000000);
    return truncDown((interval - b) * a0 + b * a1, interval);
  }
};
struct Face {
  I phi, d, u, m, charge;
  bool legal;
};
Face face[D][D];
// The multiplier on longitude is mu/4.
#ifdef SEVEN_CHARGE
static_assert(sector);
constexpr bool charged = true;
constexpr int mus[] = {4, 3, 5, 2, 6, 8};
constexpr int nm = size(mus);
#else
constexpr bool charged = false;
constexpr int mus[] = {0, 4, 8, 16, 2, 6, 12, 24, -2};
constexpr int nm = sector ? 6 : size(mus);
#endif
int coeff[D];
constexpr int divisor = 64;
static vector<int> cost[nm];
// The endpoint paying for longitude uses the complement of the stored
// projection. The stored projection has the sign convention of its ray.
I proj(int r, int j, int k, bool paid) {
  static constexpr L edges[] = {-infP,  -1500000, -520000, -130000, 0,
                                130000, 520000,   1500000, infP};
  static constexpr L sectorEdges[] = {
      -infP,   -3200000, -1480000, -960000, -690000, -442000,
      -245000, -105000,  -32000,   0,       57000,   180000,
      365000,  580000,   840000,   1230000, infP};
  static_assert(size(edges) == 9 && size(sectorEdges) == 17);
  const L *cuts = sector ? sectorEdges : edges;
  I v{cuts[r], cuts[r + 1]};
  if (!paid)
    return v;
  if ((j < D / 2) != (k < D / 2))
    v = -v;
  return exact::plus(face[j][k].m, -v);
}
void make(int i, int j, int k, Ray *ray) {
  auto a = face[j][i], b = face[j][k];
  if (!a.legal || !b.legal)
    return;
  I d = meet(allD, a.d + b.d);
  if (width(d) < 0)
    return;
  I s = zero, u = zero;
  auto add = [&](Face f, bool active) {
    if (active) {
      s = s + f.phi;
      u = u + f.u;
    } else
      u = u + f.d;
  };
  bool left = heightIndex(j) > heightIndex(i);
  bool right = heightIndex(j) >= heightIndex(k);
  add(a, left);
  add(b, right);
  d = meet(d, u - s);
  s = meet(s, u - d);
  if (width(d) < 0 || width(s) < 0)
    return;
  auto offer = [&](int v, int w, I x, I y, I c, Ray &r, int sign) {
    Range price{&prices[heightIndex(j)]};
    if constexpr (sector) {
      price.X = sign < 0 ? -x : x;
      price.Y = sign < 0 ? -y : y;
      price.C = r.c;
      price.H = r.t;
      if (!pinch(price.X, price.Y, price.C))
        return;
    }
    if (r.cost(x, y, price) >= inf)
      return;
    int lo = price.low(c.lo), hi = price.low(c.hi);
    // Subindices increase on the negative half and decrease on the
    // positive half. Simultaneous negation changes only the quarter.
    auto slot = [](int a) { return a < D / 2 ? a : (a ^ (N - 1)); };
    int idx = (((j * D + slot(i)) * G + v) * D + slot(k)) * G + w;

    if constexpr (charged) {
      // Each face supplies half its weighted remainder to each endpoint.
      L p = a.charge.lo + b.charge.lo;
      // S = (Lleft+Lright-2|a_j| D)/32
      auto lower = [&](L x) {
        return truncDown(p - 2 * abs(coeff[j]) * x, 32 * M);
      };
      L lc = lower(c.lo), hc = lower(c.hi);
      for (int g = 0; g < nm; g++) {
        L mu = mus[g];
        L val = truncDown(min(4LL * lo + mu * lc, 4LL * hi + mu * hc), divisor);
        assert(llabs(val) < 1000000);
        cost[g][idx] = min(cost[g][idx], int(val));
      }
      return;
    }
    // S is the assigned longitude sum. Bound the price plus mu*S/4
    // on the polygon given by the ranges of D, S and D+S.
    for (bool posi : {false, true}) {
      L e = posi ? s.lo : s.hi, f = posi ? u.lo : u.hi;
      L m = clamp(f - e, c.lo, c.hi);
      int mid = m == c.lo ? lo : m == c.hi ? hi : price.low(m);
      auto ch = [&](L x) {
        L y = posi ? max(e, f - x) : min(e, f - x);
        return int(posi ? truncDown(y) : truncUp(y));
      };
      int x0 = ch(c.lo), x1 = ch(c.hi), x2 = ch(m);
      for (int g = 0; g < nm; g++)
        if ((mus[g] >= 0) == posi) {
          L mu = mus[g];
          L a0 = 4LL * lo + mu * x0, a1 = 4LL * hi + mu * x1,
            a2 = 4LL * mid + mu * x2;
          L val = truncDown(min({a0, a1, a2}), divisor);
          assert(llabs(val) < 10000000);
          cost[g][idx] = min(cost[g][idx], int(val));
        }
    }
  };
  if constexpr (sector) {
    // Cover the whole fold interval by closed, one-sided pieces.
    constexpr L stepD = Q / 6;
    for (int sign : {1, -1}) {
      I part = meet(d, sign < 0 ? I{0, pi.hi} : I{-pi.hi, 0});
      for (L cut = part.lo; cut <= part.hi; cut += stepD + 1) {
        I c{cut == part.lo ? cut : cut - 1, min(cut + stepD, part.hi)};
        ray->angles(mag(t[j]), -c);
        for (int v = 0; v < G; v++)
          for (int w = 0; w < G; w++)
            offer(v, w, proj(w, j, k, right), proj(v, j, i, left), c, *ray,
                  sign);
      }
    }
  } else {
    const I intervals[] = {d, meet(d, {-pi.hi, 0}), meet(d, {0, pi.hi})};
    for (int h = 0; h < 3; h++)
      if (width(intervals[h]) >= 0)
        ray[h].angles(mag(t[j]), -intervals[h]);
    for (int v = 0; v < G; v++)
      for (int w = 0; w < G; w++) {
        I x = proj(w, j, k, right), y = proj(v, j, i, left);
        I whole = exact::plus(x, y);
        int h = whole.lo > 0 ? 1 : whole.hi < 0 ? 2 : 0;
        I c = intervals[h];
        if (width(c) < 0)
          continue;
        offer(v, w, x, y, c, ray[h], 0);
      }
  }
}
void init() {
  prepare();
  prices.resize(D / 2);
  refinement = 2;
  largeProjection = 500;
  if constexpr (sector) {
    const L cuts[][9] = {{0, 2, 6, 11, 18, 27, 38, 50, 64},
                         {0, 12, 24, 35, 45, 53, 59, 62, 64},
                         {0, 2, 5, 10, 18, 28, 39, 51, 64},
                         {0, 13, 26, 37, 46, 54, 60, 63, 64}};

    for (int j = 0; j < D / 2; j++) {
      L a = j / N * (Q / 4);
      t[D / 2 + j] = {a + cuts[j / N][j % N] * (Q / 256),
                      a + cuts[j / N][j % N + 1] * (Q / 256)};
      t[D / 2 - j - 1] = -t[D / 2 + j];
    }

    for (int j = 0; j < D; j++) {
      assert(t[j].lo < t[j].hi && t[j].lo == (j ? t[j - 1].hi : -Q));
      if (j % N == 0)
        assert(t[j].lo == (j / N - 4) * (Q / 4));
    }
    assert(t[D - 1].hi == Q);
  } else {
    for (int j = 0; j < D; j++)
      t[j] = {j * (2 * Q / D) - Q, (j + 1) * (2 * Q / D) - Q};
  }
#ifdef SEVEN_ROOF
  // Only the last quarter in each hemisphere is shortened.
  constexpr L roof = SEVEN_ROOF == 111 ? 111 * Q / 128 : 27 * Q / 32;
  static_assert(3 * Q / 4 < roof && roof < Q && (roof - 3 * Q / 4) % N == 0);
  for (int j = 0; j < N; j++) {
    L w = (roof - 3 * Q / 4) / N;
    t[D - N + j] = {3 * Q / 4 + j * w, 3 * Q / 4 + (j + 1) * w};
    t[N - 1 - j] = -t[D - N + j];
  }
  for (int j = 0; j < D; j++)
    assert(t[j].lo < t[j].hi && t[j].lo == (j ? t[j - 1].hi : -roof));
  assert(t[D - 1].hi == roof);
#endif
  if constexpr (charged)
    for (int j = 0; j < D; j++) {
      I x = t[j];
      coeff[j] = int((16 * (x.lo + x.hi) + (x.lo >= 0 ? Q : -Q)) / (2 * Q));
      if (far0(x) == Q)
        coeff[j] = x.lo >= 0 ? 16 : -16;
    }
  for (int j = D / 2; j < D; j++)
    for (int k = -bins; k <= bins; k++) {
      auto &pr = prices[j - D / 2][k + bins];
      pr.build(t[j], point(k * interval));
      int v = pr.tr[1];
      assert(abs(v) < 14000000);
    }
  for (int j = 0; j < D; j++)
    for (int i = 0; i < D; i++) {
      auto &f = face[j][i];
      I x = t[j], y = t[i];
      if (j < D / 2)
        x = -x, y = -y;
      auto trim = [&](I a, I &b) {
        auto up = [](I v) {
          if (v.lo <= Q / 2 && v.hi >= Q / 2)
            return Q;
          I q = point(v.hi < Q / 2 ? v.hi : v.lo);
          return (q * half + H * root(pos(one - sq(q)))).hi;
        };
        b = meet(b, {-up(-a), up(a)});
        return width(b) >= 0;
      };
      if (!trim(x, y) || !trim(y, x))
        continue;
      I j2 = exactDisc(x, y);
      if (j2.hi < 0)
        continue;
      I z = root(j2);
      if constexpr (charged)
        f.charge = chord::box(x, y, abs(coeff[j]),
                              j < D / 2 ? -coeff[i] : coeff[i], 16);
      f.m = exact::micro((x + y) * diag);
      f.phi = longitude(x, y);
      f.d = -inclination(x, y);
      f.u = f.d + f.phi;
      I e;
      if (x.lo > 3 * Q / 10 && eps(x, y, z, e)) {
        e = sharpE(x, y, z, e);
        if (width(e) < 0)
          continue;
        f.u = meet(f.u, pi2 + e);
        f.d = meet(f.d, f.u - f.phi);
        f.phi = meet(f.phi, f.u - f.d);
      }
      f.legal = width(f.u) >= 0 && width(f.phi) >= 0 && width(f.d) >= 0;
    }
  for (int g = 0; g < nm; g++)
    cost[g].assign(D / 2 * D * D * G * G, bad);
  auto ray = make_unique<Ray[]>(3);
  for (int i = 0; i < D; i++)
    for (int j = 0; j < D / 2; j++)
      for (int k = 0; k < D; k++)
        make(i, j, k, ray.get());
}
using Grid = array<array<int, N * G>, N>;
using Layer = array<Grid, 7>;
using FaceSeq = array<Grid, 8>;
struct Walker {
  Word q;
  int limit;
  FaceSeq f;
  Grid z, tmp;
  // Transfer from (left,center) to (center,right).
  void forward(int h, int g, const Grid &a, Grid &b, const Grid &mask) {
    int flip = q[h] < 4 ? 0 : 7;
    int A = (q[(h + 6) % 7] ^ flip) * N, B = (q[h] ^ flip) * N,
        C = (q[(h + 1) % 7] ^ flip) * N;
    for (int j = 0; j < N; j++) {
      b[j].fill(bad);
      for (int i = 0; i < N; i++)
        for (int v = 0; v < G; v++) {
          int x = a[i][j * G + v];
          if (x >= bad / 2)
            continue;
          const int *c =
              &cost[g][((((B + j) * D + (A + i)) * G + v) * D + C) * G];
          for (int k = 0; k < N * G; k++)
            b[j][k] = min(b[j][k], x + c[k]);
        }
      for (int k = 0; k < N * G; k++)
        if (mask[j][k])
          b[j][k] = bad;
    }
  }
  // Discard states for which even the cheapest path through them fails.
  int prune(Layer &live, int g) {
    int mu = mus[g];
    L threshold =
        truncDown(4LL * limit + mu * (mu >= 0 ? exact::micro(pi + pi).hi
                                              : exact::micro(pi + pi).lo),
                  divisor);
    f[0] = live[0];
    auto lap = [&]() {
      for (int h = 0; h < 7; h++)
        forward(h, g, f[h], f[h + 1], live[(h + 1) % 7]);
    };
    // Use one lap to choose a potential. The lower bound itself
    // uses the next lap with opposite potentials at the two ends.
    lap();
    f[0] = f[7];
    lap();
    int count = 0;
    for (int j = 0; j < N; j++)
      for (int k = 0; k < N * G; k++) {
        int a = f[0][j][k], b = f[7][j][k];
        if (a >= bad / 2 || b >= bad / 2 || b - a > threshold)
          z[j][k] = live[0][j][k] = bad;
        else
          z[j][k] = -a, count++;
      }
    if (count == 0)
      return 0;
    int rem = count;
    for (int h = 6; h >= 0; h--) {
      count = 0;
      int flip = q[h] < 4 ? 0 : 7;
      int A = (q[(h + 6) % 7] ^ flip) * N, B = (q[h] ^ flip) * N,
          C = (q[(h + 1) % 7] ^ flip) * N;
      for (int j = 0; j < N; j++)
        for (int i = 0; i < N; i++)
          for (int v = 0; v < G; v++) {
            int x = f[h][i][j * G + v], y = bad;
            auto &mark = live[h][i][j * G + v];
            if (x < bad / 2 && !mark) {
              const int *c =
                  &cost[g][((((B + j) * D + (A + i)) * G + v) * D + C) * G];
              for (int k = 0; k < N * G; k++)
                y = min(y, c[k] + z[j][k]);
              if (y >= bad / 2 || x + y > threshold)
                y = bad;
            }
            if (y == bad)
              mark = bad;
            else
              count++;
            tmp[i][j * G + v] = y;
          }
      if (!count)
        return 0;
      if (h)
        rem += count;
      z = tmp;
    }
    return rem;
  }
};
} // namespace arc

int main() {
  using namespace arc;
  if constexpr (sector)
    assert(checkSector() == 24372);
  arc::init();
  // Supply the actual grid for an independent coordinate check before
  // intersecting masks from different resolutions.
  if constexpr (sector) {
    for (auto a : arc::t)
      printf("%lld %lld ", a.lo, a.hi);
    puts("");
  }
  assert(4764940 * M + root(point(5 * Q)).lo - 7 * Q > 1007900000LL);
  int n;
  assert(scanf("%d", &n) == 1 && 0 < n && n <= 100000);
  for (int j = 0; j < n; j++) {
    Walker w;
    int id;
    assert(scanf("%d%d", &id, &w.limit) == 2 && w.limit >= 4764940 &&
           w.limit < 50 * Z);
    for (int &b : w.q)
      assert(scanf("%d", &b) == 1 && 0 <= b && b < 8);
    Layer live = {};
    int cnt = 7 * arc::N * arc::N * G, passes = 0;
    for (int i = 0; i < 2 * nm; i++) {
      cnt = w.prune(live, i % nm);
      passes++;
      if (cnt == 0)
        break;
      if (i == nm - 1 && cnt >= 7 * arc::N * arc::N * G * 9 / 10)
        break;
    }
    printf("%d %d %d", id, passes, cnt);
    for (int h = 0; h < 7; h++) {
      unsigned mask = 0;
      for (int i = 0; i < arc::N; i++)
        for (int j = 0; j < arc::N * G; j++)
          if (!live[h][i][j])
            mask |= 1U << (j / G);
      printf(" %u", mask);
    }
    puts("");
    fflush(stdout);
  }
  char c;
  assert(scanf(" %c", &c) == EOF && !ferror(stdin));
}
