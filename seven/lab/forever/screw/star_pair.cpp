// Rational controls for the paired height step in star_chain.md §7.6.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"

int main() {
  auto enclosure = [](L x, L y) {
    assert(y > 0 && abs(x) <= y && y <= 4000000);
    return I{truncDown(x * Q, y), truncUp(x * Q, y)};
  };
  auto inclinationAt = [](L j) {
    I angle = atan1(point(abs(j) * (Q / 16)));
    return meet(allTo, j < 0 ? -angle - angle : angle + angle);
  };
  int count = 0;
  for (L m = 0; m <= 32; m++) {
    L n = 32 - m;
    L x = n * n - 3 * m * m, h = 3 * m * n, y = n * n + 3 * m * m;
    auto neighbour = [&](L j) {
      L k = 256 + j * j;
      return enclosure(x * k + 64 * h * j, 2 * y * k);
    };
    for (L j = -16; j <= 16; j++)
      for (L k = -16; k <= 16; k++) {
        I a = enclosure(x, y), b = neighbour(j), c = neighbour(k);
        I d[2] = {inclinationAt(j), inclinationAt(k)};
        I f = meet(allD, d[0] + d[1]);
        I u = a, v = b, w = c;
        assert(paired(u, v, w, enclosure(h, y), f, d));
        // Each input is the smallest closed integer interval containing
        // the exact height. Every correct intersection keeps it intact.
        auto same = [](I i, I r) { return i.lo == r.lo && i.hi == r.hi; };
        assert(same(a, u) && same(b, v) && same(c, w));
        count++;
      }
  }
  printf("Kept all %d rational triples.\n", count);
}
