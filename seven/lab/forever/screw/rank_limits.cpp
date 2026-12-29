// Endpoint checks for the extended ordinary inequality. See rank_limits.md.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"

namespace limits_test {
using namespace exact;
long long fast, slow, flat, jumps, under;
const L ends[] = {-2 * Z, -Z, -1, 0, 1, Z, 2 * Z};

I angle6(int k) {
  return {truncDown(k * (k < 0 ? pi.hi : pi.lo), 6) - 1,
          truncUp(k * (k < 0 ? pi.lo : pi.hi), 6) + 1};
}

I cell(int k, L v) {
  if (k == 3)
    return point(v);
  // Leading cos(k*pi/6) is nonzero. Test the two outer cells.
  return k < 3 ? I{600 * Z, infP} : I{-infP, -600 * Z};
}

void priceEnds(int mode) {
  refinement = mode;
  const int toll = mode >= 4 ? 8 : 0;
  auto r = make_unique<Ray>();
  for (int i = 0; i <= 6; i++)
    for (int j = 0; j <= 6; j++) {
      int k = 6 - i - j;
      I f = angle6(k);
      for (int sign : {-1, 1}) {
        I d = sign > 0 ? -f : f;
        I charge = point(toll * quarters() * Q / 64) * d;
        for (int t = 0; t <= 4; t++) {
          I a = point(t * Q / 4);
          I pay = score(a, zero, d, false);
          I rev = point(2 * Q) - pay;
          // The slow payment uses the opposite sign at height zero.
          I h = sign < 0 ? I{0, 1} : I{-1, 0};
          for (int side : {-1, 1}) {
            if (k * side < 0)
              continue;
            I fs = side < 0 ? I{f.lo, min(0LL, f.hi)}
                            : I{max(0LL, f.lo), f.hi};
            r->setup(h, fs, toll);
            L w = r->cost(zero, zero);
            assert(w * M <= (rev + charge).lo);
            assert(w * M <= charge.lo);
            slow++;
            if (rev.hi < 0)
              under++;
            r->setup(sign < 0 ? -a : a, fs, toll);
            for (L q : ends)
              for (L z : ends) {
                if ((i != 3 && q) || (j != 3 && z))
                  continue;
                if (!k && i == 3 && (q + z) * side < 0)
                  continue;
                int cost = r->cost(cell(i, q), cell(j, z));
                assert(L(cost) * M <= (pay - charge).lo);
                fast++;
                if (i == 3 && j == 3 && q + z)
                  flat++;
                if (i != 3 && j != 3)
                  jumps++;
              }
          }
        }
      }
    }
}
void flatAngles() {
  // At an equidistant pair of neighbouring heights t/2 the inclinations
  // are both zero. Check even an artificial exact zero numerator in a box.
  int cases = 0, links = 0;
  for (L x = -Q; x <= Q; x += Q / 128) {
    I a = point(x), b = point(x / 2);
    for (L pad : {0LL, 1LL, Q / 8, Q / 2}) {
      I w = meet(domain, {b.lo - pad, b.hi + pad});
      for (I y : {w, I{b.lo, w.hi}, I{w.lo, b.hi}}) {
        I t = inclination(a, y);
        if (far0(a) < Q)
          t = meet(t, incBox(y - a * half, root(exactDisc(a, y))));
        assert(t.lo < 0 && t.hi > 0);
        cases++;
      }
    }
  }
  // A height sqrt(2/3) and six equatorial rays give two advances pi/6
  // and five advances pi/3. Four interior equatorial folds are flat.
  for (int mode : {2, 4, 5, 8, 9, 10, 11, 12, 13, 14}) {
    refinement = mode;
    for (int sign : {1, -1})
      for (int bits = 0; bits < 64; bits++) {
        Branch::Frame frame;
        auto &t = frame.q;
        t[0] = root(point(2 * Q) * inv(point(3 * Q)));
        if (sign < 0)
          t[0] = -t[0];
        for (int i = 1; i < 7; i++)
          t[i] = (bits >> (i - 1)) & 1 ? I{0, 1} : I{-1, 0};
        assert(frame.setup());
        for (int i = 0; i < 5; i++) {
          assert(linkPass(t, frame.p, frame.f));
          assert(frame.rel.tighten(frame.f));
        }
        if (mode >= 4) {
          array<int, 7> toll{};
          int credit = 0;
          assert(chord::adjust(t, frame.f, frame.rel, toll, credit, 16));
        }
        for (int i = 2; i <= 5; i++) {
          assert(frame.f[i].lo < 0 && frame.f[i].hi > 0);
          assert(t[i].lo <= 0 && t[i].hi >= 0);
          links++;
        }
      }
  }
  printf("zero inclinations %d flat fold enclosures %d\n", cases, links);
}
} // namespace limits_test

int main() {
  using namespace limits_test;
  prepare();
  curvature::verify();
  flatAngles();
  for (int m = 0; m <= 14; m++)
    priceEnds(m);
  printf("fast %lld flat residual %lld both unbounded %lld\n", fast, flat, jumps);
  printf("slow %lld negative reverse %lld\n", slow, under);
}
