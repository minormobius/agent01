// Test the signed transition routine against a separate evaluation at r=0.
// Include the implementation under review, but never call score for the oracle.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"

namespace independent {
using namespace exact;
constexpr L Dn = 40, N = 24, Lpi = 3141592653589, Upi = 3141592653590;
constexpr W B0 = 10000 * Dn * Dn * Dn;
constexpr W unit = B0 * N * 64 * Q;

// For theta=k*pi/N and height sign s, a=j/Dn, the uncharged fast payment is
// 1.9013+.4089a-.4292a^2 + sk/N*(pi*(.1648a+.052a^3)-1.1094a^2).
// Include the unrounded charge in this comparison. At the slow end
// the opposite sign makes the charge reverse.
W endpoint(L j, L k, L s, L toll, L pi0) {
  W base = 19013 * Dn * Dn * Dn + 4089 * j * Dn * Dn - 4292 * j * j * Dn;
  W slope = 1648 * j * Dn * Dn + 520 * j * j * j;
  W fixed = 11094 * j * j * Dn;
  return base * N * 64 * Q +
         s * k *
             (64 * (pi0 * slope - Q * fixed) + toll * quarters() * pi0 * B0);
}

I lead(int i, L residual) {
  if (2 * i == N)
    return point(residual);
  return 2 * i < N ? I{503 * Z, infP} : I{-infP, -503 * Z};
}

void costs() {
  auto ray = make_unique<Ray>();
  L fast = 0, both = 0, slow = 0, negative = 0, flat = 0;
  L smallest = LLONG_MAX;
  auto check = [&](L cost, W lower) {
    W diff = lower * Z - cost * unit;
    assert(diff >= 0);
    smallest = min(smallest, L(diff / unit));
  };
  for (int mode : {2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14}) {
    refinement = mode;
    for (int k = -N; k <= N; k++)
      for (int s : {-1, 1}) {
        for (int side : {-1, 1}) {
          if (k * side < 0)
            continue;
          I f = k ? I{truncDown(k * (k < 0 ? Upi : Lpi), N),
                      truncUp(k * (k < 0 ? Lpi : Upi), N)}
                  : (side > 0 ? I{0, 1} : I{-1, 0});
          int toll = mode == 2 ? 0 : (k + 2 * N + mode) % 17;
          for (I a : {s > 0 ? I{-1, 0} : I{0, 1}, I{-2, 1}, point(0)}) {
            int h = width(a) == 1 ? toll : 0;
            ray->setup(a, f, h);
            int price = ray->cost(zero, zero);
            for (L j = 0; j <= Dn; j++) {
              W rev = 2 * unit -
                      max(endpoint(j, k, s, h, Lpi), endpoint(j, k, s, h, Upi));
              // For inactive neighbors only the linear charge remains.
              const W free0 = min(-W(s) * k * h * quarters() * Lpi * B0,
                                  -W(s) * k * h * quarters() * Upi * B0);
              check(price, min(rev, free0));
              slow++;
              const W lo =
                  min(endpoint(j, k, s, 0, Lpi), endpoint(j, k, s, 0, Upi));
              const W hi =
                  max(endpoint(j, k, s, 0, Lpi), endpoint(j, k, s, 0, Upi));
              assert((lo > 2 * unit) == (hi > 2 * unit));
              negative += (lo > 2 * unit);
            }
          }
          for (L j : {0LL, 1LL, 7LL, 13LL, 19LL, 29LL, 39LL, 40LL}) {
            int h = j ? toll : 0;
            ray->setup(point(s * j * (Q / Dn)), f, h);
            W lower = min(endpoint(j, k, s, h, Lpi), endpoint(j, k, s, h, Upi));
            for (int i = 0; i <= N; i++) {
              int l = N - k - i;
              if (l < 0 || l > N)
                continue;
              for (L x : {-1732051LL, 0LL, 999999LL})
                for (L y : {-17LL, 0LL, 2300001LL}) {
                  if ((2 * i != N && x) || (2 * l != N && y))
                    continue;
                  if (!k && (x + y) * side < 0)
                    continue;
                  check(ray->cost(lead(i, x), lead(l, y)), lower);
                  fast++;
                  both += (2 * i != N && 2 * l != N);
                  flat += (!k && x + y != 0);
                }
            }
          }
        }
      }
  }
  printf("fast %lld both divergent %lld flat nonzero residual %lld\n", fast,
         both, flat);
  printf("slow %lld negative reverse %lld minimum integer slack %lld\n", slow,
         negative, smallest);
}

void zeros() {
  L total = 0;
  for (int mode : {2, 4, 6, 9, 10, 14}) {
    refinement = mode;
    for (int sign : {-1, 1})
      for (int mask = 0; mask < 729; mask++) {
        // One high ray at absolute height sqrt(2/3) and six equatorial rays.
        // The four interior edges are flat. Sign choices are independent.
        Branch::Frame v;
        v.q[0] = root(point(2 * Q) * inv(point(3 * Q)));
        if (sign < 0)
          v.q[0] = -v.q[0];
        int digits = mask;
        for (int i = 1; i <= 6; i++, digits /= 3) {
          const I choices[] = {{-Q / 4, 0}, {0, Q / 4}, {-Q / 4, Q / 4}};
          v.q[i] = choices[digits % 3];
        }
        auto init = v.q;
        assert(v.setup());
        for (int pass = 0; pass < 8; pass++) {
          assert(linkPass(v.q, v.p, v.f) && v.rel.tighten(v.f));
          if (mode >= 4) {
            array<int, 7> toll{};
            int credit;
            assert(chord::adjust(v.q, v.f, v.rel, toll, credit, 16));
          }
        }
        for (int i = 1; i <= 6; i++) {
          assert(v.q[i].lo <= 0 && v.q[i].hi >= 0);
          if (init[i].lo < 0)
            assert(v.q[i].lo < 0);
          if (init[i].hi > 0)
            assert(v.q[i].hi > 0);
          if (i >= 2 && i <= 5)
            assert(v.f[i].lo < 0 && v.f[i].hi > 0);
          total++;
        }
      }
  }
  printf("retained zero signs %lld\n", total);
}
} // namespace independent

int main() {
  exact::prepare();
  independent::costs();
  independent::zeros();
}
