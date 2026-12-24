// All source choices for each of the fixed job draws, conditional on source != sink.
#include <cmath>
extern "C" void average(const int m, const int n, const int nt, const double *B,
                         const double *H, const int *t, const double *wt, double *F) {
    for(int e=0;e<m;++e) {
        const double *q=B+e*n;
        double total=0;
        for(int k=0;k<nt;++k) {
            double a=0, x=q[t[k]];
            #pragma omp simd reduction(+:a)
            for(int h=0;h<n;++h) a+=H[h]*std::abs(q[h]-x);
            total+=a*wt[k];
        }
        F[e]=total;
    }
}
