// Integer certificate for adjacent.md. C++17 with __int128 and signed overflow
// checks.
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
using B = __int128;
constexpr L Q = 100000000, G = 100000, S = Q / G;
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
L dot(vec<L> a, vec<L> b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
const I one = val(Q), half = val(Q / 2), quarter = val(Q / 4),
        h = root(val(Q * 3 / 4)), zero = val(0);
const vec<I> a = {one, zero, zero}, b = {half, -h, zero};
// Each trial proves F(U)>target/G for every unit U in its entire shape box.
struct Trial {
  L target, coefficient, middle, penalty;
};
Trial trial;
bool certify(array<vec<I>, 6> boxes) {
  // Total vector error in L1, rounded up one coordinate at a time.
  L need = trial.target;
  array<vec<L>, 6> v;
  for (int i = 0; i < 6; i++)
    for (int j = 0; j < 3; j++) {
      I x = boxes[i][j];
      L y = (x.l + x.r) / (2 * S);
      v[i][j] = y;
      need += (max(y * S - x.l, x.r - y * S) + S - 1) / S;
    }
  if (need >= 140000)
    return false;
  // Full rank makes the sign chambers pointed. Check both rays of each line.
  if (!dot(cross(v[0], v[1]), v[2]))
    return false;
  for (int i = 0; i < 6; i++)
    for (int j = 0; j < i; j++) {
      auto r = cross(v[i], v[j]);
      B rr = 0;
      for (L x : r)
        rr += B(x) * x;
      if (!rr)
        continue;

      L both = abs(dot(v[0], r)) + abs(dot(v[1], r)) + abs(dot(v[2], r));
      L positive = both, negative = both;
      for (int k = 3; k < 6; k++) {
        L d = dot(v[k], r);
        positive += max(0LL, d);
        negative += max(0LL, -d);
      }
      L score = min(positive, negative);
      if (B(score) * score <= rr * need * need)
        return false;
    }
  return true;
}
// Sine increases and cosine decreases with tan(angle/2) on [0,1].
pair<I, I> trig(I x) {
  auto cosine = [](I u) { return (one - u * u) * inv(one + u * u); };
  auto sine = [](I u) { return (u + u) * inv(one + u * u); };
  return {{cosine(val(x.r)).l, cosine(val(x.l)).r},
          {sine(val(x.l)).l, sine(val(x.r)).r}};
}
int test(I u, I v) {
  auto [c, d] = trig(u);
  auto [g, k] = trig(v);
  vec<I> w = {half, h * c, h * d},
         t = {quarter - val(3 * Q / 4) * g, -half * h * (one + g), h * k};
  I z = val(Q / 8) - val(3 * Q / 8) * (c + g + c * g) + val(3 * Q / 4) * d * k;
  // Intersect with the analytic bounds before recovering the unique branch of
  // e.
  z.l = max(z.l, -488 * Q / 1000);
  z.r = min(z.r, 7 * Q / 8);
  if (z.l > z.r)
    return 1;
  I s = root((z + half) * inv(one - z));
  vec<I> e = ((w + t) * half + cross(w, t) * (-s)) * inv(one + z);
  auto n = cross(w, e), m = cross(t, b);
  if (n[2].r < 0 || cross(e, t)[2].r < 0)
    return 1;
  I penalty = val(-trial.penalty * Q / 10);
  return certify({w, t, e * val(trial.middle * Q / 100),
                  a * val(trial.coefficient * Q / 100), n * penalty,
                  m * penalty})
             ? 2
             : 0;
}
L stats[3];
int depth;
void sweep(I x, I y, int d) {
  int t = test(x, y);
  stats[t]++;
  if (t)
    return;
  depth = max(depth, d);
  if (d >= 36) {
    printf("fails %lld %lld %lld %lld\n", x.l, x.r, y.l, y.r);
    exit(1);
  }
  if (d % 2 == 0) {
    L m = (x.l + x.r) / 2;
    sweep({x.l, m}, y, d + 1);
    sweep({m, x.r}, y, d + 1);
  } else {
    L m = (y.l + y.r) / 2;
    sweep(x, {y.l, m}, d + 1);
    sweep(x, {m, y.r}, d + 1);
  }
}
int main() {
  for (Trial p : {Trial{96000, 100, 73, 18}, Trial{100500, 140, 73, 18},
                  Trial{119000, 240, 220, 28}}) {
    trial = p;
    fill_n(stats, 3, 0);
    depth = 0;
    sweep({0, Q}, {0, Q}, 0);
    assert(stats[1] + stats[2] == stats[0] + 1);
    printf("target %lld/%lld, %lld splits, %lld excluded, %lld passed, max "
           "depth %d\n",
           trial.target, G, stats[0], stats[1], stats[2], depth + 1);
  }
}
