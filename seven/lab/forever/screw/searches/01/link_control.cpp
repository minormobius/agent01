// A pair of disjoint exact seven-stars tending to a repeated pole
// with every two-step chord still large. See link.md.
#include "band.hpp"

V operator*(I a,V b){return {a*b.x,a*b.y,a*b.z};}
V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
V turn(V a){return {-a.x,-a.y,a.z};}
int main(){
    constexpr int parts=32;
    for(int k=0;k<parts;k++){
        I t(frac(k,4*parts).l,frac(k+1,4*parts).h);
        I c=rt(1-sq(t)),z=half/c;
        V a={0,-t,c},d=turn(a),b={rt(1-sq(z)),0,z};
        V e=frac(1,3)*(b+d)+rt(frac(8,9))*cross(d,b);
        V h=turn(b),i=turn(e),j=frac(2,3)*(h+i)-a;
        // In the limit t=0 the two zero projections keep the same azimuths.
        assert(b.x.l>0&&e.x.l>0&&e.y.l>0);
        assert(j.x.h<0&&j.y.h<0&&cross(j,i).z.l>0);
        V p[]={a,b,e,d,h,j,i};
        for(int r=0;r<7;r++){
            I gap=len(p[r]-p[(r+2)%7]);
            assert(gap.l>frac(9,16).h);
            // Sanity checks. The identities for all t are proved algebraically.
            for(I test:{len(p[r]),len(p[r]-p[(r+1)%7])})
                assert(test.l<=Q&&test.h>=Q);
        }
    }
    printf("%d intervals: positive angular order for 0<t<=1/4, two-step chords >3/4 through t=0\n",parts);
}
