// Open a finished sheet: minimise the contact energy with every edge held at 1.   ./widen IN.bin OUT.bin [--dhat d] [--steps n] [--mu m] [--threads k]
#include "solver.hpp"
#include <map>
#include <string>
using std::string; static std::map<string, string> opt; static double num(const char* k, double d) { auto i = opt.find(k); return i == opt.end() ? d : atof(i->second.c_str()); }
int main(int argc, char** argv) {
  for (int i = 3; i + 1 < argc; i += 2) opt[argv[i] + 2] = argv[i + 1]; if (num("threads", 0) > 0) omp_set_num_threads((int)num("threads", 1)); setvbuf(stdout, 0, _IOLBF, 0);
  FILE* h = fopen(argv[1], "rb"); int hd[2]; if (!h || fread(hd, 4, 2, h) != 2) return 2; Solver S; S.init(makeDisk(hd[0])); if (fread(S.x.data(), 24, S.V, h) != (size_t)S.V) return 2; fclose(h);
  S.dhat = num("dhat", 0.3); S.mu = num("mu", 1e-4); S.dual = 1; S.lamMax = num("lam", 10); double ridge = num("ridge", 3e-3), skin = 0.3 * S.dhat, t0 = now(), tl = t0; int steps = (int)num("steps", 500); S.rebuild(skin);
  auto quant = [&](double* q) { vector<double> d; for (auto& c : S.C) d.push_back(c.d); std::sort(d.begin(), d.end()); double f[4] = {0, .001, .01, .1}; for (int j = 0; j < 4; j++) q[j] = d.empty() ? 9 : d[(size_t)(d.size() * f[j])]; };
  auto save = [&]() { FILE* o = fopen(argv[2], "wb"); fwrite(hd, 4, 2, o); fwrite(S.x.data(), 24, S.V, o); fclose(o); };
  for (int s = 0; s <= steps; s++) { if (s == steps || now() - tl > num("every", 10)) { tl = now(); double q[4]; quant(q); double B = 0; for (auto& c : S.C) B += S.phi(c.d); printf("%6.1fs step %d energy %.4g strain %.1e gap %.4f, .1%% %.4f 1%% %.4f 10%% %.4f, %zu contacts, %.0f cg/step, back %ld\n", now() - t0, s, B, S.maxStrain(), q[0], q[1], q[2], q[3], S.C.size(), (double)S.nCG / std::max(1L, S.nStep), S.nBack); }
    if (s < steps && now() - t0 < num("minutes", 1e9) * 60) S.step(300, 0.02, ridge, skin); }
  double e = S.polish(20); S.rebuild(skin); printf("done: gap %.5f, edge error %.1e, crossings %ld\n", S.minGap, e, S.crossings()); save(); return 0;
}
