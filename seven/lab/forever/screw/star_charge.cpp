// Regression and width comparison for star_charge.h. No proof assignments.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"
using namespace chord;

// Direct angle formulas on a rational grid, with no edge root search.
I at(L x, L y, int a, int b, int m) {
  if (abs(y) == Q)
    return at(y, x, b, a, m);
  if (abs(x) == Q) {
    int s = x > 0 ? 1 : -1;
    assert(2 * y == x);
    // Test both extremes of the independent jump.
    auto f = [&](I phi) {
      return scale(phi, m) - scale(phi - pi2, s * a) - scale(pi2, s * b);
    };
    return hull(f(zero), f(pi));
  }
  I u = point(x), v = point(y), j = clippedJ(u, v);
  return scale(phiBox(j, half - u * v), m) - scale(incBox(v - u * half, j), a) -
         scale(incBox(u - v * half, j), b);
}

void controls() {
  int samples = 0, poles = 0, flat = 0;
  for (int i = -4; i < 4; i++)
    for (int k = -4; k < 4; k++) {
      I u{i * (Q / 4), (i + 1) * (Q / 4)}, v{k * (Q / 4), (k + 1) * (Q / 4)};
      for (int m : {1, 7, 14, 16})
        for (int a : {-m, 0, m, 2 * i + 1})
          for (int b : {-m, 0, m, 2 * k + 1}) {
            if (abs(a) > m || abs(b) > m)
              continue;
            I z = box(u, v, a, b, m);
            for (L x = u.lo; x <= u.hi; x += Q / 64)
              for (L y = v.lo; y <= v.hi; y += Q / 64) {
                W d = 3 * W(Q) * Q / 4 - W(x) * x - W(y) * y + W(x) * y;
                if (d < 0)
                  continue;
                I f = at(x, y, a, b, m);
                assert(width(meet(z, f)) >= 0);
                if (abs(x) == Q || abs(y) == Q) {
                  // Require coverage all the way to both jump endpoints,
                  // up to the width of the direct interval evaluations.
                  assert(z.lo <= f.lo + 1000 && z.hi >= f.hi - 1000);
                  poles++;
                } else if (!d)
                  flat++;
                samples++;
              }
          }
    }
  printf("Direct checks %d, including %d polar and %d other flat.\n", samples,
         poles, flat);
}

int main() {
  controls();
  refinement = 2;
  int n, geom = 0, empty = 0, better = 0, halfWidth = 0;
  L total = 0, after = 0;
  assert(scanf("%d", &n) == 1 && n > 0 && n <= 30000);
  for (int it = 0; it < n; it++) {
    Shape t, f, p;
    for (auto &x : t)
      assert(scanf("%lld%lld", &x.lo, &x.hi) == 2 && x.lo >= -Q &&
             x.lo <= x.hi && x.hi <= Q);
    p.fill(allPhi);
    Relation rel;
    if (!trim(t) || !geometry(t, f, rel, p)) {
      geom++;
      continue;
    }
    constexpr int m = 16;
    auto a = choose(t, m);
    I sum = zero, other = -scale(rel.rhs, m);
    for (int i = 0; i < 7; i++) {
      sum = sum - scale(f[i], a[i]);
      other = other - scale(f[i], a[i] - m * rel.sign[i]);
    }
    I old = meet(sum, other);
    assert(width(old) >= 0);
    I z = meet(old, bounds(t, a, m));
    if (width(z) < 0) {
      empty++;
      continue;
    }
    better += width(z) < width(old);
    halfWidth += 2 * width(z) < width(old);
    total += width(old);
    after += width(z);
  }
  char c;
  assert(scanf(" %c", &c) == EOF && !ferror(stdin));
  printf(
      "Boxes %d, fail geometry %d, disjoint %d, narrower %d, below half %d.\n",
      n, geom, empty, better, halfWidth);
  printf("Total integer widths %lld to %lld.\n", total, after);
}
