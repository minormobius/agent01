// Local regression tests for the two-price transitions in star_chain.md §7.7.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"

int main() {
  prepare();
  curvature::verify();
  largeProjection = 500;
  auto walk = make_unique<Chain>();
  // Angle j*pi/16 gives both shut and open configurations. Use cosines
  // from the checked angle routines to enclose the physical projections.
  auto projection = [](int j, I radius) {
    I v = cs(point(j * (Q / 16)) * pi);
    return micro(v * radius);
  };
  int cases = 0, flats = 0, shut = 0, kept = 0;
  for (int mode : {7, 8}) {
    refinement = mode;
    for (L speed : {Q / 4, Q / 2, Q, 2 * Q, 16 * Q, 1024 * Q}) {
      for (int j = -8; j <= 8; j++) {
        L x = j * (min(Q, speed) / 8);
        I a = point(abs(j) * (Q / 8));
        I r = point(speed <= Q ? speed : Q / (speed / Q));
        I radius = root(pos(sq(point(speed)) - sq(point(x))));
        for (I f : {allD, I{-pi.hi, 0}, I{0, pi.hi}, I{-Q / 2, Q}}) {
          Shape t, folds;
          t.fill(point(x));
          folds.fill(f);
          array<int, 7> toll;
          toll.fill(int(abs(x) * 16 / Q));
          walk->run(t, folds, 0, 56, toll);
          // The first transition can store the two local coordinates
          // directly on the incident faces.
          Stage &left = walk->e[6], &right = walk->e[0];
          left.forward = false;
          right.forward = true;
          left.cells.clear();
          for (int k = 0; k <= 16; k++)
            left.cells.push_back(projection(k, radius));
          right.cells = left.cells;
          bool split = f.lo < 0 && f.hi > 0;
          split |= mode == 8 && width(f) > Q / 4;
          const Ray *other = split ? walk->upper[0].get() : nullptr;
          assert(!split || other);
          right.fill(left, walk->ray[0], other);
          for (int u = 0; u <= 16; u++)
            for (int v = 0; v <= 16; v++) {
              int k = 16 - u - v;
              I theta = meet(f, point(k * (Q / 16)) * pi);
              if (width(theta) < 0 || (!k && (f.lo > 0 || f.hi < 0)) ||
                  (k < 0 && f.lo == 0) || (k > 0 && f.hi == 0))
                continue;
              I d = x < 0 ? theta : -theta;
              I value = score(a, r, d, speed <= Q);
              if (speed < Q)
                value.hi = min(value.hi, (root(root(r)) * value).hi);
              I price = value - point(toll[0] * (Q / 16)) * d;
              int lower = right.edge[17 * u + v];
              assert(L(lower) * M <= price.lo);
              cases++;
              flats += k == 0;
              shut += abs(k) == 16;
              kept += lower < inf;
            }
        }
      }
    }
  }
  printf("%d of %d kept, %d flat, %d shut.\n", kept, cases, flats, shut);
}
