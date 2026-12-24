// Supplemental floating check only. Not used for the certificate.
#define CHECK_SLOPES
#include "cert.cpp"
#include <random>
double raw(Box b, int mask, int sig, double s, int relax = 0, I *lows = nullptr) {
  double r = b[0].l, z = b[1].l, q[3], R[3], t[3] = {1, sig * r, z * r}, h = sqrt(.75);
  for (int i = 0; i < 3; i++) {
    q[i] = (i == 2 ? r : 1) * ((mask >> i & 1) ? 1 / b[2 + i].l : b[2 + i].l);
    double v = t[(i + 2) % 3];
    R[i] = sqrt(t[i] * t[i] + v * v + t[i] * v + q[i] * q[i]);
  }
  double val = 0;
  for (int i = 0; i < 3; i++) {
    int j = (i + 1) % 3, prev = (i + 2) % 3;
    double p = atan2(sqrt(3.) * q[i] * R[i], R[i] * R[i] + 1.5 * t[i] * t[prev]);
    double u = atan2(-t[prev] - .5 * t[i], q[i]);
    double v = atan2(t[j] + .5 * t[i], q[j]);
    if (relax >> i & 1) {
      double w = i == 0 ? z * r : (i == 1 ? sig * r : sig * z);
      p += lows[i].l - atan2(-w - .5, q[i] / (i == 2 ? r : 1));
    }
    if (i == 0 && (relax & 1))
      u = lows[0].l;
    if (i == 0 && (relax & 2))
      v = -lows[1].l;
    if (i == 1 && (relax & 4))
      v = -sig * lows[2].l;
    double lo = min(R[i], R[j]), rho = lo / max(R[i], R[j]), x = h * abs(t[i]) / lo;
#ifdef QUARTER
    double F = 1.013 * x * rho + .100 * pow(x, 3) - 1.107 * pow(x, 3) * rho + 1.557 * pow(x, 4) -
               .705 * pow(x, 6);
#else
    double F =
        .91 * x * rho + .732 * pow(x, 3) - pow(x, 3) * rho + .594 * pow(x, 4) - .352 * pow(x, 6);
#endif
    val += pow(R[i] / h, s) * (p - threshold.mid()) - copysign(F, t[i]) * pow(lo / h, s) * (u - v);
  }
  return val;
}
int main() {
  mt19937 rng(34802);
  uniform_real_distribution<double> U(.0005, .9995);
  double worst = 0, err = 0;
  int ng = 0, nv = 0, nb = 0;
  for (int k = 0; k < 80000; k++) {
    int mask = k % 8, sig = k % 16 < 8 ? 1 : -1;
    double s = .25 + U(rng) * .75;
    S = cn(s);
    threshold = cn(2 * pi / 7 + .001);
    Box p = {U(rng), 2 * U(rng) - 1, U(rng), U(rng), U(rng)};
    int relax = (k / 16) % 8 & ~mask;
    Box b = p;
    for (int i = 0; i < 5; i++) {
      auto x = p[i].l;
      double w = .05 * U(rng);
      b[i] = {max(i == 1 ? -1. : (i < 2 ? 0. : .00025), x - w), min(1., x + w)};
    }
    auto e = calc<true>(b, mask, sig, relax);
    auto f = calc<true>(p, mask, sig, relax, e.bound);
    double v = raw(p, mask, sig, s, relax, e.bound);
    double truth = raw(p, mask, sig, s);
    if (v > truth + 1e-9 || v < e.value.l - 1e-10 || v > e.value.h + 1e-10 ||
        v < f.value.l - 1e-10 || v > f.value.h + 1e-10)
      nb++;
    err = max(err, abs(v - f.value.mid()) / (1 + abs(v)));
    for (int i = 0; i < 5; i++) {
      Box x = p, y = p;
      double h = 1e-7;
      x[i] = p[i].l + h;
      y[i] = p[i].l - h;
      double slope =
          (raw(x, mask, sig, s, relax, e.bound) - raw(y, mask, sig, s, relax, e.bound)) / (2 * h);
      auto d = f.dg[i];
      auto t = e.dg[i];
      double gap = abs(slope - d.mid()) / (1 + abs(slope));
      worst = max(worst, gap);
      if (gap > 2e-5)
        ng++;
      if (d.l < t.l - 1e-9 || d.h > t.h + 1e-9)
        nv++;
    }
  }
  printf("value mismatches %d worst %.3g gradient errors %d worst %.3g outside %d\n", nb, err, ng,
         worst, nv);
  return (nb || ng || nv || err > 1.e-10) ? 1 : 0;
}
