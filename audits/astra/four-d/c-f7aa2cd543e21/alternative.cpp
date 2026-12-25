// Astra, c-f7aa2cd543e21 and c-0ee8de8993028.
// A different continuous box cover. Coordinates v,z,a,b,c with r=v^4,
// and each height t = Q up to 1 or 2-1/Q above 1. No calls to the owner's programs or libm
// transcendentals.
#include <algorithm>
#include <array>
#include <cassert>
#include <cfenv>
#include <cfloat>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <limits>
#include <omp.h>
#include <vector>
#if defined(__FAST_MATH__) || defined(NDEBUG)
#error Strict binary64 and assertions required
#endif
using namespace std;
static_assert(numeric_limits<double>::is_iec559 && FLT_EVAL_METHOD == 0 && DBL_MANT_DIG == 53);
constexpr double PI = 0x1.921fb54442d18p1;
struct I {
  double a, b;
  I(double l = 0) : I(l, l) {}
  I(double l, double u) : a(l), b(u) { assert(a <= b && a >= -1e100 && b <= 1e100); }
  double width() const { return b - a; }
  double mag() const { return max(abs(a), abs(b)); }
  double center() const { return (a + b) / 2; }
};
I wide(double l, double u) {
  return {l - (abs(l) * 1.5e-15 + 1e-90), u + (abs(u) * 1.5e-15 + 1e-90)};
}
I rounded(double t) { return wide(t, t); }
I pos(I x) { return {max(x.a, 0.), x.b}; }
I unit(I x) { return {max(x.a, 0.), min(x.b, 1.)}; }
I operator+(I x, I y) { return wide(x.a + y.a, x.b + y.b); }
I operator-(I x) { return {-x.b, -x.a}; }
I operator-(I x, I y) { return x + (-y); }
I operator*(I x, I y) {
  double a = x.a * y.a, b = x.a * y.b, c = x.b * y.a, d = x.b * y.b;
  return wide(min(min(a, b), min(c, d)), max(max(a, b), max(c, d)));
}
I recip(I x) {
  assert(x.a > 0);
  return wide(1 / x.b, 1 / x.a);
}
I absval(I x) { return {max({0., x.a, -x.b}), x.mag()}; }
I sq(I x) {
  I t = absval(x);
  return pos(wide(t.a * t.a, t.b * t.b));
}
I root(I x) { return pos(wide(sqrt(x.a), sqrt(x.b))); }

// Two half-angle steps, then 12 terms. Input y >= 0.
double direction(double y, double x) {
  assert(y >= 0 && (y > 0 || x != 0));
  double z = min(y, abs(x)) / max(y, abs(x));
  for (int i = 0; i < 2; i++)
    z = z / (1 + sqrt(1 + z * z));
  assert(z <= .2);
  double r = 0, u = z * z;
  for (int i = 11; i >= 0; --i)
    r = 1. / (2 * i + 1) - u * r;
  double a = 4 * z * r;
  if (y > abs(x))
    a = PI / 2 - a;
  if (x < 0)
    a = PI - a;
  return a;
}
I angle(I y, I x) {
  assert(y.a >= 0);
  if (y.a == 0 && x.a <= 0 && x.b >= 0)
    return {0, PI + 1e-14};
  return wide(direction(x.b >= 0 ? y.a : y.b, x.b) - 4e-14,
              direction(x.a >= 0 ? y.b : y.a, x.a) + 4e-14);
}
// Range reduced log and exponential. All nonzero bases are in [2^-80,1].
double scalar_pow(double x, double a) {
  if (a == 0)
    return 1;
  if (x == 0)
    return 0;
  assert(x >= 0x1p-80 && x <= 1 && a >= 0 && a <= 3.01);
  int k;
  double m = frexp(x, &k);
  if (m < .7071067811865476) {
    m *= 2;
    --k;
  }
  double z = (m - 1) / (m + 1), v = z * z, h = 0;
  assert(abs(z) < .172 && k >= -80 && k <= 0);
  for (int i = 10; i >= 0; --i)
    h = 1. / (2 * i + 1) + v * h;
  double n = a * k;
  int j = int(n - .5);
  double b = ((n - j) * 0x1.62e42fefa39efp-1 + a * (2 * z * h)) / 8;
  assert(abs(b) < .18);
  double t = 1;
  for (int i = 12; i >= 1; --i)
    t = 1 + b * t / i;
  t *= t;
  t *= t;
  t *= t;
  return ldexp(t, j);
}
I power(I x, I a) {
  x = unit(x);
  double lo = scalar_pow(x.a, a.b), hi = scalar_pow(x.b, a.a);
  return unit(wide(lo * (1 - 3e-13), hi * (1 + 3e-13)));
}

I S, base, extra;
const I h = rounded(sqrt(.75)), rt = rounded(sqrt(3.)), hp = rounded(PI / 2);
int rule;
struct Vertex {
  I A, W, G, T, U;
  I Aw, At, Tw, Tt, Uw, Ut;
  bool frozen;
};
// freeze is -1 for auto, 0 for ordinary, 1 for retaining a parent's lower T.
template <bool deriv> Vertex vertex(I w, I t, int freeze = -1, double fixedT = 0) {
  Vertex f{};
  I c(min(1., (2 - t).a), min(1., (2 - t).b));
  t = I(min(1., t.a), min(1., t.b));
  I d = w + .5, e = 1 + .5 * w, dc = d * c, ec = e * c;
  I P = sq(dc) + sq(t), D = sq(ec) + sq(t);
  I R = root(.75 * sq(c) + P), ir = recip(R);
  f.A = unit(h * c * ir);
  f.W = recip(power(f.A, S));
  f.U = angle(pos(ec), t);
  f.frozen = freeze < 0 ? (P.a <= 0 || (P.a < .007 && P.b > 1.7 * P.a)) : freeze;
  if (f.frozen) {
    I k = 3 * recip(rt * R + 1.5 * c);
    I gamma = angle(pos(2 * ec + sq(t) * k), t * (1 - dc * k));
    f.T = freeze < 0 ? (angle(t, dc) - hp).a : fixedT;
    f.G = gamma + f.T - base;
  } else {
    assert(P.a > 0);
    f.G = angle(pos(rt * t * R), 2 * dc * ec + sq(t)) - base;
    f.T = angle(t, dc) - hp;
  }
  if constexpr (deriv) {
    I iD = recip(D), iR2 = sq(ir);
    f.Aw = -(f.A * dc * c * iR2);
    f.At = -(h * t * ir * iR2);
    f.Uw = .5 * t * c * iD;
    f.Ut = -e * iD;
    // In the frozen case these two entries represent (A-1)dT.
    I m = f.frozen ? -ir * recip(R + h * c) : recip(P);
    f.Tw = -(t * c * m);
    f.Tt = d * m;
  }
  return f;
}
struct Edge {
  I value, da, db, dv;
};
// J = v X^-s (Y L(u)+X N(u)), u=|v|X. Independent of the absolute speed scale.
template <bool deriv> Edge edge(I a, I b, I v) {
  I X(max(a.a, b.a), max(a.b, b.b)), Y(min(a.a, b.a), min(a.b, b.b));
  I U = unit(absval(v) * X), U2 = sq(U), P = recip(power(X, S));
  I l0, l2, n0, n1, n2;
  double i, j, k;
  if (rule == 1) {
    l0 = rounded(.862);
    l2 = -rounded(.921) * U2;
    n0 = -rounded(.29) * root(U);
    n1 = rounded(.975) * U;
    n2 = rounded(.312) * sq(U2) * U;
    i = .5;
    j = 1;
    k = 5;
  } else {
    l0 = rounded(rule == 2 ? .91 : 1.013);
    l2 = -rounded(rule == 2 ? 1. : 1.107) * U2;
    n0 = rounded(rule == 2 ? .732 : .100) * U2;
    n1 = rounded(rule == 2 ? .594 : 1.557) * U2 * U;
    n2 = -rounded(rule == 2 ? .352 : .705) * sq(U2) * U;
    i = 2;
    j = 3;
    k = 5;
  }
  I L = l0 + l2, N = n0 + n1 + n2;
  Edge f{};
  f.value = v * P * (Y * L + X * N);
  if constexpr (deriv) {
    I Xdir = v * P *
             (unit(Y * recip(X)) * (-S * l0 + (2 - S) * l2) + ((i + 1) - S) * n0 +
              ((j + 1) - S) * n1 + ((k + 1) - S) * n2);
    I Ydir = v * P * L;
    f.dv = P * (Y * (l0 + 3 * l2) + X * ((i + 1) * n0 + (j + 1) * n1 + (k + 1) * n2));
    if (a.a > b.b) {
      f.da = Xdir;
      f.db = Ydir;
    } else if (b.a > a.b) {
      f.da = Ydir;
      f.db = Xdir;
    } else
      f.da = f.db = I(min(Xdir.a, Ydir.a), max(Xdir.b, Ydir.b));
  }
  return f;
}
using Box = array<I, 5>;
struct Result {
  I bound;
  Box slopes;
  Vertex f[3];
};
template <bool deriv> Result evaluate(Box x, int sign, const Result *parent = nullptr) {
  Result y{};
  I v = x[0], z = x[1], r = unit(sq(sq(v))), factor = power(v, extra), m = unit(v * factor);
  I w[] = {r * z, sign * r, sign * z};
  for (int i = 0; i < 3; i++)
    y.f[i] = vertex<deriv>(w[i], x[i + 2], parent ? int(parent->f[i].frozen) : -1,
                           parent ? parent->f[i].T.a : 0.);
  const Vertex &a = y.f[0], &b = y.f[1], &c = y.f[2];
  Edge E = edge<deriv>(a.A, b.A, 1), F = edge<deriv>(unit(r * b.A), c.A, 1),
       G = edge<deriv>(unit(r * a.A), c.A, z);
  I dE = -a.T - b.T, dF = sign * b.U - c.T, dG = a.U + sign * c.U;
  I tail = c.W * c.G + dF * F.value + dG * G.value;
  y.bound = a.W * a.G + b.W * b.G + dE * E.value + m * tail;
  if constexpr (deriv) {
    if (y.bound.a > 0)
      return y;
    // Accumulate the two scaled edge contributions at each corner.
    I J[] = {E.value, E.value, m * F.value};
    I V[] = {m * G.value, sign * m * F.value, sign * m * G.value};
    I D[] = {dE * E.da + m * r * dG * G.da, dE * E.db + m * r * dF * F.da,
             m * (dF * F.db + dG * G.db)};
    I dw[3];
    for (int i = 0; i < 3; i++) {
      auto &f = y.f[i];
      I W = i == 2 ? m * f.W : f.W;
      I fa = D[i] - S * W * f.G * recip(f.A), ft = f.frozen ? W : W * f.A - J[i],
        fu = V[i] - W * f.A * w[i];
      dw[i] = fa * f.Aw + ft * f.Tw + fu * f.Uw;
      y.slopes[i + 2] = fa * f.At + ft * f.Tt + fu * f.Ut;
    }
    I dr = dw[0] * z + sign * dw[1] + m * (dG * G.da * a.A + dF * F.da * b.A);
    y.slopes[0] = 4 * v * sq(v) * dr + 4 * S * factor * tail;
    y.slopes[1] = r * dw[0] + sign * dw[2] + m * G.dv * dG;
  }
  return y;
}

struct Stats {
  long long seen = 0, plain = 0, mean = 0, frozen = 0;
  int depth = 0;
};
void visit(Box b, int sign, int depth, Stats &s) {
  ++s.seen;
  s.depth = max(s.depth, depth);
  auto y = evaluate<true>(b, sign);
  bool frozen = y.f[0].frozen || y.f[1].frozen || y.f[2].frozen;
  s.frozen += frozen;
  if (y.bound.a > 0) {
    ++s.plain;
    return;
  }
  I error = 0;
  Box mid;
  double best = -1;
  int split = -1;
  for (int i = 0; i < 5; ++i) {
    const I d = y.slopes[i];
    if (!frozen && (d.a > 0 || d.b < 0))
      b[i] = d.a > 0 ? b[i].a : b[i].b;
    mid[i] = b[i].center();
    assert(b[i].a <= mid[i].a && mid[i].a <= b[i].b);
    error = error + (b[i] - mid[i]) * d;
    double cost = b[i].width() * (.01 + min(30., d.mag()));
    if (cost > best && mid[i].a > b[i].a && mid[i].a < b[i].b) {
      best = cost;
      split = i;
    }
  }
  auto center = evaluate<false>(mid, sign, &y);
  if ((center.bound + error).a > 0) {
    ++s.mean;
    return;
  }
  if (split < 0 || depth > 236) {
    fprintf(stderr, "unproved sign %d depth %d, %.12g..%.12g\n", sign, depth, center.bound.a,
            center.bound.b);
    for (auto x : b)
      fprintf(stderr, " %.15g..%.15g\n", x.a, x.b);
    abort();
  }
  Box left = b;
  left[split].b = mid[split].a;
  b[split].a = mid[split].a;
  visit(left, sign, depth + 1, s);
  visit(b, sign, depth + 1, s);
}
int main(int argc, char **argv) {
  assert(argc == 4 && fegetround() == FE_TONEAREST);
  rule = atoi(argv[1]);
  long long n = atoll(argv[2]), margin = atoll(argv[3]);
  assert(1 <= rule && rule <= 3 && 250000000 <= n && n <= 1000000000 && 0 < margin &&
         margin <= 23000000000LL);
  S = rounded(n / 1e9);
  extra = n == 250000000 ? I(0) : rounded((4 * n - 1000000000LL) / 1e9);
  base = rounded(PI) * recip(7) * 2 + rounded(margin / 1e12);
  // Uniform starting cells chosen independently of any slope decisions.
  constexpr int jobs = 1024;
  vector<Stats> stats(jobs);
#pragma omp parallel for schedule(dynamic, 1)
  for (int i = 0; i < jobs; i++) {
    assert(fegetround() == FE_TONEAREST);
    Box box = {I(0, 1), I(-1, 1), I(0, 1.999755859375), I(0, 1.999755859375), I(0, 1.999755859375)};
    for (int l = 1; l < 10; ++l) {
      I &x = box[(l - 1) % 5];
      if ((i >> l) & 1)
        x.a = x.center();
      else
        x.b = x.center();
    }
    visit(box, (i & 1) ? 1 : -1, 0, stats[i]);
  }
  Stats all;
  for (auto t : stats) {
    assert(t.plain + t.mean > 0 && 2 * (t.plain + t.mean) == t.seen + 1);
    all.seen += t.seen;
    all.plain += t.plain;
    all.mean += t.mean;
    all.frozen += t.frozen;
    all.depth = max(all.depth, t.depth);
  }
  printf("%d %lld %lld %lld %lld %lld %lld %d\n", rule, n, margin, all.seen, all.plain, all.mean,
         all.frozen, all.depth);
}
