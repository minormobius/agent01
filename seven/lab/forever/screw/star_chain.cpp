// General fixed-point exclusion for an ordinary star. See star_chain.md.
// The proposed subdivisions are heuristics. Every success requires
// exhaustive coverage of the input height box, including polar faces.
#define SEVEN_ROUND_FIVE
#include "star.cpp"
#include "star_curve.h"
#include <array>
#include <climits>
#include <cstdio>
#include <memory>
#include <string>
#include <vector>
namespace exact {
constexpr int Z = 1000000, inf = 200000000;
thread_local int limitSum = 4764940;
int largeProjection = 10;
// 0 preserves the original search. 1 permits longitude cuts.
// 2 also propagates the split folds back through the adjacent faces.
// 3 also uses the weighted polar relation and corrected prices.
// 4 instead uses the general weighted face formula on every box.
// 5 uses the same weighted faces with a certified half-size speed mesh.
// 6 also bounds the sum and difference of the two neighbouring heights.
// 7 separates the two signs of a fold inside each walk transition.
// 8 also bisects wide folds of a single sign for that transition.
// 9 branches on exact poles and contracts the complementary angles.
// 10 uses the signed sector support for unbounded projection cells.
// 11, 12 and 13 scale the same signed charge by 3/2, 7/4 and 5/4.
// 14 repeats a saturated cone bound at a second scale.
int refinement = 0;
int quarters() {
  return refinement == 11 ? 6 : refinement == 12 ? 7 : refinement == 13 ? 5 : 4;
}
constexpr int K = 1024, B = 256;
static_assert(Q == L(Z) * Z);
constexpr L truncDown(L x, L y = Z) { return x / y - (x % y < 0); }
constexpr L truncUp(L x, L y = Z) { return -truncDown(-x, y); }
L width(I x) { return x.hi - x.lo; }
L near0(I x) { return max({0LL, x.lo, -x.hi}); }
L far0(I x) { return max(-x.lo, x.hi); }
I mag(I x) { return {near0(x), far0(x)}; }
I meet(I x, I y) { return {max(x.lo, y.lo), min(x.hi, y.hi)}; }
constexpr int shift = 16;
constexpr int step = 1 << shift;
// A point of the (r^(1/4),a) grid. At D=0 the fast score
// equals 1-P. Subtracting it from the score at D=1 encloses R.
struct Knot {
  int pmin, pmax, lo, hi;
  int get(int dl, int dr, bool slow, int k) const {
    L a = lo >= 0 ? L(dl) * lo : L(dr) * lo;
    L b = hi >= 0 ? L(dl) * hi : L(dr) * hi;
    int v = (slow ? 2 * Z - pmax : pmin) + int(min(a, b) / Z) - 1;
    if (slow && v > 0)
      v = int(L(v) * k / K);
    assert(-13 * Z < v && v < 13 * Z);
    return v;
  }
};
Knot samples[K + 1][B + 1];
L speeds[K + 1];
const L top = 100000 * Q;
void prepare() {
  for (int k = 0; k <= K; k++) {
    L r = L(W(Q) * k * k * k * k / (L(K) * K * K * K));
    speeds[k] = r;

    for (int j = 0; j <= B; j++) {
      auto a = point(Q * j / B);
      I rho{r, min(Q, r + 1)}, p = score(a, rho, zero, false),
                               u = score(a, rho, one, false) - p;
      assert(far0(p) < 6 * Q && far0(u) < 4 * Q);
      samples[k][j] = {int(truncDown(p.lo)), int(truncUp(p.hi)),
                       int(truncDown(u.lo)), int(truncUp(u.hi))};
    }
  }
  for (int i = 1; i <= K; i++)
    assert(speeds[i] >= speeds[i - 1]);
}
struct Curve {
  int dl, dr, toll;
  int operator()(int k, int l, int r, bool slow) const {
    assert(0 <= l && l <= r && r <= B * step);
    const Knot *row = samples[k];
    auto at = [&](int j) {
      if (!toll)
        return row[j].get(dl, dr, slow, k);
      // At fixed speed, height and weight the corrected cost is affine
      // in D. Take the least of the two whole endpoint expressions.
      auto endpoint = [&](int d) {
        return row[j].get(d, d, slow, k) - int(truncUp(L(toll) * d * quarters(), 64));
      };
      return min(endpoint(dl), endpoint(dr));
    };
    auto interp = [&](int a) {
      int j = a >> shift, b = a & (step - 1), f = at(j);
      return b ? int((L(f) * (step - b) + L(at(j + 1)) * b) / step) - 1 : f;
    };
    int v = min(interp(l), interp(r));
    for (int j = (l >> shift) + 1; j * step < r; j++)
      v = min(v, at(j));
    return v;
  }
};
struct Prices {
  int tr[4 * K];
  int first;
  void build(I x, I d, int toll = 0) {
    assert(-14 <= toll && toll <= 16);
    assert(x.lo >= 0 && x.hi <= Q && far0(d) <= 4 * Q);
    Curve c{int(truncDown(d.lo)), int(truncUp(d.hi)), toll};
    // Use pairs of consecutive speed bins in modes 5 and 6. Both positions
    // in the original tree will point to the same lower price.
    int stride = refinement >= 5 ? 2 : 1;
    int reserve = stride == 2 ? 160 : 220;
    first = 0;
    int last = inf, pl = -1, pr = -1;
    for (int k = 0; k < K; k += stride) {
      L g0 = speeds[k], g1 = speeds[k + stride] + 1;
      if (g1 < x.lo) {
        tr[2 * K + k] = inf;
        first = k + stride;
        continue;
      }
      constexpr int D = B * step;
      auto pin = [&](int i) {
        L g = speeds[i];
        int l = int(W(x.lo) * D / (g + 1)),
            r = g <= x.hi ? D : int((W(x.hi) * D + g - 1) / g);
        return c(i, min(D, l), r, true);
      };
      // At fixed |t|, a slow speed segment can start on a=1.
      // Include both ends of that diagonal whenever it crosses the box.
      if (x.lo >= Q / 12 && k >= (stride == 2 ? 512 : 500)) {
        int a = pl == -1 ? pin(k) : last;
        last = pin(k + stride);
        pl = -2;
        int v = min(a, last);
        if (x.hi >= g0 && x.hi <= g1)
          v = min(v, c(k + stride, D, D, true));
        tr[2 * K + k] = stride == 2 ? v - 121 - 96000000 / (k * k)
                                    : v - 130 - 120000000 / (k * k);
      } else {
        int l = int(W(x.lo) * D / g1),
            r = g0 <= x.hi ? D : int((W(x.hi) * D + g0 - 1) / g0);
        int a = pl == l && pr == r ? last : c(k, l, r, true);
        last = c(k + stride, l, r, true);
        pl = l;
        pr = r;
        tr[2 * K + k] = min(a, last) - reserve;
      }
    }
    int l = int(W(x.lo) * B * step / Q),
        r = int((W(x.hi) * B * step + Q - 1) / Q);
    last = c(0, l, r, false);
    for (int k = 0; k < K; k += stride) {
      int a = c(k + stride, l, r, false);
      tr[4 * K - 1 - k] = min(last, a) - reserve;
      last = a;
    }
    if (stride == 2)
      for (int k = 0; k < K; k += 2) {
        tr[2 * K + k + 1] = tr[2 * K + k];
        tr[4 * K - 2 - k] = tr[4 * K - 1 - k];
      }
    for (int j = 2 * K - 1; j; j--)
      tr[j] = min(tr[2 * j], tr[2 * j + 1]);
  }
  pair<int, int> bins(L g0, L g1) const {
    if (g0 > g1)
      return {0, 0};
    // speeds[i] <= Q*(i/K)^4 <= speeds[i]+1. Reverse the bins for fast rays.
    int a = first, b = 2 * K;
    if (g0 > 0) {
      if (g0 <= Q)
        a = max(a,
                int(lower_bound(speeds, speeds + K + 1, g0 - 1) - speeds) - 1);
      else
        a = max(a, 2 * K - int(upper_bound(speeds, speeds + K + 1,
                                           L(W(Q) * Q / g0)) -
                               speeds));
    }
    if (g1 < Q)
      b = int(upper_bound(speeds, speeds + K + 1, g1) - speeds);
    else if (g1 < top)
      b = min(
          b, 2 * K + 1 -
                 int(lower_bound(speeds, speeds + K + 1, L(W(Q) * Q / g1) - 1) -
                     speeds));
    return {a, b};
  }
  int range(L g0, L g1) const {
    auto [a, b] = bins(g0, g1);
    return getmin(a, b);
  }
  int huge(L m, L n) const {
    assert(m > 10 * Z);
    L u = L(W(Q) * Z / m), v = n == LLONG_MAX ? 0 : L(W(Q) * Z / n);
    int a = 2 * K - int(upper_bound(speeds, speeds + K + 1, u) - speeds);
    int b = min(2 * K,
                2 * K + 1 -
                    int(lower_bound(speeds, speeds + K + 1, v - 1) - speeds));
    return getmin(a, b);
  }
  int getmin(int a, int b) const {
    assert(0 <= a && a <= 2 * K && b >= 0 && b <= 2 * K);
    int v = inf;
    for (int i = 2 * K + a, j = 2 * K + b; i < j; i >>= 1, j >>= 1) {
      if (i & 1)
        v = min(v, tr[i++]);
      if (j & 1)
        v = min(v, tr[--j]);
    }
    return v;
  }
};
} // namespace exact
namespace exact {
constexpr I allPhi{0, pi.hi}, allTo{-1570796326796, 1570796326796},
    allD{-pi.hi, pi.hi}, domain{-Q, Q};
I hull(I a, I b) { return {min(a.lo, b.lo), max(a.hi, b.hi)}; }
I disc(I a, I b) { return point(3 * Q / 4) - sq(a) - sq(b) + a * b; }
// Use a ratio <= 1, even next to a pole.
I phiPt(L y, L x) {
  assert(y >= 0 && (x || y));
  if (x < 0)
    return pi - phiPt(y, -x);
  if (y > x)
    return pi2 - phiPt(x, y);
  L u = W(y) * Q / x;
  // atan1 is pure. Cache the exact integer argument per thread.
  struct Entry {
    L key;
    I angle;
  };
  static_assert(sizeof(unsigned long long) * CHAR_BIT == 64);
  static thread_local Entry memo[8192] = {};
  auto &entry =
      memo[(static_cast<unsigned long long>(u) * 11400714819323198485ULL) >>
           51];
  if (entry.key != u + 1)
    entry = {u + 1, atan1({u, u + 1})};
  return entry.angle;
}
I phiBox(I y, I x) {
  if (y.lo == 0 && x.lo <= 0 && x.hi >= 0)
    return allPhi;
  return {phiPt(x.hi >= 0 ? y.lo : y.hi, x.hi).lo,
          phiPt(x.lo >= 0 ? y.hi : y.lo, x.lo).hi};
}
I incBox(I u, I j) {
  if (u.lo < 0) {
    if (u.hi <= 0)
      return -incBox(-u, j);
    return {-phiBox(point(-u.lo), j).hi, phiBox(point(u.hi), j).hi};
  }
  if (u.lo == 0 && j.lo == 0)
    return {0, pi2.hi};
  return phiBox(u, j);
}
I clippedJ(I a, I b) { return root(pos(disc(a, b))); }
I longitude(I a, I b) {
  if (far0(a) == Q || far0(b) == Q)
    return allPhi;
  I v{pi.hi, 0};
  auto add = [&](L x, L y) {
    v = hull(v,
             phiBox(clippedJ(point(x), point(y)), half - point(x) * point(y)));
  };
  for (L x : {a.lo, a.hi}) {
    for (L y : {b.lo, b.hi})
      add(x, y);
    if (2 * x > b.lo && 2 * x < b.hi)
      add(x, 2 * x);
  }
  for (L y : {b.lo, b.hi})
    if (2 * y > a.lo && 2 * y < a.hi)
      add(2 * y, y);
  return meet(v, allPhi);
}
I inclination(I a, I b) {
  if (far0(a) == Q)
    return allTo;
  I v{pi.hi, -pi.hi};
  for (L y : {b.lo, b.hi}) {
    auto add = [&](I x) {
      v = hull(v, incBox(point(y) - x * half, clippedJ(x, point(y))));
    };
    add(point(a.lo));
    add(point(a.hi));
    if (llabs(y) >= Q / 2) {
      L t = W(Q) * Q / (2 * y);
      I x = meet(a, {t - 1, t + 1});
      if (width(x) >= 0)
        add(x);
    }
  }
  return meet(v, allTo);
}
// phi(a,b) = pi/2 + To(a,b) + e for a positive steep ray.
bool eps(I a, I b, I j, I &e) {
  I q = b + half, u = b - a * half;
  I den = point(3 * Q / 4) * (one + a) - u * q;
  if (den.lo < Q / 32)
    return false;
  e = -incBox(q * j, den);
  return true;
}

// Extremize the concave legality quadratic on the height rectangle.
// Working at 4 Q^2 resolves all stationary abscissas exactly.
I exactDisc(I a, I b) {
  W lo = 4 * W(Q) * Q, hi = -lo;
  auto add = [&](L x, L y) {
    W z = 3 * W(Q) * Q - W(x) * x - W(y) * y + W(x) * y;
    lo = min(lo, z);
    hi = max(hi, z);
  };
  for (L x : {a.lo, a.hi}) {
    for (L y : {b.lo, b.hi})
      add(2 * x, 2 * y);
    if (2 * b.lo <= x && x <= 2 * b.hi)
      add(2 * x, x);
  }
  for (L y : {b.lo, b.hi})
    if (2 * a.lo <= y && y <= 2 * a.hi)
      add(y, 2 * y);
  if (!near0(a) && !near0(b))
    add(0, 0);
  return {L(lo / (4 * Q)) - 1, L(hi / (4 * Q)) + 1};
}
// Boundary of the ellipse contributes zero. Inside it the partial
// derivatives of e have signs of b+1/2 and b^2-b/2+a-1.
I sharpE(I a, I b, I j, I e) {
  I v{pi.hi, -pi.hi};
  if (!j.lo || (b.lo <= -Q / 2 && b.hi >= -Q / 2))
    v = zero;
  for (L x : {a.lo, a.hi}) {
    auto add = [&](I y) {
      I z;
      if (width(y) < 0)
        return;
      bool ok = eps(point(x), y, clippedJ(point(x), y), z);
      v = hull(v, ok ? z : e);
    };
    add(point(b.lo));
    add(point(b.hi));
    I r = root(point(17 * Q / 16 - x));
    add(meet(b, point(Q / 4) + r));
    add(meet(b, point(Q / 4) - r));
  }
  return meet(e, v);
}
bool trim(Shape &t) {
  for (int n = 0; n < 2; n++)
    for (int i = 0; i < 7; i++) {
      auto up = [](I x) {
        if (x.lo <= Q / 2 && x.hi >= Q / 2)
          return Q;
        I a = point(x.hi < Q / 2 ? x.hi : x.lo);
        return (a * half + H * root(one - sq(a))).hi;
      };
      I y{-up(-t[i]), up(t[i])};
      for (int k : {(i + 1) % 7, (i + 6) % 7}) {
        t[k] = meet(t[k], y);
        if (width(t[k]) < 0)
          return false;
      }
    }
  return true;
}
// Reserve the two faces meeting each selected steep ray.
struct Relation {
  int count = 0, sign[7] = {};
  I rhs = pi + pi;
  bool tighten(Shape &f) const {
    for (int n = 0; n < 2; n++)
      for (int i = 0; i < 7; i++)
        if (sign[i]) {
          I w = rhs;
          for (int j = 0; j < 7; j++)
            if (j != i && sign[j])
              w = w - (sign[j] == 1 ? f[j] : -f[j]);
          f[i] = meet(f[i], sign[i] == 1 ? w : -w);
          if (width(f[i]) < 0)
            return false;
        }
    return true;
  }
};
I cs(I d);
bool contract(I a, I &b, I j) {
  I halfA = a * half;
  I square = point(3 * Q / 4) * (one - sq(a)) - sq(j);
  if (square.hi < 0)
    return false;
  I d = root(square);
  I l = meet(b, halfA - d), r = meet(b, halfA + d);
  if (width(l) < 0)
    b = r;
  else if (width(r) < 0)
    b = l;
  else
    b = hull(l, r);
  return width(b) >= 0;
}
bool geometry(Shape &t, Shape &f, Relation &rel, Shape &p) {
  Shape J;
  I rest = pi + pi;
  for (int i = 0; i < 7; i++) {
    I a = t[i], b = t[(i + 1) % 7],
      d = refinement ? exactDisc(a, b) : disc(a, b);
    if (d.hi < 0)
      return false;
    J[i] = root(d);
    p[i] = meet(p[i], longitude(a, b));
    if (width(p[i]) < 0)
      return false;
    rest = rest - p[i];
  }
  if (near0(rest) > 0)
    return false;
  for (int i = 0; i < 7; i++) {
    I a = t[i], b = t[(i + 1) % 7];
    I r = meet(p[i], {rest.lo + p[i].hi, rest.hi + p[i].lo});
    if (width(r) < 0)
      return false;
    if (refinement)
      p[i] = r;
    I den = half - a * b;
    J[i].hi = min(J[i].hi, (root((one - sq(a)) * (one - sq(b))) * r).hi);
    if (den.lo > 0)
      J[i].lo = max(J[i].lo, (den * r).lo);
    if (refinement) {
      I q = cs(r);
      I j2 = (one - sq(a)) * (one - sq(b)) * (one - sq(q));
      if (j2.hi < 0)
        return false;
      J[i] = meet(J[i], root(j2));
    }
    if (width(J[i]) < 0)
      return false;
  }
  if (refinement) {
    for (int j = 0; j < 7; j++) {
      int k = (j + 1) % 7;
      if (!contract(t[j], t[k], J[j]) || !contract(t[k], t[j], J[j]))
        return false;
    }
    rest = pi + pi;
    for (auto y : p)
      rest = rest - y;
  }
  bool used[7] = {};
  for (int i = 0; i < 7; i++) {
    int l = (i + 6) % 7, r = (i + 1) % 7;
    I a = t[i], b = t[r], c = t[l];
    auto to = [&](I x, I j) {
      I y = inclination(a, x);
      if (far0(a) < Q)
        y = meet(y, incBox(x - a * half, j));
      return y;
    };
    I u = to(b, J[i]), v = to(c, J[l]);
    if (width(u) < 0 || width(v) < 0)
      return false;
    f[i] = meet(allD, u + v);
    bool neg = a.hi < 0;
    if (neg)
      a = -a, b = -b, c = -c;
    I e1, e2;
    if (a.lo > 3 * Q / 10 && eps(a, b, J[i], e1) && eps(a, c, J[l], e2)) {
      if (refinement) {
        e1 = sharpE(a, b, J[i], e1);
        e2 = sharpE(a, c, J[l], e2);
        if (width(e1) < 0 || width(e2) < 0)
          return false;
      }
      I offset = pi + e1 + e2;
      I y =
          I{rest.lo + p[i].hi + p[l].hi, rest.hi + p[i].lo + p[l].lo} - offset;
      f[i] = meet(f[i], neg ? -y : y);
      if (a.lo >= 9 * Q / 10 && !used[l] && !used[i] &&
          width(p[i]) + width(p[l]) > width(offset)) {
        used[i] = used[l] = true;
        rel.rhs = rel.rhs - offset;
        rel.sign[i] = neg ? -1 : 1;
        rel.count++;
      }
    }
    if (width(f[i]) < 0)
      return false;
  }
  for (int i = 0; i < 7; i++)
    if (!used[i])
      rel.rhs = rel.rhs - p[i];
  return rel.tighten(f);
}
I cospt(L a) {
  a = llabs(a);
  if (a > pi2.hi) {
    I u = pi - point(a);
    if (u.lo < 0)
      return {-Q, -Q + 10};
    return -I{cospt(u.hi).lo, cospt(u.lo).hi};
  }
  if (a <= Q)
    return sin1(a, true);
  I b = pi2 - point(a);
  if (b.lo < 0)
    return {-10, 10};
  return {sin1(b.lo, false).lo, sin1(b.hi, false).hi};
}
I cs(I d) { return meet(domain, {cospt(far0(d)).lo, cospt(near0(d)).hi}); }
} // namespace exact
namespace exact {

// Pair the inclinations at one ray before propagating back to its two
// neighbours. Only products are needed even at a pole or a closed fold.
bool paired(I &a, I &b, I &c, I radius, I fold, const I (&d)[2]) {
  I w = fold * half, delta = (d[0] - d[1]) * half;
  I sw = cs(pi2 - w), cw = meet(cs(w), {0, Q});
  if (width(cw) < 0)
    return false;
  I cd = meet(cs(delta), {near0(sw), Q});
  I sd = meet(cs(pi2 - delta), {-cw.hi, cw.hi});
  if (width(cd) < 0 || width(sd) < 0)
    return false;
  I diff = (radius + radius) * cw * sd;
  I total = a + (radius + radius) * sw * cd;
  b = meet(b, (total + diff) * half);
  c = meet(c, (total - diff) * half);
  if (width(b) < 0 || width(c) < 0)
    return false;
  b = meet(b, meet(c + diff, total - c));
  if (width(b) < 0)
    return false;
  c = meet(c, meet(b - diff, total - b));
  if (width(c) < 0)
    return false;
  a = meet(a, b + c - (radius + radius) * sw * cd);
  return width(a) >= 0;
}
// For a nonpolar high ray, the inclination and longitude at a neighbour
// of height 1/2 have bounds that persist up to (but exclude) the pole.
bool regularFace(I a, I b, I &angle, I &advance) {
  bool neg = a.hi < 0;
  if (neg)
    a = -a, b = -b, angle = -angle;
  assert(a.lo >= 3 * Q / 4);
  if (a.lo >= Q)
    return false;
  if (b.lo >= Q / 2) {
    angle.lo = max(angle.lo, 0LL);
    advance.lo = max(advance.lo, longitude(point(a.lo), half).lo);
  }
  if (b.hi <= Q / 2) {
    angle.hi = min(angle.hi, inclination(point(a.lo), half).hi);
    advance.hi = min(advance.hi, pi2.hi);
  }
  if (neg)
    angle = -angle;
  return width(angle) >= 0 && width(advance) >= 0;
}
// Reverse the two inclination formulas along an edge. The single
// angle T at a controls both b and the common face area J. When a
// is polar those two constraints reduce to b=a/2 and J=0.
template <size_t Rays>
bool linkPass(array<I, Rays> &t, array<I, Rays> &p, array<I, Rays> &f,
              unsigned regular = 0) {
  constexpr int m = int(Rays);
  array<I, Rays> j;
  for (int i = 0; i < m; i++) {
    I a = t[i], b = t[(i + 1) % m];
    I q = cs(p[i]);
    I z = meet(exactDisc(a, b), (one - sq(a)) * (one - sq(b)) * (one - sq(q)));
    if (z.hi < 0 || width(z) < 0)
      return false;
    j[i] = root(z);
  }
  for (int i = 0; i < m; i++) {
    int l = (i + m - 1) % m, r = (i + 1) % m;
    I a = t[i];
    bool neg = a.hi < 0;
    I radius = H * root(pos(one - sq(a)));
    I d[2], e[2];
    bool have[2];
    for (int k = 0; k < 2; k++) {
      int u = k ? r : l, w = k ? i : l;
      I b = t[u];
      d[k] = inclination(a, b);
      if (far0(a) < Q)
        d[k] = meet(d[k], incBox(b - a * half, j[w]));
      if ((regular >> i & 1U) && !regularFace(a, b, d[k], p[w]))
        return false;
      have[k] =
          near0(a) > 3 * Q / 10 && eps(neg ? -a : a, neg ? -b : b, j[w], e[k]);
      if (have[k]) {
        I v = p[w] - pi2 - e[k];
        d[k] = meet(d[k], neg ? -v : v);
      }
      if (width(d[k]) < 0)
        return false;
    }
    f[i] = meet(f[i], d[0] + d[1]);
    if (width(f[i]) < 0)
      return false;
    if (refinement >= 6 && !paired(t[i], t[l], t[r], radius, f[i], d))
      return false;
    for (int k = 0; k < 2; k++) {
      int u = k ? r : l, w = k ? i : l;
      I theta = meet(d[k], f[i] - d[1 - k]);
      if (width(theta) < 0)
        return false;
      if (have[k]) {
        p[w] = meet(p[w], pi2 + e[k] + (neg ? -theta : theta));
        if (width(p[w]) < 0)
          return false;
      }
      I sine = cs(pi2 - theta);
      t[u] = meet(t[u], a * half + radius * sine);
      if (width(t[u]) < 0)
        return false;
      j[w] = meet(j[w], radius * cs(theta));
      if (width(j[w]) < 0)
        return false;
      if (!contract(t[u], t[i], j[w]))
        return false;
    }
  }
  I rest = pi + pi;
  for (int i = 0; i < m; i++) {
    I a = t[i], b = t[(i + 1) % m];
    p[i] = meet(p[i], phiBox(j[i], half - a * b));
    if (width(p[i]) < 0)
      return false;
    rest = rest - p[i];
  }
  if (near0(rest) > 0)
    return false;
  for (I &y : p)
    y = meet(y, {rest.lo + y.hi, rest.hi + y.lo});
  return true;
}
constexpr L infP = 10000000000000000LL, cap = 1000LL * Z;
I micro(I x) { return {truncDown(x.lo), truncUp(x.hi)}; }
I plus(I a, I b) {
  return {a.lo <= -infP || b.lo <= -infP ? -infP : a.lo + b.lo,
          a.hi >= infP || b.hi >= infP ? infP : a.hi + b.hi};
}
I times(I c, I v) {
  assert(far0(c) <= Z);
  if (far0(v) > 1000000000000LL) {
    W a = min({W(c.lo) * v.lo, W(c.hi) * v.lo, W(c.lo) * v.hi, W(c.hi) * v.hi});
    W b = max({W(c.lo) * v.lo, W(c.hi) * v.lo, W(c.lo) * v.hi, W(c.hi) * v.hi});
    bool left = (v.lo == -infP && c.hi > 0) || (v.hi == infP && c.lo < 0);
    bool right = (v.lo == -infP && c.lo < 0) || (v.hi == infP && c.hi > 0);
    return {left ? -infP : L(a / Z) - 1, right ? infP : L(b / Z) + 1};
  }
  L a = min({c.lo * v.lo, c.hi * v.lo, c.lo * v.hi, c.hi * v.hi});
  L b = max({c.lo * v.lo, c.hi * v.lo, c.lo * v.hi, c.hi * v.hi});
  bool left = (v.lo == -infP && c.hi > 0) || (v.hi == infP && c.lo < 0);
  bool right = (v.lo == -infP && c.lo < 0) || (v.hi == infP && c.hi > 0);
  return {left ? -infP : truncDown(a), right ? infP : truncUp(b)};
}
L isq(L v) {
  assert(v >= 0);
  L u = sqrt(double(v));
  assert(u >= 0 && u < 3000000000LL);
  if (u * u > v)
    u--;
  assert(u * u <= v && (u + 1) * (u + 1) > v);
  return u;
}
I keyD(I a, I d) {
  if (a.hi <= 0 && a.lo < 0)
    return d;
  if (a.lo >= 0 && a.hi > 0)
    return -d;
  return hull(d, -d);
}
// One cache per ray, never shared between threads.
struct Cache {
  static constexpr int maxn = 128;
  struct Entry {
    I a, h;
    int toll;
    Prices value;
  };
  Entry tab[maxn] = {};
  Prices *get(I a, I h, int toll) {
    constexpr L stepD = 100 * M;
    h = {truncDown(h.lo, stepD) * stepD, truncUp(h.hi, stepD) * stepD};
    size_t k = (size_t(a.lo) * 817723111ULL + size_t(a.hi) * 12424169ULL +
                size_t(h.lo / stepD) * 31 + size_t(h.hi / stepD) * 743ULL);
    auto &slot = tab[(k ^ (k >> 23) ^ (k >> 10)) % maxn];
    if (slot.toll != toll || slot.value.tr[1] == 0 || slot.a.lo != a.lo ||
        slot.a.hi != a.hi || slot.h.lo != h.lo || slot.h.hi != h.hi) {
      slot.a = a;
      slot.h = h;
      slot.toll = toll;
      slot.value.build(a, h, toll);
    }
    return &slot.value;
  }
};
#include "star_cone.h"
struct Ray {
  I d, c, s, t, diagP, diagM;
  Cache cache;
  Prices *values = nullptr;
  I a0 = {-2 * Q, -2 * Q}, d0 = {-2 * Q, -2 * Q};
  static bool eq(I a, I b) { return a.lo == b.lo && a.hi == b.hi; }
  int toll0 = 0;
  void setup(I a, I f, int toll) {
    if (eq(a0, a) && eq(f, d0) && toll0 == toll)
      return;
    toll0 = toll;
    a0 = a;
    d0 = f;
    angles(a, f);
    values = cache.get(mag(a), keyD(a, f), toll);
  }
  void angles(I a, I f) {
    I u = cs(f);
    if (refinement) {
      diagP = micro(root(pos((one - u) + (one - u))));
      diagM = micro(root(pos((one + u) + (one + u))));
    }
    d = f;
    c = micro(u);
    s = micro(root(one - sq(u)));
    t = micro(mag(a));
  }
  // x,y are the transverse components toward the next and previous ray.
  int cost(I x, I y) const {
    if (refinement < 10)
      return cost(x, y, *values);
    assert(d.lo >= 0 || d.hi <= 0);
    if (d.hi <= 0)
      x = -x, y = -y;
    L lo, hi;
    if (!cone::interval(x, y, c, lo, hi))
      return inf;
    if (refinement >= 14 && hi == cone::ceiling && lo > 100 * Q) {
      L m, n;
      if (!cone::rescale(x, y, c, lo, m, n))
        return inf;
      if (m > 10 * Z)
        return values->huge(m, n);
    }
    L a = isq(t.lo * t.lo + lo) * Z;
    L b = hi >= cone::ceiling ? top : (isq(t.hi * t.hi + hi) + 1) * Z;
    return values->range(a, b);
  }
  template <class Price> int cost(I x, I y, Price &lookup) const {
    bool pos = d.lo >= 0, neg = d.hi <= 0;
    if (c.hi < 0) {
      if ((pos && (x.hi < 0 || y.hi < 0)) || (neg && (x.lo > 0 || y.lo > 0)))
        return inf;
    }
    I u = plus(x, times(c, y)), v = plus(y, times(c, x));
    if ((pos && (u.hi < 0 || v.hi < 0)) || (neg && (u.lo > 0 || v.lo > 0)))
      return inf;
    I sumXY = plus(x, y);
    if (refinement && ((pos && sumXY.hi < 0) || (neg && sumXY.lo > 0)))
      return inf;
    L m = max(near0(x), near0(y));
    // Large components use a reciprocal speed interval, including zero.
    if (m > L(largeProjection) * Z) {
      L r = LLONG_MAX;
      if (far0(x) < infP && far0(y) < infP && s.lo > 0)
        r = L(min<W>(LLONG_MAX, W(far0(x) + far0(y)) * Z / s.lo + Z + 1));
      return lookup.huge(m, r);
    }
    // The cap weakens lower bounds. An upper bound reaching the cap
    // is discarded. On a singular fold use only the valid side.
    auto low = [&](L w) {
      return w ? min(cap, min(cap, w) * Z / max(1LL, s.hi)) : 0LL;
    };
    auto high = [&](L w) {
      return s.lo == 0 ? cap : min(cap, min(cap, w) * Z / s.lo + 1);
    };
    auto sqr = [](L n) {
      L a = min(cap, n);
      return a * a;
    };
    L lowerP = max(sqr(near0(x)) + sqr(low(near0(v))),
                   sqr(near0(y)) + sqr(low(near0(u))));
    L upperP = min(sqr(far0(x)) + sqr(high(far0(v))),
                   sqr(far0(y)) + sqr(high(far0(u))));
    if (c.hi < 0)
      upperP = min(upperP, sqr(min({cap, far0(x), far0(y)}) * Z / (-c.hi) + 1));
    if (refinement) {
      I diff = plus(x, -y);
      auto lowerFrac = [&](L a, L b) { return min(cap, a) * Z / max(1LL, b); };
      auto upperFrac = [&](L a, L b) {
        return b > 0 && a < 2 * cap ? a * Z / b + 1 : cap;
      };
      lowerP = max(lowerP, sqr(lowerFrac(near0(sumXY), diagP.hi)) +
                               sqr(lowerFrac(near0(diff), diagM.hi)));
      lowerP = max(lowerP, sqr(lowerFrac(near0(diff), Z + c.hi)));
      upperP = min(upperP, sqr(upperFrac(far0(sumXY), diagP.lo)) +
                               sqr(upperFrac(far0(diff), diagM.lo)));
      upperP = min(upperP, sqr(upperFrac(far0(sumXY), Z - c.hi)));
    }
    if (upperP < cap * cap && lowerP > upperP)
      return inf;
    L g0 = isq(sqr(t.lo) + lowerP) * Z;
    L g1 = upperP >= cap * cap ? top : (isq(sqr(t.hi) + upperP) + 1) * Z;
    return lookup.range(g0, g1);
  }
};
using Cells = vector<I>;
using Line = vector<int>;
struct Stage {
  // Each face stores one projection, with the opposite endpoint
  // determined by the sum constraint. The end cells extend to infinity.
  bool forward;
  I m;
  Cells cells;
  vector<int> edge;
  Line thru;
  int rows, cols;
  void init(I a, I b) {
    m = micro((a + b) * diag);
    forward = far0(a) <= far0(b);
    cells.clear();
    L w[] = {-infP, -5000000, -1500000, -600000, -200000, -50000, 0,
             50000, 200000,   600000,   1500000, 5000000, infP};
    for (size_t i = 1; i < size(w); i++)
      cells.push_back({w[i - 1], w[i]});
  }
  I project(I v, bool next) const { return next == forward ? v : plus(m, -v); }
  void fill(const Stage &prev, const Ray &r, const Ray *other) {
    rows = prev.cells.size();
    cols = cells.size();
    edge.resize(rows * cols);
    for (int a = 0; a < rows; a++) {
      I y = prev.project(prev.cells[a], false);
      for (int b = 0; b < cols; b++) {
        I x = project(cells[b], true);
        int price;
        if (other) {
          // At a zero fold X+Y=0. A cell touching the boundary
          // must be tested on both sides.
          int low = r.d.hi <= 0 && x.lo + y.lo > 0 ? inf : r.cost(x, y);
          int high = other->d.lo >= 0 && x.hi + y.hi < 0 ? inf : other->cost(x, y);
          price = min(low, high);
        } else
          price = r.cost(x, y);
        edge[a * cols + b] = price;
      }
    }
  }
  void go(const Line &x, Line &y) {
    y.assign(cols, inf);
    for (int a = 0; a < rows; a++)
      if (x[a] < inf)
        for (int b = 0; b < cols; b++)
          if (edge[a * cols + b] < inf)
            y[b] = min(y[b], x[a] + edge[a * cols + b]);
  }
  void back(const Line &x, Line &y) {
    y.assign(rows, inf);
    for (int a = 0; a < rows; a++)
      for (int b = 0; b < cols; b++)
        if (x[b] < inf && edge[a * cols + b] < inf)
          y[a] = min(y[a], x[b] + edge[a * cols + b]);
  }
  void refine() {
    Cells out;
    for (int j = 0; j < cols; j++)
      if (thru[j] <= limitSum) {
        I v = cells[j];
        L m = (v.lo + v.hi) / 2;
        if (v.lo == -infP || v.hi == infP) {
          L n = near0(v);
          L j = n < 50 * Z ? 3 : (n < 500 * Z ? 5 : 100);
          m = n >= 100000000LL * Z
                  ? v.lo
                  : (v.lo == -infP ? -1 : 1) * min(100000000LL * Z, n * j);
        } else if (near0(v) >= 1000 * Z)
          m = v.lo;
        else if (near0(v) >= 10 * Z && width(v) * 6 < near0(v))
          m = v.lo;
        if (m > v.lo && m < v.hi) {
          out.push_back({v.lo, m});
          out.push_back({m, v.hi});
        } else
          out.push_back(v);
      }
    cells.swap(out);
  }
};
inline int sum(int a, int b) { return a >= inf || b >= inf ? inf : a + b; }
struct Chain {
  Stage e[7];
  Ray ray[7];
  unique_ptr<Ray> upper[7];
  Line x[8], z[8];
  int run(const Shape &t, const Shape &f, int rounds, int maxSize,
          const array<int, 7> &toll) {
    int total = 0;
    const Ray *other[7] = {};
    for (int i = 0; i < 7; i++) {
      bool crosses = f[i].lo < 0 && f[i].hi > 0;
      bool wide = refinement >= 8 && width(f[i]) > Q / 4;
      if ((refinement >= 7 && crosses) || wide) {
        L cut = crosses ? 0 : (f[i].lo + f[i].hi) / 2;
        if (!upper[i])
          upper[i] = make_unique<Ray>();
        ray[i].setup(t[i], {f[i].lo, cut}, toll[i]);
        upper[i]->setup(t[i], {cut, f[i].hi}, toll[i]);
        other[i] = upper[i].get();
        total += min(ray[i].values->tr[1], other[i]->values->tr[1]);
      } else {
        ray[i].setup(t[i], f[i], toll[i]);
        total += ray[i].values->tr[1];
      }
      e[i].init(t[i], t[(i + 1) % 7]);
    }
    int best = total;
    for (int rd = 0; rd < rounds && best <= limitSum; rd++) {
      for (int i = 0; i < 7; i++)
        e[i].fill(e[(i + 6) % 7], ray[i], other[i]);
      int start = 0;
      for (int i = 0; i < 7; i++) {
        if (e[i].cols < e[start].cols)
          start = i;
        e[i].thru.assign(e[i].cols, inf);
      }
      int value = inf;
      int n = e[start].cols;
      // For each possible start cell, the two recurrences bound
      // all closed walks through every intermediate cell.
      for (int b = 0; b < n; b++) {
        x[0].assign(n, inf);
        x[0][b] = 0;
        for (int j = 1; j <= 7; j++)
          e[(start + j) % 7].go(x[j - 1], x[j]);
        int v = x[7][b];
        value = min(value, v);
        if (v > limitSum)
          continue;
        e[start].thru[b] = v;
        z[7] = x[0];
        for (int j = 6; j > 0; j--) {
          int i = (start + j) % 7;
          e[(i + 1) % 7].back(z[j + 1], z[j]);
          for (int k = 0; k < e[i].cols; k++)
            e[i].thru[k] = min(e[i].thru[k], sum(x[j][k], z[j][k]));
        }
      }
      best = max(best, value);
      if (best > limitSum || rd + 1 == rounds)
        break;
      for (auto &u : e) {
        u.refine();
        if (int(u.cells.size()) > maxSize)
          return best;
        assert(!u.cells.empty());
      }
    }
    return best;
  }
};
} // namespace exact
using namespace exact;
int maxnodes = 100, rounds = 12, maxSize = 32;

#include "star_cap.h"
#include "star_charge.h"
struct Branch {
  bool useCap = false;
  Chain test;
  int visits = 0, levels = 0;
  struct Frame {
    Shape q, f, p = {allPhi, allPhi, allPhi, allPhi, allPhi, allPhi, allPhi};
    Relation rel;
    bool setup() { return trim(q) && geometry(q, f, rel, p); }
    // Only used to choose a splitting axis.
    L metric() {
      L value = 0;
      for (int j = 0; j < 7; j++)
        value += (rel.count >= 2 && rel.sign[j] ? 1 : 10) * width(f[j]) +
                 width(q[j]) * (far0(q[j]) > Q / 8 ? 35 : 9);
      if (rel.count >= 2)
        value += 15 * width(rel.rhs);
      return value;
    }
  };
  bool recurse(Frame v, int dep, int layers = 0) {
    visits++;
    levels = max(levels, dep);
    if (visits > maxnodes || dep > (refinement >= 4 ? 128 : 70))
      return false;

    if (refinement >= 2)
      for (int pass = 0; pass < 5; pass++) {
        L old = v.metric();
        if (!linkPass(v.q, v.p, v.f, regular) || !v.rel.tighten(v.f))
          return true;
        if (old - v.metric() < 1 + old / 300)
          break;
      }
    array<int, 7> toll{};
    int credit = 0;
    if (useCap && !balanced::adjust(v.q, v.f, v.rel, toll, credit))
      return true;
    if (refinement >= 4 && !chord::adjust(v.q, v.f, v.rel, toll, credit, 16))
      return true;
    // The correction is outside the speed weight. Both the fold term
    // and its compensating lower bound use the same nonnegative factor.
    credit = int(truncDown(L(credit) * quarters(), 4));
    limitSum -= credit;
    int ans = test.run(v.q, v.f, rounds, maxSize, toll);
    bool closed = ans > limitSum;
    limitSum += credit;
    if (closed)
      return true;

    int k = -1;
    L w = max(15 * Q / 1000, width(v.rel.rhs) / 2);
    if (v.rel.count >= 2 && layers < 16)
      for (int j = 0; j < 7; j++)
        if (v.rel.sign[j] && width(v.f[j]) > w) {
          k = j;
          w = width(v.f[j]);
        }
    if (k >= 0) {
      for (int i = 0; i < 2; i++) {
        Frame b = v;
        L m = (b.f[k].lo + b.f[k].hi) / 2;
        (i ? b.f[k].lo : b.f[k].hi) = m;
        if (b.rel.tighten(b.f) && !recurse(b, dep + 1, layers + 1))
          return false;
      }
      return true;
    }
    L best = LLONG_MAX;
    Frame keep[2];
    bool use[2] = {};
    int next = -1;
    for (int j = 0; j < (refinement ? 14 : 7); j++) {
      if (j >= 7 &&
          (v.p[j - 7].hi > Q * 6 / 10 || width(v.p[j - 7]) < Q / 10000))
        continue;
      if (j < 7 && width(v.q[j]) < 2)
        continue;
      Frame b[2];
      bool ok[2];
      L s = 0;
      for (int i = 0; i < 2; i++) {
        b[i].q = v.q;
        if (refinement)
          b[i].p = v.p;
        auto &x = j < 7 ? b[i].q[j] : b[i].p[j - 7];
        (i ? x.lo : x.hi) = (x.lo + x.hi) / 2;
        ok[i] = b[i].setup();
        if (ok[i] && (refinement || layers)) {
          for (int z = 0; z < 7; z++) {
            b[i].f[z] = meet(b[i].f[z], v.f[z]);
            if (width(b[i].f[z]) < 0)
              ok[i] = false;
          }
          if (ok[i])
            ok[i] = b[i].rel.tighten(b[i].f);
        }
        if (ok[i])
          s += b[i].metric();
      }
      if (!ok[0] && !ok[1])
        return true;
      if (s < best) {
        next = j;
        best = s;
        for (int i = 0; i < 2; i++) {
          use[i] = ok[i];
          if (ok[i])
            keep[i] = b[i];
        }
      }
    }
    if (next < 0)
      return false;
    for (int i = 0; i < 2; i++)
      if (use[i] && !recurse(keep[i], dep + 1, layers))
        return false;
    return true;
  }
  // Bit i means that the witness at ray i is strictly nonpolar.
  // Its closed height enclosure may still reach the pole.
  unsigned regular = 0;
  bool poles(Shape q, int i, unsigned mask) {
    while (i < 7 && (far0(q[i]) < Q || near0(q[i]) < 3 * Q / 4))
      i++;
    if (i == 7) {
      Frame f;
      f.q = q;
      regular = mask;
      return !f.setup() || recurse(f, 0);
    }
    if (width(q[i]) > 0 && !poles(q, i + 1, mask | (1U << i)))
      return false;
    L pole = q[i].lo > 0 ? Q : -Q;
    q[i] = point(pole);
    for (int j : {(i + 1) % 7, (i + 6) % 7}) {
      q[j] = meet(q[j], point(pole / 2));
      if (width(q[j]) < 0)
        return true;
    }
    return poles(q, i + 1, mask);
  }
  bool prove(Shape q) {
    visits = levels = 0;
    regular = 0;
    useCap = refinement == 3 && balanced::orient(q);
    if (refinement >= 9)
      return poles(q, 0, 0);
    if (useCap) {
      for (int i = 0; i < 7; i++)
        if (!balanced::high(i)) {
          q[i] = meet(q[i], {-Q / 4, 19 * Q / 20});
          if (width(q[i]) < 0)
            return true;
        }
    }
    Frame f;
    f.q = q;
    return !f.setup() || recurse(f, 0);
  }
};
struct Request {
  int id, threshold;
  Shape t;
};
#ifndef SEVEN_CHAIN_LIBRARY
int main(int argc, char **argv) {
  assert(argc >= 4 && argc <= 6);
  if (argc == 6)
    refinement = atoi(argv[5]);
  assert(refinement >= 0 && refinement <= 14);
  if (argc >= 5)
    largeProjection = atoi(argv[4]);
  assert(largeProjection >= 10 && largeProjection <= 500);
  maxnodes = atoi(argv[1]);
  maxSize = atoi(argv[2]);
  rounds = atoi(argv[3]);
  assert(0 < maxnodes && maxnodes <= 100000000 && 12 <= maxSize &&
         maxSize <= 500 && 1 <= rounds && rounds <= 64);
  assert(4764940 * M + root(point(5 * Q)).lo - 7 * Q > 1007900000LL);
  int n = 0;
  assert(scanf("%d", &n) == 1 && n > 0 && n <= 1000000);
  vector<Request> requests(n);
  for (auto &r : requests) {
    assert(scanf("%d%d", &r.id, &r.threshold) == 2);
    assert(r.threshold >= 4764940 && r.threshold < 50 * Z);
    for (auto &t : r.t) {
      assert(scanf("%lld%lld", &t.lo, &t.hi) == 2);
      assert(t.lo >= -Q && t.hi <= Q && t.lo <= t.hi);
    }
  }
  char q;
  assert(scanf(" %c", &q) == EOF && !ferror(stdin));
  if (refinement >= 5)
    curvature::verify();
  prepare();
  int done = 0;
#ifdef _OPENMP
#pragma omp parallel reduction(+ : done)
#endif
  {
    auto branch = make_unique<Branch>();
#ifdef _OPENMP
#pragma omp for schedule(dynamic)
#endif
    for (int j = 0; j < n; j++) {
      auto &r = requests[j];
      limitSum = r.threshold;
      bool proved = branch->prove(r.t);
      if (proved)
        done++;
      printf("%d %s %d %d\n", r.id, proved ? "proved" : "OPEN", branch->visits,
             branch->levels);
      fflush(stdout);
    }
  }
  return done == n ? 0 : 1;
}
#endif
