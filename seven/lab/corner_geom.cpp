// Stress test of the angle bounds in corner_box.cpp, against 113-bit arithmetic: near straight up or down, next to upright faces, and both, at every scale from 1e-17 to 1.
//   g++ -O3 -march=native -fno-math-errno -fno-trapping-math -ffinite-math-only -fno-signed-zeros -fopenmp -o corner_geom corner_geom.cpp -lquadmath;  ./corner_geom <seconds> <seed>     last line GEOMETRY OK or GEOMETRY BAD
// Part 1: the two angles of one face at points and over small rectangles. Part 2: whole legal corners, closed up in 113 bits, inside boxes of many widths: geom() must keep the box and its folds must hold the true ones, and rel() its relation.
#define main corner_program_main
#include "corner_box.cpp"
#undef main
#include <quadmath.h>
typedef __float128 Q; static const Q HQ=sqrtq((Q)3)/2,PQ=M_PIq;
static Q J2(Q t,Q n){ return (Q).75-t*t-n*n+t*n; }
static Q qTo(Q t,Q n){ Q j=J2(t,n); return atan2q(n-t/2,sqrtq(j>0?j:0)); }
static Q qph(Q t,Q n){ Q j=J2(t,n); return atan2q(sqrtq(j>0?j:0),(Q).5-t*n); }
int main(int c,char**v){ const D secs=atof(v[1]); const int seed=atoi(v[2]); init(); NOSYM=true; long bad=0,np=0,nr=0,nc=0,nrel=0,tight=0; auto t0=chrono::steady_clock::now(); auto el=[&]{return chrono::duration<D>(chrono::steady_clock::now()-t0).count();};
    #pragma omp parallel reduction(+:bad,np,nr,nc,nrel,tight)
    { NOSYM=true; mt19937_64 g(seed*1000+omp_get_thread_num()); uniform_real_distribution<D> U(0,1); auto sc_=[&](D a,D b){return pow(10,a+(b-a)*U(g));}; auto sg=[&]{return U(g)<.5?-1.:1.;};
      auto one=[&]{ D r=U(g); return r<.3?sg()*(1-sc_(-17,-1)):r<.45?sg()*(.5+sg()*sc_(-17,-1)):r<.55?sg()*sc_(-17,-1):r<.65?sg()*(sqrt(.75)+sg()*sc_(-17,-2)):2*U(g)-1; };
      auto mate=[&](D t){ if(U(g)<.45)return one(); D C=h*sqrt((1-t)*(1+t)); return t/2+sg()*C*(U(g)<.8?1-sc_(-16,-1):U(g)); }; // often next to an upright face
      auto in=[&](Q x,I y){ return x>=(Q)y.a&&x<=(Q)y.b; };
      while(el()<secs||(nc*omp_get_num_threads()<1500&&el()<20*secs)){ /* a slow machine goes on until it has seen enough corners */ for(int k=0;k<300;k++){ D t=one(),n=mate(t); if(!(fabs(t)<=1&&fabs(n)<=1)||J2(t,n)<0)continue; np++; if(!in(qTo(t,n),pad(To(t,n),1e-15))||!in(qph(t,n),pad(ph(t,n),1e-15))){ if(!bad++)printf("BAD angle %.17g %.17g\n",t,n); }
              D w=sc_(-16,-.5); I T{max(-1.,t-w*U(g)),min(1.,t+w*U(g))},N{max(-1.,n-w*U(g)),min(1.,n+w*U(g))},r; T.a=min(T.a,t);T.b=max(T.b,t);N.a=min(N.a,n);N.b=max(N.b,n); nr++; bool k1=ToR(T,N,r); if(!k1||!in(qTo(t,n),r)||!in(qph(t,n),phR(T,N))){ if(!bad++)printf("BAD range %.17g %.17g width %g\n",t,n,w); } }
          for(int k=0;k<1500;k++){ D t[J]; bool ok=true; t[0]=one(); for(int j=1;j<J;j++)t[j]=U(g)<.5?(U(g)<.3?0:1)*sc_(-17,-1)*sg()+(U(g)<.5?.5*t[j-1]:0):U(g)<.7?mate(t[j-1]):one(); int q=(int)(U(g)*7)%7; if(k%2){ const int m=2+(int)(U(g)*4)%4; D sa=sg(),sb=sg(); auto near=[&](int i,D z){ t[i]=z*(1-sc_(-16,-2)); const D C=h*sqrt((1-t[i])*(1+t[i])); for(int e:{1,6})t[(i+e)%7]=t[i]/2+C*(2*U(g)-1); }; near(0,sa); near(m,sb); if(m==2)t[1]=sa*.5; do q=(int)(U(g)*7)%7; while(q==0||q==m); } // two nearly vertical rays
              for(int j=0;j<J;j++)ok&=fabs(t[j])<=1; if(!ok)continue; // move ray q (and, half the time, others with it) until the turns add to 2 pi
              bool mv[J]; for(int j=0;j<J;j++)mv[j]=j==q||(U(g)<.3); Q lo=0,hi=0,x[J]; const D span=sc_(-3,0),dir=sg(); auto f=[&](Q s,bool&leg){ Q a=0; leg=true; for(int j=0;j<J;j++){x[j]=t[j]; if(mv[j])x[j]+=s*dir; if(fabsq(x[j])>1)leg=false;} for(int j=0;j<J;j++){Q z=J2(x[j],x[(j+1)%J]); if(z<0)leg=false; a+=qph(x[j],x[(j+1)%J]);} return a-2*PQ; };
              bool l0,l1; Q pv=0,fp=f(0,l0); bool got=false; for(int i=1;i<=24&&!got;i++){ Q s=(Q)span*i/24,fs=f(s,l1); if(l0&&l1&&(fp<0)!=(fs<0)){lo=pv;hi=s;got=true;} pv=s;fp=fs;l0=l1; } if(!got)continue; bool L; const bool neg=f(lo,L)<0; for(int i=0;i<112;i++){ Q m=(lo+hi)/2; if((f(m,L)<0)==neg)lo=m;else hi=m; } f(lo,L); if(!L)continue; { bool pole=false; for(int j=0;j<J;j++)pole|=1-fabsq(x[j])<(Q)1e-25; if(pole)continue; } // exactly upright: the heights do not fix the fold; nearby corners stand in for it
             
              const D w=sc_(-16,-1); Box B; B.d=0; for(int j=0;j<J;j++){ D m=(D)x[j]; B.t[j].a=max(-1.,min(m-w*U(g),nextafter(m,-2.))); B.t[j].b=min(1.,max(m+w*U(g),nextafter(m,2.))); }
              nc++; I Th[J]; bool keep=geom(B,Th); if(!keep){ if(!bad++){printf("BAD corner lost, width %g:",w);for(int j=0;j<J;j++)printf(" %.17g",(D)x[j]);puts("");} continue; }
              bool z=true; Q th[J]; for(int j=0;j<J;j++){ th[j]=qTo(x[j],x[(j+1)%J])+qTo(x[j],x[(j+6)%J]); z&=in(th[j],Th[j]); tight+=Th[j].b-Th[j].a<1e-3; } if(!z){ if(!bad++){printf("BAD fold, width %g:",w);for(int j=0;j<J;j++)printf(" %.17g",(D)x[j]);puts("");} }
              Rel r; r.n=0; if(rel(B,r)){ nrel++; Q s=0; for(int m=0;m<r.n;m++)s+=r.s[m]*th[r.j[m]]; if(!in(s,pad(r.C,1e-12))){ if(!bad++){printf("BAD relation %.12g not in [%.12g %.12g], width %g:",(D)s,r.C.a,r.C.b,w);for(int j=0;j<J;j++)printf(" %.17g",(D)x[j]);puts("");} } } } } }
    printf("%ld angles, %ld rectangles, %ld corners (%ld relations, %ld folds known to 1e-3), %ld bad\nGEOMETRY %s\n",np,nr,nc,nrel,tight,bad,bad||nc<1000?"BAD":"OK"); return bad||nc<1000; }
