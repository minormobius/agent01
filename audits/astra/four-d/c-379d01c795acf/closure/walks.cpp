// Force individual walks through the actual shared tables. The renamed
// CLI is unused. It relies on main's implicit return in the source file.
#pragma GCC diagnostic push
#pragma GCC diagnostic ignored "-Wreturn-type"
#define main unused_strip_cli
#include "star_strip.cpp"
#undef main
#pragma GCC diagnostic pop

namespace trial {
using namespace arc;

// x = sign(a)*sqrt(a^2*n/d) * scale. Our inputs lie between +/-scale.
bool has(I box, int a, L n, L d, L scale) {
  if (a < 0)
    box = -box;
  if (!a)
    return box.lo <= 0 && box.hi >= 0;
  box = meet(box, {0, scale});
  if (width(box) < 0)
    return false;
  W val = W(a) * a * n * scale * scale;
  return W(box.lo) * box.lo * d <= val && val <= W(box.hi) * box.hi * d;
}

void witness(bool pole, int sign, int mask, int variant) {
  // Height slice keys count inward from the outer edge of each quarter.
  const int ph[7] = {2, 1, 0, -1, -1, 0, 1}; // twice the polar heights
  const int x[7] = {0, 1, 0, 0, 0, -1, 1};   // multiples of sqrt(2)/3
  const int y[7] = {0, 1, -1, 0, 0, 0, 1};
  Walker w;
  w.limit = pole ? 10693600 : 9721223;
  int slice[7], index[7];
  for (int j = 0; j < 7; j++) {
    int q = 7;
    if (j)
      q = 4 + (pole ? 2 * ph[j] : 0) - ((mask >> (j - 1)) & 1);
    if (sign < 0)
      q = 7 - q;
    w.q[j] = q;
    int u = q * arc::N;
    for (; u < (q + 1) * arc::N; u++) {
      if (pole ? has(arc::t[u], sign * ph[j], 1, 4, Q)
               : has(arc::t[u], j ? 0 : sign, 2, 3, Q))
        break;
    }
    assert(u < (q + 1) * arc::N);
    slice[j] = q < 4 ? u % arc::N : arc::N - 1 - u % arc::N;
    index[j] = q < 4 ? D / 2 - 1 - u : u - D / 2;
  }
  // Keep one projection cell on each edge. Use the sign of the endpoint
  // that doesn't carry the longitude. Ties pay on the preceding ray.
  Layer only;
  for (auto &table : only)
    for (auto &row : table)
      row.fill(bad);
  for (int j = 0; j < 7; j++) {
    const int i = (j + 6) % 7;
    const bool leftPays = index[i] >= index[j];
    int a = leftPays ? j : i, b = leftPays ? i : j;
    int z = pole ? 2 * ph[b] - ph[a] : leftPays ? y[j] : x[i];
    z *= sign * (w.q[a] < 4 ? -1 : 1);
    int v = -1;
    for (int k = 0; k < G; k++) {
      I interval = proj(k, 0, 0, false);
      if (!has(interval, z, pole ? 1 : 2, pole ? 12 : 9, Z))
        continue;
      v = k;
      if (!((variant + j) % 2))
        break;
    }
    assert(v >= 0);
    only[j][slice[i]][slice[j] * G + v] = 0;
  }
  for (int k = 0; k < 2 * nm; k++) {
    int live = w.prune(only, k % nm);
    if (live != 7) {
      fprintf(stderr,
              "lost pole=%d sign=%d mask=%d variant=%d pass=%d live=%d\n", pole,
              sign, mask, variant, k, live);
      abort();
    }
  }
}
void run() {
  arc::init();
  int paths = 0;
  for (bool pole : {false, true}) {
#ifdef SEVEN_ROOF
    if (pole)
      continue;
#endif
    for (int sign : {-1, 1})
      for (int m = 0; m < 64; m++)
        for (int v = 0; v < 2; v++) {
          witness(pole, sign, m, v);
          paths++;
        }
  }
  printf("%d forced walks retained for %d successive pruning passes each.\n",
         paths, 2 * nm);
}
} // namespace trial
int main() { trial::run(); }
