// Exercise the actual branch against an independent reciprocal-speed formula.
#define main owner_main
#include "corner_box.cpp"
#undef main
#include <cassert>
#include <fstream>
#include <iomanip>
#include <iostream>

using Real = long double;
const Real piL = acosl(-1.L);
long ranges = 0, points = 0, aliases = 0, tails = 0;
Real raw_room = 100, stored_room = 100;

// Absolute height, sign absorbed into the fold. Coefficients from the decimal rule.
Real reference(Real a, Real g, Real angle) {
    Real w = min(g, 1/g), v = sqrtl(w), r = sqrtl(v);
    Real t = a / min(1.L, g), z = t * v;
    auto T = [g](Real x) { return (g < 1 ? x-1 : 1-x)/(1+x); };
    Real p = 1 + .9182L*T(w) - .0482L*T(w*w) + .0313L*T(w*w*w*w*w*w)
             + t*(.4732L*T(v)-.0643L*T(w*w)) - .4292L*t*t*T(w*w*w*w*w*w);
    Real q = .1648L*t + .052L*t*t*t - 1.0686L*powl(z,19.L/12) + .1436L*z*z*z*z
             - (1.4783L*(2*w/(1+w*w))*t + (1.1094L+.4933L*2*r/(1+v))*t*t)/piL;
    Real k = p + angle*q;
    return min(k, k*sqrtl(sqrtl(min(1.L,g))));
}

void probe(D g0,D g1,D ta,D tb,D l,D u) {
    assert(1e-9<g0 && g0<=g1 && g1<1e9 && g1<=1.01*g0);
    assert(0<=ta && ta<=tb && tb-ta<=.01 && ta<=min(1.,g1));
    if (ta==g0 || l==g0 || l==ta) ++aliases;
    if (tb>min(1.,g1)) ++tails;
    for (int s : {-1,1}) {
        D b = direct(ta,tb,g0,g1,s<0?-u:l,s<0?-l:u);
        float f = (float)b-1e-6f;
        assert(b<1e8);
        ++ranges;
        // Independent indices even if two low endpoints are equal.
        for (Real g : {Real(g0),Real(g1),(Real(g0)+g1)/2}) {
            Real top = min({Real(tb),1.L,g});
            if (top<ta) continue;
            for (Real a : {Real(ta),top,(Real(ta)+top)/2}) {
                for (Real th : {Real(l),Real(u),(Real(l)+u)/2}) {
                    Real y=reference(a,g,s*th);
                    assert(y>=b && y>=f);
                    raw_room=min(raw_room,y-b);
                    stored_room=min(stored_room,y-f);
                    ++points;
                }
            }
        }
    }
}

int main(int argc,char **argv) {
    assert(argc==2 && numeric_limits<Real>::digits>=64);
    ifstream file(argv[1]);
    int id,n=0;
    D value;
    while (file>>id>>value) { A[id]=value; ++n; }
    assert(n==13);
    mt19937_64 random(657403);
    auto u=[&](){return (random()>>11)*0x1p-53;};
    for(int i=0;i<120000;i++) {
        D a=exp((2*u()-1)*20.7);
        switch(i%11) {
            case 0: a=nextafter(1e-9,1.); break;
            case 1: a=nextafter(1e9,0.); break;
            case 2: a=1.; break;
            case 3: a=nextafter(1.,0.); break;
            case 4: a=1-u()*.004; break;
        }
        D b=min(nextafter(1e9,0.),a*(1+(i%7?u()*.01:0)));
        D cap=min(b,1.), t=cap*u();
        switch(i%8) {
            case 0: t=0; break;
            case 1: t=min(a,1.); break;
            case 2: t=cap; break;
            case 3: t=nextafter(cap,0.); break;
            case 4: t=1e-290; break;
        }
        D h=min(1.,t+(i%5?u()*.00999:0));
        if(i%3) h=min(h,cap);
        D l=(2*u()-1)*PI;
        if(i%4==0)l=t;
        if(i%4==1)l=-PI;
        if(i%4==2)l=nextafter(PI,0.);
        D r=min(PI,l+(i%13?u()*.499:0));
        probe(a,b,t,h,l,r);
    }
    cout<<setprecision(10)<<"signed ranges "<<ranges<<", comparisons "<<points
        <<", aliased and over-cap input boxes "<<aliases<<" "<<tails
        <<", min slack raw and stored "<<raw_room<<" "<<stored_room<<"\n";
}
