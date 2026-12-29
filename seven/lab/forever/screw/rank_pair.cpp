// Payment on the two interior comparable rays in CCCJJJS. See rank_prices.md.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"

namespace pair_test {
using namespace exact;

struct Face {
  I y, phi;
};

Face face(I x, I sigma) {
  I p = root(pos(one - sq(x)));
  I c = cs(sigma);
  I y = meet(domain, x * half + H * p * c);
  I s = pos(cs(pi2 - sigma));
  return {y, phiBox(s, p * diag - x * c)};
}

L required(L a) {
  I v = point(a);
  I c = half * root(pos(one - sq(v))) + H * v;
  I q = meet(domain, point(3 * Q) * inv(one + c) - one);
  assert(width(q) >= 0);
  return phiBox(root(pos(one - sq(q))), q).lo;
}

int lower(I x, I theta) {
  Prices tab;
  tab.build(mag(x), keyD(x, meet(theta, allD)));
  return tab.tr[1];
}

long long visits, priced;
int depth, worst = 10000000;
using Cell = array<I, 3>;

bool check(Cell v, int d) {
  ++visits;
  depth = max(depth, d);
  auto [x, u, w] = v;
  Face a = face(x, u), b = face(x, w);
  I y = meet(b.y, {-H.hi, H.hi});
  if (width(y) < 0)
    return true;
  L cut = min(required(near0(a.y)), required(far0(a.y)));
  if (a.phi.lo + b.phi.lo + longitude(y, zero).lo + cut > 2 * pi.hi)
    return true;
  ++priced;
  int first = min(1000000, max(-3080000, lower(x, pi - u - w)));
  int second = min(1000000, max(-490000, lower(y, inclination(y, x) + inclination(y, zero))));
  if (first + second >= -2235000) {
    worst = min(worst, first + second);
    return true;
  }
  if (d > 65 || visits > 3000000) {
    printf("OPEN %lld %d %d %d\n", visits, d, first, second);
    for (I r : v)
      printf("%lld %lld\n", r.lo, r.hi);
    return false;
  }
  int k = 0;
  L size = 6 * width(x);
  if (width(u) > size) {
    k = 1;
    size = width(u);
  }
  if (2 * width(w) > size)
    k = 2;
  Cell right = v;
  I r = v[k];
  L mid = (r.lo + r.hi) / 2;
  assert(r.lo < mid && mid < r.hi);
  v[k].hi = right[k].lo = mid;
  return check(v, d + 1) && check(right, d + 1);
}
} // namespace pair_test

int main() {
  using namespace pair_test;
  prepare();
  curvature::verify();
  refinement = 5;
  if (!check({I{0, Q}, allPhi, allPhi}, 0))
    return 1;
  printf("proved %lld priced %lld depth %d minimum %d\n", visits, priced, depth,
         worst);
}
