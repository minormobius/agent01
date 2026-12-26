// Exercise the two local speed filters with legal projections. Supply
// enclosing fold intervals directly, bypassing the height-box conversion.
#define main corner_program_main
#include "corner_box.cpp"
#undef main
#include <cassert>

int main() {
    size_t tested=0;
    long double pi=acosl(-1.L);
    for (int sign : {-1,1}) {
        for (int i=0; i<=65; ++i) {
            long double d = i==65 ? 0 : .999L * exp2l(-i);
            long double theta=sign*(pi-d);
            for (int j=0; j<=64; ++j) {
                long double alpha=d*j/64, beta=d-alpha;
                for (long double r : {0.L,1e-20L,1e-8L,0.01L,.5L,1.L,1e3L,1e8L,1e11L}) {
                    double x=sign*r*cosl(alpha), y=sign*r*cosl(beta);
                    I X=pad({x,x},1e-7), Y=pad({y,y},1e-7);
                    float tl=theta-1e-6L, tu=theta+1e-6L, nl,nh,sl,sh;
                    assert(tl<=theta && theta<=tu);
                    rtheta(X,Y,tl,tu,nl,nh,sl,sh);
                    // Independent comparisons, retaining the production thresholds.
                    long double lo=max(0.L,max(fabsl(x),fabsl(y))-1.000001e-7L);
                    assert(lo<=r);
                    long double dl=pi-min(fabsl(tl),fabsl(tu))+1.e-6L;
                    if (dl<1 && max(mag(X),mag(Y))<1e9)
                        assert(r*cosl(dl)<=min(mag(X),mag(Y)));
                    assert(r*r>=double(nl)/sh);
                    if (sl>1e-6f) assert(r*r<=double(nh)/sl);
                    ++tested;
                }
            }
        }
    }
    printf("%zu projection cases retained with enclosing folds\n",tested);
}
