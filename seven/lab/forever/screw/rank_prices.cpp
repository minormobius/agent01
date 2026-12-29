// Lower prices at ordinary rays with zero, one or two stationary neighbours.
// See rank_prices.md. Use the same outward interval arithmetic as star.cpp.
#define SEVEN_ROUND_FIVE
#include "star.cpp"

namespace binary_prices {
long long visits;
int depth;
L smallest;

I inclination(L t) {
  // Increasing up to sqrt(3)/2. Clamp at pi/2 above that endpoint.
  if (4 * W(t) * t >= 3 * W(Q) * Q)
    return pi2;
  I j = root(pos(point(3 * Q / 4) - sq(point(t))));
  return atan2i(pos(half * point(t)), j);
}

// For x >= t, return a lower bound on pi - sign(height)*theta.
// Each accepted trial y certifies s >= c*y by contradiction.
L gap(L t) {
  if (t <= Q / 2)
    return 0;
  I x = point(min(t, Q));
  L c = (x - root(pos(one - sq(x))) * inv(root(point(3 * Q)))).lo;
  if (c <= 0)
    return 0;
  assert(c <= Q);
  int l = 0, h = 1048;
  while (l + 1 < h) {
    int j = (l + h) / 2;
    I y = point(j * (Q / 1000));
    assert(3 * y.hi < pi.lo);
    I z = sq(y);
    I low = one - half * z + sq(z) * inv(point(24 * Q)) -
            cube(z) * inv(point(720 * Q));
    I cos_s = one - half * sq(point(c) * y);
    I diff = low * (point(5 * Q) + point(3 * Q) * cos_s) -
             (point(7 * Q) - point(3 * Q) * cos_s);
    if (diff.lo > 0)
      l = j;
    else
      h = j;
  }
  return c * l / 1000;
}

void check(I a, I r, bool slow, int zeros, int d = 0) {
  assert(d < 80);
  ++visits;
  depth = max(depth, d);
  I t = slow ? pos(a * r) : a;
  if (zeros && t.lo > H.hi)
    return;
  I fold{-pi.hi + gap(t.lo), pi.hi};
  if (zeros) {
    I lambda{inclination(t.lo).lo, inclination(t.hi).hi};
    fold = zeros == 1 ? lambda + I{-pi2.hi, pi2.hi} : lambda + lambda;
  }
  // Binary payments use K itself. Recover the slow endpoint by reversal.
  I price = slow ? point(2 * Q) - score(a, r, -fold, false)
                 : score(a, r, fold, false);
  const L targets[] = {-308 * Q / 100, -49 * Q / 100, Q / 1000};
  if (price.lo >= targets[zeros]) {
    smallest = min(smallest, price.lo);
    return;
  }
  if (a.hi - a.lo >= r.hi - r.lo) {
    L mid = (a.lo + a.hi) / 2;
    assert(a.lo < mid && mid < a.hi);
    check({a.lo, mid}, r, slow, zeros, d + 1);
    check({mid, a.hi}, r, slow, zeros, d + 1);
  } else {
    L mid = (r.lo + r.hi) / 2;
    assert(r.lo < mid && mid < r.hi);
    check(a, {r.lo, mid}, slow, zeros, d + 1);
    check(a, {mid, r.hi}, slow, zeros, d + 1);
  }
}

void run() {
  for (int zeros : {0, 1, 2})
    for (bool slow : {true, false}) {
      visits = depth = 0;
      smallest = 10 * Q;
      check({0, Q}, {0, Q}, slow, zeros);
      printf("%d %s visits %lld depth %d minimum %lld / %lld\n", zeros,
             slow ? "slow" : "fast", visits, depth, smallest, Q);
      fflush(stdout);
    }
}
} // namespace binary_prices
int main() { binary_prices::run(); }
