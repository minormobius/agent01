// Inspect the pinned tables but evaluate an independent, sparse 25-term rule.
#define main owner_main
#include "fold_box.cpp"
#undef main
#include <cassert>
using L = long double;
const L pi = acosl(-1.L);
static L W[112];
struct Eval {
  L m, d, t1, t2, t4, t8, t16, t24, s1, s4, s16;
  bool slow;
  Eval(L g) {
    m = min(1.L, g);
    slow = g < 1;
    d = min(g, 1 / g);
    L l = logl(g) / 8;
    t1 = tanhl(l);
    t2 = tanhl(2 * l);
    t4 = tanhl(4 * l);
    t8 = tanhl(8 * l);
    t16 = tanhl(16 * l);
    t24 = tanhl(24 * l);
    s1 = 1 / coshl(2 * l);
    s4 = 1 / coshl(8 * l);
    s16 = 1 / coshl(32 * l);
  }
  array<L, 4> poly(L a) const {
    L b = a * a, c = b * b;
    return {-(W[0] + W[4] * b) * t1 - (W[8] + W[10] * a) * t2 -
                (W[18] * a + W[22] * c) * t4 - W[26] * a * t8 - W[36] * b * t24,
            -(W[17] * t4 + W[39] * t24 * c) / 4,
            -a * (W[46] * s1 + W[52] * s4) - W[62] * s16 * c -
                W[64] * powl(a * sqrtl(d), 1.5L),
            -a * (W[47] * s1 + W[59] * s16) / 6};
  }
  L payment(L t, L th, L e, L f) const {
    L a = fabsl(t) / m, v = t < 0 ? -th : th;
    auto u = poly(a);
    L x = slow ? f : e, y = slow ? e : f;
    return u[0] + u[1] * th * th + v * (u[2] + u[3] * th * th) -
           W[66] * t1 * x * x - (W[76] + a * W[79]) * t4 * y * y -
           (W[77] * t4 + W[86] * t16) * e * f +
           (W[93] + W[97] * s4) * (e * e - f * f) -
           a * v * (W[100] + W[108] * s4) * (e * e + f * f);
  }
};
void coefficients() {
  long long n = 0;
  for (int f = 0; f < RF; f++) {
    int i = f / SUB, j = f % SUB;
    for (L g :
         {f ? (L)sg0[i][j] : 1e-200L, f == RF - 1 ? 1e200L : (L)sg1[i][j]}) {
      Eval calc(g);
      for (int nb : {NB, NB2}) {
        auto v = nb == NB ? tb0 : tb1;
        for (int k = 0; k <= nb; k++) {
          auto ref = calc.poly((L)k / nb);
          for (int b : {k - 1, k})
            if (b >= 0 && b < nb) {
              int idx = f * nb + b;
              for (int t = 0; t < 4; t++) {
                assert(fabsl(ref[t] - v[t][idx]) <= v[t + 4][idx]);
                n++;
              }
            }
        }
      }
    }
  }
  printf("Coefficient endpoint checks %lld\n", n);
}
void rays() {
  long count = 0;
  static TS t;
  for (int j = 0; j < 32; j++) {
    L th = pi * (j == 0   ? -1
                 : j == 1 ? 1
                 : j == 2 ? 0
                          : 2.L * (j - 3) / 28 - 1);
    L radius = (pi - fabsl(th)) / 2;
    double rad = j % 2 ? .000001 : .31;
    I F = {(double)th - rad, (double)th + rad};
    for (int s : {-1, 1}) {
      t.a = s < 0 ? -1 : 0;
      t.b = s < 0 ? 0 : 1;
      mkTS(t, F);
      for (int k = 0; k < RF; k++) {
        int i = k / SUB, r = k % SUB;
        double low = sg0[i][r], high = sg1[i][r];
        L g = k == 0 ? 1e-40L : k == RF - 1 ? 1e40L : sqrtl((L)low * high);
        Eval calc(g);
        for (L a : {0.L, 1.L, .499999999L}) {
          L t0 = s * a * calc.m;
          float p = 1e9, q = 1e9;
          least(i, r, (double)fabsl(t0), (double)fabsl(t0), s * F.a, s * F.b, p,
                q, (double)min(1e29L, g) * (1 - 1e-7),
                (double)min(1e30L, g) * (1 + 1e-7));
          for (L e : {-radius, radius})
            for (L f : {-radius, radius}) {
              const L val = calc.payment(t0, th, e, f);
              Lean lean = leanR(e - 1e-7, e + 1e-7, F.a, F.b, s > 0, s < 0);
              float v = leanLow(&t.wL[0][k], &t.wH[0][k], RF, lean, f - 1e-6,
                                f + 1e-6);
              float u = leanLow(&t.cL[0][i], &t.cH[0][i], R, lean, f - 1e-6,
                                f + 1e-6);
              float crude = t.P[i] + min({F.a * t.Qa[i], F.a * t.Qb[i],
                                          F.b * t.Qa[i], F.b * t.Qb[i]});
              float line = t.C0[i] + min(F.a * t.C1[i], F.b * t.C1[i]);
              float c[4] = {min(p, q) + v, F0_(t, k, F.a, F.b) + v, line + u,
                            max(line, crude) + u};
              for (int b = 0; b < 4; b++) {
                float y = c[b], bound = y * (b < 2 ? (y < 0 ? gH[k] : gF[k])
                                                   : (y < 0 ? gA1[i] : gA0[i]));
                for (L power : {.15L, .20L, .25L}) {
                  if (bound > val * powl(calc.m, power)) {
                    printf("Mismatch at %d %d %.6Lg %.6Lg %d %.8g %.8Lg\n", j,
                           k, g, a, b, bound, val);
                    exit(1);
                  }
                  count++;
                }
              }
            }
        }
      }
    }
  }
  printf("Four paths including three powers %ld\n", count);
}
void sentinel() {
  // A single transition at ray 0. No assertion that all its ancestors survive
  // cost pruning.
  const D t[] = {.6616219518207171,  .1300795488370543,   -.4925868169939386,
                 .05047837326906948, -.22867616166504023, -.5006869601380858,
                 -.286762266278363};
  Box B{};
  I Th[J];
  for (int i = 0; i < J; i++)
    B.t[i] = {floor(t[i] * 1073741824) / 1073741824,
              (floor(t[i] * 1073741824) + 1) / 1073741824};
  assert(geom(B, Th));
  Work w;
  for (int i = 0; i < J; i++)
    w.th[i] = roundF(Th[i]);
  Cell x{}, y{};
  for (int j : {6, 0}) {
    Cell &a = j ? x : y;
    a.a0 = B.t[j].a;
    a.a1 = B.t[j].b;
    a.b0 = B.t[(j + 1) % 7].a;
    a.b1 = B.t[(j + 1) % 7].b;
    a.z0 = -1e12;
    a.z1 = -8 * pow(3, 14);
    assert(fill(w, j, a));
  }
  float ta = Th[0].a - 1e-6, tb = Th[0].b + 1e-6;
  float tl = max(ta, x.i0 + y.o0), tu = min(tb, x.i1 + y.o1);
  assert(tl <= tu && tu < 0);
  I mx = pad(sc(.25 / h, I{y.a0 + y.b0, y.a1 + y.b1}), 1e-7),
    my = pad(sc(.25 / h, I{x.a0 + x.b0, x.a1 + x.b1}), 1e-7);
  const I X{mx.a + y.z0, mx.b + y.z1}, Y{my.a - x.z1, my.b - x.z0};
  const D s_ = (D)tl > 0 ? 1 : -1, c0 = cos((D)tl), c1 = cos((D)tu);
  const I C_{min(c0, c1), max(c0, c1)};
  auto most = [&](I p, I q) {
    const I m = mul(q, C_);
    return s_ > 0 ? p.b + m.b : -(p.a + m.a);
  };
  const D e_ = 1e-9 * (1 + mag(X) + mag(Y));
  printf("ray 0 after 14 outer splits, fold [%.9g,%.9g], cosines [%.9g,%.9g]\n",
         tl, tu, C_.a, C_.b);
  printf("most(Y,X) %.6f against cutoff %.6f, most(X,Y) %.6g\n", most(Y, X),
         -e_, most(X, Y));
  assert(most(Y, X) < -e_);
  // If X extends to -infinity the minimum of Y+X*cos(theta) is -infinity.
  assert(C_.b > 0 && y.z0 == -1e12);
  const L z[7] = {-1e14L,
                  -.9981186125163326L * 1e14L,
                  5e14L,
                  2.949610007102897L * 1e14L,
                  -4.999027520571449L * 1e14L,
                  -5e14L,
                  -7e8L};
  L total = 0;
  auto angle = [](L a, L b) {
    return atan2l(b - a / 2, sqrtl(.75L - a * a - b * b + a * b));
  };
  for (int j = 0; j < J; j++) {
    int l = (j + 6) % 7, r = (j + 1) % 7;
    L to = angle(t[j], t[r]), ti = angle(t[j], t[l]), q = to + ti;
    L a = (t[j] + t[r]) / (4 * h) + z[j], b = (t[j] + t[l]) / (4 * h) - z[l];
    L v = (b + cosl(q) * a) / sinl(q), u = (a + cosl(q) * b) / sinl(q);
    assert(u > 0 && v > 0);
    L g = hypotl(t[j], hypotl(a, v));
    assert(g > 1);
    total += Eval(g).payment(t[j], q, (to - ti) / 2,
                             (atan2l(u, b) - atan2l(v, a)) / 2);
  }
  printf("Approximate full payment at center %.6Lf\n", total);
}
void angles() {
  long n = 0;
  for (int j = 0; j <= 128; j++)
    for (int k = 0; k <= 128; k++)
      for (L r : {0.L, 1e-9L, 1.L, 1e8L, 1e11L}) {
        L a = pi * j / 128, b = pi * k / 128, th = pi - a - b;
        L x = r * cosl(a), y = r * cosl(b);
        float tl = th - 1e-6, tu = th + 1e-6;
        if (tl <= 0 && tu >= 0)
          continue;
        L s = tl > 0 ? 1 : -1;
        double c0 = cos((double)tl), c1 = cos((double)tu);
        I C = {min(c0, c1), max(c0, c1)};
        I X = {(double)x - 1e-7, (double)x + 1e-7},
          Y = {(double)y - 1e-7, (double)y + 1e-7};
        auto hi = [&](I v, I w) {
          I h = mul(w, C);
          return s > 0 ? v.b + h.b : -(v.a + h.a);
        };
        if (min(hi(X, Y), hi(Y, X)) < -1e-9 * (1 + mag(X) + mag(Y))) {
          printf("failed %d %d %.15Lg %.15Lg %.15Lg %.15Lg %.15g %.15g\n", j, k,
                 r, x, y, th, hi(X, Y), hi(Y, X));
          exit(1);
        }
        n++;
      }
  printf("Two sign tests on %ld angle pairs and radii\n", n);
}
int main() {
  ifstream data("sheets/fold15.rule");
  int k, n = 0;
  L v;
  while (data >> k >> v) {
    assert(k >= 0 && k < 112);
    W[k] = v;
    A[k] = v;
    n++;
  }
  assert(n == 25 && S1 == .15 && S == .25);
  init();
  fine();
  leanTables();
  assert(RICH);
  sentinel();
  angles();
  coefficients();
  rays();
}
