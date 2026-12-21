// Relativistic ideal Fermi gas and analytic derivatives on a single adiabat.
// Units: electron rest energy, momentum m_e c, density of states C_d.
// Compile with -O3 -fPIC -shared -std=c++17. No external libraries.
#include <algorithm>
#include <cmath>
using namespace std;

struct Gas {
    double n=0, s=0, p=0;        // net number, entropy, total pressure
    double j0=0, j1=0, j2=0;    // thermal response matrix
};

struct Model {
    int d, order;
    double alpha, rad;             // ion/electron number ratio, dimensionless light coefficient
    const double *nodes, *weights; // Gauss-Legendre nodes and weights on [0,1]

    double coldp(double e, double x) const {
        if(d==4) return e*e*e*(1./3+e*(.25+e*.05));
        if(x<.1) { // integrate p^4 / (3 sqrt(1+p^2)) by its power series
            double v=1, sum=0;
            for(int i=0;i<10;++i){sum+=v/(5+2*i);v*=-x*x*(2*i+1)/(2*i+2);}
            return pow(x,5)*sum/3;
        }
        return (x*(1+e)*(2*x*x-3)+3*asinh(x))/24;
    }

    // Kinetic chemical potential b and thermal energy t, both in m_e c^2.
    // Densities use p^(d-1) dp = (1+e) p^(d-2) de. Subtract the sharp
    // Fermi sea first. Work with y=(e-b)/t around its edge.
    void species(double b,double t,int sign,Gas& g) const {
        if(b>0){
            double x=sqrt(b*(2+b));
            g.n+=sign*(d==4?x*x*x*x:x*x*x)/d;
            g.p+=coldp(b,x);
        }
        double bottom=-b/t;
        if(bottom>=48) return;
        double a=max(bottom,-48.);
        while(a<48){
            double end=min(a+10.,a<0?0.:48.);
            // Regularize the 3D square root at the lower limit.
            bool sq=(d==3 && a==bottom);
            for(int j=0;j<order;++j){
                double u=nodes[j], y=a+(end-a)*(sq?u*u:u);
                double w=weights[j]*(end-a)*t*(sq?2*u:1);
                double e=max(0.,a==bottom?t*(end-a)*(sq?u*u:u):b+t*y);
                double p2=e*(2+e), wt=w*(d==4?p2:sqrt(p2))*(1+e);
                double v=exp(-abs(y)), f=v/(1+v), delta=(y<0?-f:f);
                double j0=wt*f/(1+v);
                g.n+=sign*wt*delta;
                g.s+=wt*(log1p(v)+abs(y)*f);
                g.p+=wt*p2*delta/(d*(1+e));
                g.j0+=j0; g.j1+=sign*y*j0; g.j2+=y*y*j0;
            }
            a=end;
        }
    }

    Gas operator()(double b,double t) const {
        Gas g;
        species(b,t,1,g);
        species(-2-b,t,-1,g);
        double sg=rad*(1+1./d)*pow(t,d);
        g.p+=sg*t/(d+1);
        g.s+=sg;
        g.j2+=d*sg;
        return g;
    }
};

// Rows run from center down a log density grid. Output is N, theta,
// kinetic chemical potential, reduced specific entropy, enthalpy, pressure,
// relative charge error and entropy error. A nonzero return stops the run.
extern "C" int along(int d, double Z, double rad, int k, const double *nodes,
                     const double *weights, double x, double t, int steps,
                     double span, double *out) {
    const double alpha=1/Z, a=alpha*d/2, n0=pow(x,d)/d;
    Model fn{d,k,alpha,rad,nodes,weights};
    double b=x*x/(1+sqrt(1+x*x)), lo=-1, hi=b+1;
    Gas g;
    for(int i=0;;++i){
        g=fn(b,t);
        if(abs(g.n-n0)<1.e-11*n0)break;
        if(i>=100)return -1;
        if(g.n>n0)hi=b; else lo=b;
        double test=b+(n0-g.n)*t/g.j0;
        b=(lo<test && test<hi)?test:.5*(lo+hi);
    }
    const double s0=g.s/n0+a*log(t)-alpha*log(n0), dl=-span/steps;
    for(int i=0;i<=steps;i++){
        double n=n0*exp(i*dl), ds=0, j=0,det=0;
        for(int it=0;;++it){
            if(i) g=fn(b,t);
            ds=(s0-a*log(t)+alpha*log(n))*n-g.s;
            j=g.j2+a*n;
            det=g.j0*j-g.j1*g.j1;
            if(!(det>0))return -2;
            if(abs(n-g.n)<3.e-11*n && abs(ds)<3.e-11*n*max(1.,abs(s0)))break;
            if(it==18||!i)return i+1;
            double db=(j*(n-g.n)-g.j1*ds)/det;
            double dlnt=(g.j0*ds-g.j1*(n-g.n))/det;
            b+=t*db;
            t*=exp(dlnt);
        }
        const double h=b+t*(g.s/n+alpha+a);
        if(!(h>0))return -3;
        double row[]={n,t,b,s0,h,g.p+alpha*n*t,g.n/n-1.,ds/n};
        copy(row,row+8,out+8*i);
        // Tangent predictor on the same entropy per net electron.
        double rhs=g.s+alpha*n;
        b+=t*dl*(n*j-g.j1*rhs)/det;
        t*=exp(dl*(g.j0*rhs-g.j1*n)/det);
    }
    return 0;
}
