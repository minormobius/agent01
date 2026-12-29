// Extract the actual arrays from the pinned numerical search.
// Compile with the original lab directory on the include path.
#define main archived_worker_main
#include "corner_box.cpp"
#undef main

static_assert(R == 80 && SUB == 8 && NB == 128 && NB2 == 1024);
static_assert(sizeof(float) == 4 && sizeof(double) == 8);
template <class T> static void dump(const T &x) {
  if (fwrite(&x, sizeof(x), 1, stdout) != 1)
    exit(1);
}

int main(int argc, char **argv) {
  if (argc != 2)
    return 1;
  FILE *file = fopen(argv[1], "r");
  if (!file)
    return 1;
  int key = 0, count = 0;
  double value = 0;
  while (fscanf(file, "%d %lf", &key, &value) == 2) {
    if (key < 0 || key >= 126)
      return 1;
    A[key] = value;
    count++;
  }
  if (count != 13 || ferror(file) || fclose(file) != 0)
    return 1;
  S = .25;
  init();
  fine();
  for (int i = 0; i < R; i++) {
    dump(rc[i].g0);
    dump(rc[i].g1);
    dump(gA0[i]);
    dump(rc[i].m0);
    dump(rc[i].m1);
    for (auto z : {rc[i].T5, rc[i].T1, rc[i].T3, rc[i].T25, rc[i].S1, rc[i].S4,
                   rc[i].rg}) {
      dump(z.a);
      dump(z.b);
    }
    for (int k = 0; k < SUB; k++) {
      int f = i * SUB + k;
      dump(sg0[i][k]);
      dump(sg1[i][k]);
      dump(e0[f]);
      dump(e1[f]);
      dump(gF[f]);
      dump(fP[i][k]);
      dump(fA[i][k]);
      dump(fB[i][k]);
      dump(gP[i][k]);
      dump(gA[i][k]);
      dump(gB[i][k]);
    }
  }
  return fflush(stdout) != 0;
}
