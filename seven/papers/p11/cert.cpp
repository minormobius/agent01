// Paper 11, endpoint verifier. Build and replay through check.py.
// The five coordinates are r, z and three independent height coordinates.
// Bit j in mask denotes a reciprocal height. Bit j in relax freezes T
// at a lower bound for the entire parent box (see the pole lemma).
#include <algorithm>
#include <array>
#include <atomic>
#include <cfenv>
#include <cfloat>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <limits>
#include <vector>
#ifdef __FAST_MATH__
#error Do not enable fast math.
#endif
static_assert(std::numeric_limits<double>::is_iec559 && DBL_MANT_DIG == 53 && FLT_EVAL_METHOD == 0);

#include <omp.h>
using namespace std;
constexpr double pi = 3.141592653589793;
struct I {
  double l, h;
  I(double x = 0) : I(x, x) {}
  I(double x, double y) : l(x), h(y) {
    if (!(x <= y && x >= -1e120 && y <= 1e120))
      abort();
  }
  double wid() const { return h - l; }
  double mid() const { return (h + l) * .5; }
  double rad() const { return max(abs(l), abs(h)); }
};
inline I out(double l, double h) {
  return {l - (abs(l) * 6.e-15 + 1e-85), h + (abs(h) * 6.e-15 + 1e-85)};
}
inline I cn(double c) { return out(c, c); }
inline I operator+(I a, I b) { return out(a.l + b.l, a.h + b.h); }
inline I operator-(I a, I b) { return out(a.l - b.h, a.h - b.l); }
inline I operator-(I a) { return {-a.h, -a.l}; }
inline I operator*(I a, I b) {
  double x = a.l * b.l, y = a.l * b.h, z = a.h * b.l, w = a.h * b.h;
  return out(min(min(x, y), min(z, w)), max(max(x, y), max(z, w)));
}
inline I pos(I x) { return {max(0., x.l), max(0., x.h)}; }
inline I sq(I x) {
  return pos(out(x.l <= 0 && x.h >= 0 ? 0 : min(x.l * x.l, x.h * x.h), x.rad() * x.rad()));
}
inline I ab(I x) { return {x.l <= 0 && x.h >= 0 ? 0 : min(abs(x.l), abs(x.h)), x.rad()}; }
inline I inv(I x) {
  if (x.l <= 0)
    abort();
  return out(1. / x.h, 1. / x.l);
}
inline I root(I x) { return pos(out(sqrt(x.l), sqrt(x.h))); }
inline I hull(I a, I b) { return {min(a.l, b.l), max(a.h, b.h)}; }
inline I intersect(I a, I b) { return {max(a.l, b.l), min(a.h, b.h)}; }
// Only elementary arithmetic, sqrt, exact binary rescalings and comparisons.
// See the paper for the roundoff budgets in these two positive-quadrant functions.
double atan_series(double y, double x) {
  if (y < 0 || (y == 0 && x == 0))
    abort();
  bool left = x < 0;
  x = abs(x);
  bool swap = x < y;
  double t = swap ? x / y : y / x;
  bool reduce = t > .5;
  if (reduce)
    t = (t - 1) / (t + 1);
  double b = -t * t, p = 0;
  for (int j = 27; j >= 0; --j)
    p = 1. / (2 * j + 1) + b * p;
  double a = t * p;
  if (reduce)
    a += pi / 4;
  if (swap)
    a = pi / 2 - a;
  if (left)
    a = pi - a;
  return a;
}
double power_series(double x, double s) {
  if (x == 0)
    return 0.;
  if (!(x >= 0x1p-80 && x <= 1 && s > .24 && s < 1.01))
    abort();
  int k;
  double a = 2 * frexp(x, &k);
  --k;
  double z = (a - 1) / (a + 1), zz = z * z, p = 0;
  for (int j = 19; j >= 0; --j)
    p = 1. / (2 * j + 1) + zz * p;
  double ks = k * s;
  int j = int(ks);
  double b = (ks - j) * 0.6931471805599453094 + s * (2 * z * p);
  double v = 1;
  for (int i = 20; i >= 1; --i)
    v = 1. + b * v / i;
  return ldexp(v, j);
}
inline I pw(I x, I s) {
  x = intersect(x, I(0, 1));
  double a = power_series(x.l, s.h), b = power_series(x.h, s.l);
  return pos(out(a - a * 1.e-12, b + b * 1.e-12));
}
inline I angle(I y, I x) {
  y = pos(y);
  if (x.l <= 0 && x.h >= 0 && y.l <= 0)
    return {0, pi + 1e-14};
  return out(atan_series(x.h > 0 ? y.l : y.h, x.h) - 1e-13,
             atan_series(x.l > 0 ? y.h : y.l, x.l) + 1e-13);
}
I S, threshold;
const I H = cn(sqrt(.75)), RT = cn(sqrt(3.)), halfpi = cn(pi / 2.);
struct C {
  I a, B, T, U, g, tw, th, uw, uh, aw, ah;
  bool pole;
};
template <bool deriv> inline C corner(I w, I h, bool high, bool relax) {
  // Q=h or Q=1/h.  d=w+.5, e=1+w/2, R^2=.75+d^2+Q^2
  I d = w + .5, e = 1 + w * .5, d2 = sq(d), e2 = sq(e), q2 = sq(h), c = high ? h : I(1),
    q = high ? I(1) : h;
  I c2 = high ? q2 : I(1), n2 = high ? I(1) : q2;
  I P = d2 * c2 + n2, D = e2 * c2 + n2;
  I R2 = pos((.75 + d2) * c2 + n2), R = root(R2), ir = inv(R);
  C f{};
  f.a = intersect(H * c * ir, I(0, 1));
  f.B = inv(pw(f.a, S));
  f.T = angle(q, c * d) - halfpi; // atan2(q,d) - pi/2
  f.U = angle(c * e, q);
  I ph = angle(RT * q * R, 2 * d * e * c2 + n2);
  f.g = ph - threshold;
  f.pole = relax;
  if (relax) {
    I k = 3. * inv(RT * R + 1.5);
    I gamma = angle(2. * e + q2 * k, q * (1. - d * k));
    f.g = gamma - threshold; // Frozen T added below in calc.
  }
  if constexpr (deriv) {
    I id = inv(D);
    f.aw = -(f.a * d * c2 * inv(R2));
    f.ah = high ? H * ir * inv(R2) : -(f.a * q * inv(R2));
    f.uw = .5 * q * c * id;
    f.uh = (high ? e : -e) * id;
    if (relax) {
      I fact = ir * inv(R + H);
      f.tw = q * fact;
      f.th = -(d * fact);
    } else {
      I ip = inv(P);
      f.tw = -q * c * ip;
      f.th = (high ? -d : d) * ip;
    }
  }
  return f;
}
// Coefficients of x*rho, x^3, -x^3*rho, x^4, -x^6.
#ifdef QUARTER
constexpr double A1 = 1.013, A3 = .100, B3 = 1.107, A4 = 1.557, A6 = .705;
#else
constexpr double A1 = .91, A3 = .732, B3 = 1., A4 = .594, A6 = .352;
#endif
struct K {
  I val, j, k, v;
};
template <bool grad, bool V> inline K edge(I a, I b, I z) {
  // Return J_z(a,b) and its two argument slopes. For the third edge
  // also return the derivative in z. Enclose both orders across a tie.
  I x(max(a.l, b.l), max(a.h, b.h)), y(min(a.l, b.l), min(a.h, b.h));
  I X = inv(pw(x, S));
  I u = V ? ab(z) * x : x;
  I u2 = sq(u);
  I F = z * ((cn(A1) - cn(B3) * u2) * y + x * u2 * (cn(A3) + u * (cn(A4) - cn(A6) * u2)));
  K f{};
  f.val = intersect(F * X, I(-.97400000001, .97400000001) * X);
  if constexpr (grad) {
    I dx = X * z *
           (u2 * ((3 - S) * cn(A3) + u * ((4 - S) * cn(A4) - (6 - S) * cn(A6) * u2)) -
            (S * cn(A1) + (2 - S) * cn(B3) * u2) * intersect(y * inv(x), I(0, 1)));
    I dy = X * z * (cn(A1) - cn(B3) * u2);
    if (a.l > b.h) {
      f.j = dx;
      f.k = dy;
    } else if (b.l > a.h) {
      f.j = dy;
      f.k = dx;
    } else
      f.j = f.k = hull(dx, dy);
    if constexpr (V)
      f.v = X * ((cn(A1) - cn(3 * B3) * u2) * y +
                 x * u2 * (cn(3 * A3) + u * (cn(4 * A4) - cn(6 * A6) * u2)));
  }
  return f;
}
using Box = array<I, 5>;
struct Eval {
  I value;
  Box dg;
  I bound[3];
};
template <bool grad> inline Eval calc(Box b, int mask, int sig, int relax, I *lows = nullptr) {
  auto [r, z, q0, q1, q2] = b;
  I w[3] = {r * z, sig * r, sig * z};
  I m = pw(r, S);
  C f[3];
  for (int j = 0; j < 3; j++) {
    f[j] = corner<grad>(w[j], b[j + 2], (mask >> j) & 1, (relax >> j) & 1);
  }
  Eval e{};
  for (int j = 0; j < 3; j++)
    if (relax >> j & 1) {
      auto &z = f[j];
      I u = lows ? lows[j] : I(z.T.l);
      e.bound[j] = u;
      z.g = z.g + u;
      z.T = u;
    }
  auto &A = f[0];
  auto &B = f[1];
  auto &C = f[2];
  K l = edge<grad, false>(A.a, B.a, 1), k = edge<grad, false>(pos(r * B.a), C.a, 1),
    n = edge<grad, true>(pos(r * A.a), C.a, z);
  I L = -(A.T + B.T), M = sig * B.U - C.T, N = A.U + sig * C.U;
  I last = C.B * C.g + k.val * M + n.val * N;
  e.value = A.B * A.g + B.B * B.g + l.val * L + m * last;
  if constexpr (grad) {
#ifndef CHECK_SLOPES
    if (e.value.l > 0)
      return e;
#endif
    I da[3] = {l.j * L + m * r * n.j * N, l.k * L + m * r * k.j * M, m * (k.k * M + n.k * N)};
    I dt[3] = {-l.val, -l.val, -m * k.val}, du[3] = {m * n.val, m * sig * k.val, m * sig * n.val};
    I dw[3];
    for (int j = 0; j < 3; j++) {
      auto &g = f[j];
      I scale = j == 2 ? m : I(1), W = scale * g.B;
      I a = da[j] - S * W * g.g * inv(g.a);
      // d phi = a (dT - w dU). At a relaxed pole, tw,th
      // already incorporate the factor a-1, so use W directly.
      I t = g.pole ? W : W * g.a + dt[j], u = du[j] - W * g.a * w[j];
      dw[j] = t * g.tw + u * g.uw + a * g.aw;
      e.dg[j + 2] = t * g.th + u * g.uh + a * g.ah;
    }
    e.dg[0] = dw[0] * z + sig * dw[1] + m * (A.a * n.j * N + B.a * k.j * M);
    if (r.l > 0)
      e.dg[0] = e.dg[0] + S * m * inv(r) * last;
    else
      e.dg[0] = I(-1e30, 1e30); // split heuristic only, never a bound at r=0
    e.dg[1] = dw[0] * r + sig * dw[2] + m * n.v * N;
  }
  return e;
}
struct Job {
  Box b;
  int mask, sig, depth;
};
atomic<long long> countAll(0), complete(0), stalled(0);

atomic<bool> stop(false);
long long hist[16] = {};
Box initial(int mask) {
  Box b = {I(0, 1), I(-1, 1), I(0, 1), I(0, 1), I(0, 1)};
  for (int j = 0; j < 3; j++)
    if (mask >> j & 1)
      b[j + 2].l = 1. / 4096.;
  return b;
}
double TH = .025;
long long solve(Job job) {
  auto [b, mask, sig, depth] = job;
  vector<Job> stack = {job};

  long long ct = 0;
  while (stack.size()) {
    auto a = stack.back();
    stack.pop_back();
    b = a.b;
    depth = a.depth;
    if (stop)
      break;
    ++ct;
    int relax = 0;
    I w[3] = {b[0] * b[1], sig * b[0], sig * b[1]};
    for (int j = 0; j < 3; j++)
      if (!(mask >> j & 1)) {
        I p = sq(w[j] + .5) + sq(b[j + 2]);
        if (p.l <= 0 || (p.l < TH && p.l < .3 * p.h))
          relax |= 1 << j;
      }
    auto f = calc<true>(b, mask, sig, relax);
    if (f.value.l > 0)
      continue;
    // Coordinatewise monotonicity only shrinks this box to an endpoint.
    // No neighboring box is needed to justify the reduction.
    Box mid = b;
    double bs = -1;
    int split = -1;
    I err(0);
    for (int j = 0; j < 5; j++) {
      auto d = f.dg[j];
      if (!relax && (j != 0 || b[0].l > 0)) {
        if (d.l > 0)
          b[j].h = b[j].l;
        if (d.h < 0)
          b[j].l = b[j].h;
      }
      mid[j] = b[j].mid();
      if (b[0].l > 0)
        err = err + d * (b[j] - mid[j]);
      auto width = b[j].wid();
      auto merit = width * (.005 + min(15., d.rad()));
      if (width > 1.e-12 && merit > bs) {
        bs = merit;
        split = j;
      }
    }

    if (b[0].l > 0) {
      auto m = calc<false>(mid, mask, sig, relax, f.bound);
      if ((m.value + err).l > 0)
        continue;
    }
    if (split == -1 || depth > 180) {
      if (stalled.fetch_add(1) < 3) {
        printf("stuck %d %d %d rel %d: ", sig, mask, depth, relax);
        for (auto y : b)
          printf("[%.12g,%.12g] ", y.l, y.h);
        printf(" score %g..%g\n", f.value.l, f.value.h);
        fflush(stdout);
      }
      stop = true;
      break;
    }
    auto t = b[split].mid();
    auto bb = b;
    b[split].h = t;
    bb[split].l = t;
    stack.push_back({b, mask, sig, depth + 1});
    stack.push_back({bb, mask, sig, depth + 1});
  }
  if (!stack.size())
    complete++;
  return ct;
}
#ifndef CHECK_SLOPES
int main(int argc, char **argv) {
  // Integer inputs in billionths (exponent) and trillionths (margin).
  if (argc != 3 || fegetround() != FE_TONEAREST)
    return 1;
  long long a = atoll(argv[1]), b = atoll(argv[2]);
  if (a < 250000000 || a > 1000000000 || b <= 0 || b > 23000000000LL)
    return 1;
  S = cn(a / 1e9);
  threshold = cn(2 * pi / 7) + cn(b / 1e12);

  vector<Job> jobs;
  for (int sig : {-1, 1})
    for (int m = 0; m < 8; m++) {

      int levels = 5;
      for (int i = 0; i < (1 << levels); i++) {
        auto b = initial(m);
        for (int j = 0; j < levels; j++) {
          if (i >> j & 1)
            b[j].l = b[j].mid();
          else
            b[j].h = b[j].mid();
        }
        jobs.push_back({b, m, sig, levels});
      }
    }
#pragma omp parallel for schedule(dynamic)
  for (int i = 0; i < (int)jobs.size(); i++) {
    if (!stop) {
      auto n = solve(jobs[i]);
      countAll += n;
      int a = jobs[i].mask + (jobs[i].sig == 1 ? 8 : 0);
#pragma omp atomic
      hist[a] += n;
    }
  }
  if (stop || complete != (long long)jobs.size() || stalled != 0)
    return 1;
  printf("%lld %lld %lld", a, b, countAll.load());
  for (auto x : hist)
    printf(" %lld", x);
  puts("");
  return 0;
}
#endif
