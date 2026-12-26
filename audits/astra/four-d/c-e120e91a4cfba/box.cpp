// Compile against the unmodified source in seven/lab. No rule is loaded.
#define main corner_program_main
#include "corner_box.cpp"
#undef main

int main() {
    double a, b, c;
    if (scanf("%lf%lf%lf", &a, &b, &c) != 3) return 2;
    Box B{};
    B.t[0] = {a - 1e-4, a};
    B.t[1] = B.t[6] = {b, b + 1e-6};
    for (int j = 2; j <= 5; ++j) B.t[j] = {c - 1e-6, c + 1e-6};
    I fold[J]{}, side{};
    if (!ToR(B.t[0], B.t[1], side)) return 3;
    I turn = phR(B.t[0], B.t[1]);
    printf("a,b,c %a %a %a\n", a, b, c);
    printf("C squared %.17g, fused %.17g\n", Csq(a), fma(-a,a,1.));
    printf("longitude lower %.17g, two-inclination lower %.17g\n", turn.a, 2*side.a);
    double sum = 0;
    for (int i = 0; i < J; ++i) sum += phR(B.t[i], B.t[(i+1)%J]).a;
    printf("sum of lower bounds minus 2pi %.17g\n", sum - 2*PI);
    bool keep = geom(B,fold);
    printf("geom %s\n", keep ? "retains" : "discards");
    if (!keep) printf("eval state %d\n", eval(B).state);
}
