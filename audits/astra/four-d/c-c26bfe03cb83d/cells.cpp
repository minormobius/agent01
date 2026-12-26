// Build against the unchanged corner_box.cpp at the pin, with the owner's flags.
#define main corner_entry_point
#include "corner_box.cpp"
#undef main
#include <cassert>
#include <fstream>
#include <iomanip>
#include <iostream>

using L = long double;
struct Cost {L p, q;};

// Independent scalar expression for corner_box.rule, using rational functions
// of speed and reciprocal speed instead of log / tanh / cosh.
Cost exact(L a, L g) {
    L u = min(g,1/g), v = sqrtl(u), r = sqrtl(v), sign = g<1?-1:1;
    auto odd = [sign](L w){return sign*(1-w)/(1+w);};
    L T1=odd(u*u),s1=2*u/(1+u*u),s4=2*r/(1+v);
    L z = a*v;
    L p=1+.9182L*odd(u)-.0482L*T1+.0313L*odd(powl(u,6))
        +a*(.4732L*odd(v)-.0643L*T1)-.4292L*a*a*odd(powl(u,6));
    L q= .1648L*a+.0520L*a*a*a-1.0686L*powl(z,19.L/12)+.1436L*powl(z,4)
         - (1.4783L*s1*a+(1.1094L+.4933L*s4)*a*a)/acosl(-1);
    return {p,q};
}
int main(int argc,char**argv){
    assert(argc==2);
    ifstream in(argv[1]);
    int id,count=0;
    D val;
    while(in>>id>>val){A[id]=val;++count;}
    assert(count==13);
    init();
    fine();
    long tests=0,queries=0;
    L slack=1e6,raw=1e6;
    for(int i=0;i<R;i++) for(int k=0;k<SUB;k++){
        // Intersect the padded fine range with the parent cell.
        D lo=max(rc[i].g0,sg0[i][k]),hi=min(rc[i].g1,sg1[i][k]);
        if(lo==0)lo=1e-130;
        L gs[3]={lo,sqrtl(L(lo)*hi),hi};
        for(L g:gs) {
            for(int n:{NB,NB2})for(int b=0;b<n;b++)for(int side:{0,1}){
                L a=L(b+side)/n;
                Cost c=exact(a,g);
                L p=n==NB?fP[i][k][b]:gP[i][k][b];
                L q=n==NB?fA[i][k][b]:gA[i][k][b];
                L upper=n==NB?fB[i][k][b]:gB[i][k][b];
                raw=min({raw,c.p-p,c.q-q,upper-c.q});
                assert(raw>=0);
                tests++;
            }
        }
        for(D a:{0.,1e-14,1./1024,.1171875,.5,.99999999,1.})for(int s:{-1,1}){
            L g=gs[(i+k)%3];
            D t=s*a*min(1.L,g);
            if(fabsl(t)>min(g,1.L))t=nextafter(t,0.);
            Cost c=exact(fabsl(t)/min(g,1.L),g);
            int f=i*SUB+k;
            I folds[]={{-PI,PI},{-PI,-PI+1e-9},{-.1,.1},{PI-1e-9,PI}};
            I F=folds[(i+2*k)%4];
            TS row{};
            row.a=max(-1.,t-1e-15);row.b=min(1.,t+1e-15);
            mkTS(row,F);
            for(D theta:{F.a,(F.a+F.b)/2,F.b}){
                L K=c.p+s*theta*c.q;
                L target=min(K,K*sqrtl(sqrtl(min(1.L,g))));
                float x=theta;
                float c0=row.C0[i]+x*row.C1[i];
                float f0=F0_(row,f,x,x);
                float basic=row.P[i]+x*(x>=0?row.Qa[i]:row.Qb[i]);
                float m=1e9,n=1e9;
                least(i,k,abs(t),abs(t),s*x,s*x,m,n,g*(1-1e-7),g*(1+1e-7));
                float h0=max(m-4e-6f,f0);
                auto pay=[](float u,float gain){return u<0?u:u*gain;};
                L lower=max(pay(max(basic,c0),row.ga[i]),pay(h0,gF[f]));
                slack=min(slack,target-lower);
                if (lower>target) cerr<<setprecision(18)<<"over "<<i<<" "<<k<<" a "<<a<<" g "<<g<<" t "<<t<<" fold "<<theta<<" p q "<<c.p<<" "<<c.q<<" target "<<target<<" got "<<lower<<" c0 f0 basic least "<<c0<<" "<<f0<<" "<<basic<<" "<<m<<"\n";
                assert(lower<=target);
                queries++;
            }
        }
    }
    cout<<setprecision(12)<<"raw "<<tests<<" min slack "<<raw<<"; queries "<<queries<<" min slack "<<slack<<"\n";
}
