// Rational controls for the signed-sector speed bound. See star_cone.md.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"

int main() {
  using namespace exact;
  int raised = 0, bounded = 0, rescaled = 0;
  int total = 0, flat = 0, shut = 0, large = 0, halfline = 0;
  for (int i = -17; i <= 17; i++)
    for (int j = -17; j <= 17; j++)
      for (int k = -19; k <= 19; k++) {
        if (19 * i + k * j < 0 || 19 * j + k * i < 0 || i + j < 0)
          continue;
        if (k == 19 && i + j != 0)
          continue;
        L n = 361 * (i * i + j * j) + 38 * k * i * j;
        L den = 121 * (361 - k * k);
        if (abs(k) == 19) {
          n = i * i + (k == 19 ? 121 : 0);
          den = 121;
        }
        for (L scale : {1LL, 1000LL, 100000000LL}) {
          W actual = W(n) * scale * scale * Z * Z;
          for (L pad : {0LL, 1LL, 123456LL, 900000LL}) {
            auto enc = [&](L a, L b) {
              return I{truncDown(a * Z, b) - pad, truncUp(a * Z, b) + pad};
            };
            I c = meet(enc(k, 19), {-Z, Z});
            for (int mask = 0; mask < 16; mask++) {
              I x = enc(i * scale, 11), y = enc(j * scale, 11);
              if (mask & 1)
                x.lo = -infP;
              if (mask & 2)
                x.hi = infP;
              if (mask & 4)
                y.lo = -infP;
              if (mask & 8)
                y.hi = infP;
              L lo, hi;
              assert(cone::interval(x, y, c, lo, hi));
              assert(0 <= lo && lo <= hi && hi <= cone::ceiling);
              assert(W(lo) * den <= actual);
              assert(hi == cone::ceiling || actual <= W(hi) * den);
              if (hi == cone::ceiling && lo > 100 * Q) {
                L lower, upper;
                assert(cone::rescale(x, y, c, lo, lower, upper));
                assert(W(lower) * lower * den <= actual);
                // The full speed can also include any height in [-1,1].
                if (upper != LLONG_MAX) {
                  assert(actual + W(Q) * den <= W(upper) * upper * den);
                  bounded++;
                }
                raised += lower > isq(lo);
                rescaled++;
              }
              total++;
              flat += k == 19;
              shut += k == -19;
              large += actual >= W(cone::ceiling) * den;
              halfline += mask != 0;
            }
          }
        }
      }
  assert(raised && bounded);
  printf("%d rescaled, %d stronger lower, %d finite upper.\n", rescaled,
         raised, bounded);
  printf("%d comparisons, %d flat, %d shut, %d saturated, %d unbounded.\n",
         total, flat, shut, large, halfline);
}
