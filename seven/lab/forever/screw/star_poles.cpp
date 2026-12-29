// Nonpolar boundary controls for star_chain.md §7.8.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"

int main() {
  int checks = 0, cut = 0;
  auto compare = [&](I x, I y, I edge) {
    I j = clippedJ(x, y);
    I phi = phiBox(j, half - x * y);
    I angle = incBox(y - x * half, j);
    for (int sign : {1, -1}) {
      I t = allTo, p = allPhi;
      if (sign > 0)
        assert(regularFace(edge, y, t, p));
      else
        assert(regularFace(-edge, -y, t, p));
      assert(width(meet(angle, sign > 0 ? t : -t)) >= 0);
      assert(width(meet(phi, p)) >= 0);
      checks++;
      cut += y.lo == Q / 2;
    }
  };
  for (L i = 768; i < 1024; i++)
    for (L j = -64; j <= 256; j++) {
      if (i * i - 4 * i * j + 16 * j * j > 3 * 1024 * 1024 / 4)
        continue;
      I x = point(i * (Q / 1024)), y = point(j * (Q / 256));
      compare(x, y, {x.lo, Q});
      compare(x, y, {3 * Q / 4, Q});
    }
  for (L k = 1; k <= Q / 4; k *= 2) {
    I x = point(Q - k);
    compare(x, half, {x.lo, Q});
  }
  printf("%d comparisons, %d exactly on the half-height cut.\n", checks, cut);
}
