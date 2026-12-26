// Box proof attempt for a corner rule (OUTWARD.md, "A corner is seven heights").
// A corner: heights t_0..t_6 of its rays over the horizontal plane, longitudes phi(t_j,t_j+1) adding to 2 pi, one spin z_j per face. With h = sqrt(3)/2, C_j^2 = 1-t_j^2:
//   sin To_j = (t_j+1 - t_j/2)/(h C_j), sin Ti_j = (t_j-1 - t_j/2)/(h C_j), fold th_j = To_j + Ti_j, m_j = (t_j + t_j+1)/(4h)
//   neighbour j moves at speed g_j; square to its ray the velocity has length r, r^2 = g_j^2 - t_j^2, and makes angles al, be in [0,pi] with its two faces:
//   r cos al = m_j + z_j,  r cos be = m_j-1 - z_j-1,  al + be = pi - th_j
//   value = sqrt5 - 7 + sum_j min(K_j, min(1,g_j)^S K_j),  K = P(t,g) + th Q(t,g)
// For a box of heights the least value over all spins is bounded below by a closed chain of seven steps over cells (an interval of t_j, of t_j+1 and of the spin); cells that can still matter are bisected.
// The multiplier mu carries the angle sum. bound() adds the relation between the folds at two or three near-vertical rays. Padding stands in for directed rounding: a numerical proof, not an interval-certified one.
//   g++ -O3 -march=native -fno-math-errno -fno-trapping-math -ffinite-math-only -fno-signed-zeros -fopenmp -o corner_box corner_box.cpp      RULE=<file of "column coefficient" lines: still_fit.py's columns>
//   ./corner_box prove <S> <margin> <seconds> <from> <to> <maxdepth>   every grid box whose hash is in [from,to); last line PROVED or INCOMPLETE. AT="t0 .. t6": only those round one corner
//   ./corner_box check <S> <margin> <file>                        soundness: lines "value t0 .. t6" of real corners; no bound may exceed the value
//   ./corner_box box <S> <margin> 0 <a0 b0 .. a6 b6>              one box, round by round
//   ./corner_box dive <S> <margin> <seconds> <seed> [maxdepth]    random dives: an unbiased but noisy estimate of the number of boxes, and where they get stuck
//   ./corner_box pool / score                                     samples of boxes of one depth, and the share a rule leaves open (to tune rules)
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstring>
#include <vector>
#include <random>
#include <sstream>
#include <array>
#include <algorithm>
#include <chrono>
#include <omp.h>
using namespace std; typedef double D; const D PI=M_PI,h=sqrt(3.)/2,INF=1e30,E=1e-9; const int J=7;
D S=.25,MARG=.01; int MAXD=60,ROUNDS=16;
struct I{D a,b;}; static inline I operator+(I x,I y){return {x.a+y.a,x.b+y.b};} static inline I operator-(I x,I y){return {x.a-y.b,x.b-y.a};} static inline I sc(D k,I x){return k>=0?I{k*x.a,k*x.b}:I{k*x.b,k*x.a};}
static inline I mul(I x,I y){D p=x.a*y.a,q=x.a*y.b,r=x.b*y.a,s=x.b*y.b;return {min(min(p,q),min(r,s)),max(max(p,q),max(r,s))};} static inline I pad(I x,D e=E){return {x.a-e,x.b+e};} static inline D clp(D x,D a,D b){return x<a?a:x>b?b:x;} static inline D mag(I x){return max(fabs(x.a),fabs(x.b));}
static inline D Csq(D t){return max(0.,(1-t)*(1+t));}
// Angles close to a pole or to an upright face (found missing by Astra, c-e120e91a4cfba): 1 - t^2 and 3/4 - t^2 - n^2 + tn lose their digits there. With u = n - t/2 and H = h sqrt((1-t)(1+t)), J^2 = (H-u)(H+u);
// To = atan2(u, J), phi = atan2(J, 1/2 - tn). J is enclosed, not computed, and the two functions return both ends. Build WITHOUT -ffast-math: it may undo the factoring.
static inline I Jen(D t,D n){ const D H=h*sqrt(Csq(t)),u=n-t/2,p=(H-u)*(H+u),e=2e-15*(H+fabs(u))*(H+fabs(u)); return {sqrt(max(0.,p-e)),sqrt(max(0.,p+e))}; }
static inline I To(D t,D n){ const I k=Jen(t,n); const D u=n-t/2; if(k.b<1e-150)return u>0?I{PI/2,PI/2}:u<0?I{-PI/2,-PI/2}:I{-PI/2,PI/2}; const D x=atan2(u,k.a),y=atan2(u,k.b); return {min(x,y),max(x,y)}; }
static bool ToR(I t,I n,I&r){ // To rises with n; in t it falls while t n < 1/2. false: no legal point
    D L=-INF; // legality: 3/4 - t^2 - n^2 + t n >= 0 somewhere
    for(D a:{t.a,t.b,clp(n.a/2,t.a,t.b),clp(n.b/2,t.a,t.b)}) for(D b:{n.a,n.b,clp(a/2,n.a,n.b)}) L=max(L,.75-a*a-b*b+a*b); if(L<-1e-12) return false;
    D lo=min(To(t.a,n.a).a,To(t.b,n.a).a),hi=max(To(t.a,n.b).b,To(t.b,n.b).b); if(n.a){D s=.5/n.a; if(s>t.a&&s<t.b) lo=min(lo,To(s,n.a).a);} if(n.b){D s=.5/n.b; if(s>t.a&&s<t.b) hi=max(hi,To(s,n.b).b);} if(max(fabs(t.a),fabs(t.b))>1-1e-10){lo=-PI/2;hi=PI/2;} r=pad({max(lo,-PI/2),min(hi,PI/2)}); return true; }
static inline I ph(D a,D b){ if(fabs(b)>fabs(a))swap(a,b); if(a<0){a=-a;b=-b;} const I k=Jen(a,b); const D q=.5*(1-a),v=a*(b-.5),w=q-v,e=1e-15*(q+fabs(v)); if(k.b<1e-150&&fabs(w)<=e)return {0,PI}; const D x=w+e,y=w-e; return {min(atan2(k.a,x),atan2(k.b,x)),max(atan2(k.a,y),atan2(k.b,y))}; } // 1/2 - ab = (1-a)/2 - a(b - 1/2)
static I phR(I a,I b){ D lo=INF,hi=-INF; auto f=[&](D x,D y){I p=ph(x,y);lo=min(lo,p.a);hi=max(hi,p.b);}; for(D x:{a.a,a.b})for(D y:{b.a,b.b})f(x,y); for(D y:{b.a,b.b}){D x=2*y;if(x>a.a&&x<a.b)hi=max(hi,ph(x,y).b);} for(D x:{a.a,a.b}){D y=2*x;if(y>b.a&&y<b.b)hi=max(hi,ph(x,y).b);} if(mag(a)>1-1e-10||mag(b)>1-1e-10){lo=0;hi=PI;} return pad(I{max(lo,0.),min(hi,PI)}); }
// near the pole: phi(a,b) - To(a,b) = pi/2 - atan(q L / D), a > 0
static bool epR(I a,I b,I&r){ I q{b.a+.5,b.b+.5}; I e{b.a-a.b/2,b.b-a.a/2}; I d=mul(e,q); I Dn{.75*(1+a.a)-d.b,.75*(1+a.b)-d.a}; if(Dn.a<=.2) return false; D M=0; for(D x:{a.a,a.b,clp(b.a/2,a.a,a.b),clp(b.b/2,a.a,a.b)})for(D y:{b.a,b.b,clp(x/2,b.a,b.b)})M=max(M,.75-x*x-y*y+x*y); D L=sqrt(max(M,0.)+2e-15); I n{min(0.,q.a*L),max(0.,q.b*L)}; r=pad(I{-atan(n.b/Dn.a),-atan(n.a/Dn.a)}); return true; }
struct Box{I t[J]; int d;}; struct Out{D v; int split; int state;}; // state 0 empty, 1 proved, 2 split
static thread_local long nchain=0,nrounds=0; static thread_local bool NOSYM=false; static thread_local D MARGT=1e99;
static bool geom(const Box&B,I*Th){ I T1[J],T2[J],P[J]; if(!NOSYM){ D hi=0; for(int j=0;j<J;j++)hi=max(hi,mag(B.t[j])); if(B.t[0].b<0) return false; for(int j=1;j<J;j++){D m=B.t[j].a>0?B.t[j].a:B.t[j].b<0?-B.t[j].b:0; if(m>B.t[0].b) return false;} if(B.t[1].b<B.t[6].a) return false; }
    I s{0,0}; for(int j=0;j<J;j++){int n=(j+1)%J; if(!ToR(B.t[j],B.t[n],T1[j])||!ToR(B.t[n],B.t[j],T2[n])) return false; P[j]=phR(B.t[j],B.t[n]); s=s+P[j];} if(s.a>2*PI||s.b<2*PI) return false;
    for(int j=0;j<J;j++){ Th[j]=T1[j]+T2[j]; int p=(j+6)%J; I o{2*PI-(s.a-P[j].a-P[p].a),2*PI-(s.b-P[j].b-P[p].b)}; swap(o.a,o.b); o=pad(o); // o = phi_j-1 + phi_j
        I a=B.t[j],bn=B.t[(j+1)%J],bp=B.t[p]; bool neg=a.b<0; if(neg){a={-a.b,-a.a};bn={-bn.b,-bn.a};bp={-bp.b,-bp.a};} if(a.a>.3){I e1,e2; if(epR(a,bn,e1)&&epR(a,bp,e2)){ I r=o-I{PI,PI}-e1-e2; if(neg) r={-r.b,-r.a}; Th[j].a=max(Th[j].a,r.a); Th[j].b=min(Th[j].b,r.b); if(Th[j].a>Th[j].b) return false; }} }
    return true; }
// speed cells: finer near speed 1
const int R=80; D gE[R+1]; float gA0[R],gA1[R]; struct RC{D g0,g1,m0,m1; I T5,T1,T3,T25,S1,S4,rg;}; RC rc[R]; D A[126];
void init(){ const D k[8]={-9,-5,-2.5,-1,1,2.5,5,7}; const int c[7]={6,8,14,26,14,7,3}; vector<D> e{-INF}; for(int q=0;q<7;q++)for(int i=0;i<c[q];i++)e.push_back(k[q]+(k[q+1]-k[q])*i/c[q]); e.push_back(7); e.push_back(INF); if((int)e.size()!=R+1){printf("cells %zu\n",e.size());exit(1);}
    for(int i=0;i<R;i++){ D l=e[i],u=e[i+1]; RC&q=rc[i]; bool a=i==0,b=i==R-1; q.g0=a?0:exp(l); q.g1=b?INF:exp(u); q.m0=min(1.,q.g0);q.m1=min(1.,q.g1); gA0[i]=pow(q.m0,S)*(1-1e-6); gA1[i]=pow(q.m1,S)*(1+1e-6); auto T=[&](D k){return pad(I{a?-1:tanh(k*l),b?1:tanh(k*u)},1e-9);}; auto Z=[&](D k){D x=a?0:1/cosh(k*l),y=b?0:1/cosh(k*u);return pad(I{min(x,y),l<=0&&u>=0?1:max(x,y)},1e-9);}; q.T5=T(.5);q.T1=T(1);q.T3=T(3);q.T25=T(.25);q.S1=Z(1);q.S4=Z(.25); q.rg={b?0:1/sqrt(q.g1),a?INF:1/sqrt(q.g0)}; } }
static inline I pw(I x,D q){return {pow(max(0.,x.a),q),pow(max(0.,x.b),q)};}
// rule: P and Q over t in [t0,t1] >= 0 (P even, Q odd in t)
static bool pq(D t0,D t1,const RC&q,I&P,I&Q){ if(q.g1<t0) return false; D ta=q.m1>0?min(1.,t0/q.m1):0,tb=q.m0>0?min(1.,t1/q.m0):1; tb=max(ta,tb); D ra=t0*q.rg.a,rb=min(t1<=0?0:t1*q.rg.b,min(1.,sqrt(t1))); rb=max(ra,rb); I T{ta,tb},T2{ta*ta,tb*tb},T3{ta*ta*ta,tb*tb*tb},r{ra,rb};
    P=I{1,1}+sc(A[6],q.T5)+sc(A[10],q.T1)+sc(A[14],q.T3)+mul(T,sc(A[27],q.T25)+sc(A[29],q.T1)+sc(A[31],q.T3))+mul(T2,sc(A[28],q.T25)+sc(A[30],q.T1)+sc(A[32],q.T3));
    Q=sc(1/PI,mul(T,I{A[36],A[36]}+sc(A[37],q.S1)+sc(A[38],q.S4))+mul(T2,I{A[39],A[39]}+sc(A[40],q.S1)+sc(A[41],q.S4)))+sc(-A[4],T)+sc(-A[5],T3); const D e[4]={1.,19/12.,2.5,4.}; for(int k=0;k<4;k++)if(A[k])Q=Q+sc(-A[k],k?pw(r,e[k]):r); return true; }
// The terms of the rule have opposite signs, so bounding them one by one over a whole cell loses a lot (and t/g does not shrink with the heights). A fixed fine table: every speed cell in SUB parts, t/min(1,g) in NB parts
// e0, e1: squares of the ends of the fine speed parts; gF: their gain
const int SUB=8,NB=128,RF=R*SUB; static D e0[RF],e1[RF]; static float gF[RF]; const int NB2=1024; static float fP[R][SUB][NB],fA[R][SUB][NB],fB[R][SUB][NB],gP[R][SUB][NB2],gA[R][SUB][NB2],gB[R][SUB][NB2]; // two levels of height bins: the finer one for narrow ranges
static D sg0[R][SUB],sg1[R][SUB];
static void fine(){ for(int i=0;i<R;i++)for(int k=0;k<SUB;k++){ RC q=rc[i]; const D l0=i?log(q.g0):0,l1=i<R-1?log(q.g1):0; const D far[SUB+1]={0,1,2.5,4.5,7,10,14,20,600}; /* the first and last speed cells reach to 0 and to infinity */ { const D l=i==0?-9-far[SUB-k]:i==R-1?7+far[k]:l0+(l1-l0)*k/SUB-1e-12,u=i==0?-9-far[SUB-1-k]:i==R-1?7+far[k+1]:l0+(l1-l0)*(k+1)/SUB+1e-12; q.g0=i==0&&k==0?0:exp(l)*(1-1e-12);q.g1=i==R-1&&k==SUB-1?INF:exp(u)*(1+1e-12); auto T=[&](D m){return pad(I{l<-600?-1:tanh(m*l),u>600?1:tanh(m*u)},1e-9);}; auto Z=[&](D m){D x=l<-600?0:1/cosh(m*l),y=u>600?0:1/cosh(m*u);return pad(I{min(x,y),l<=0&&u>=0?1:max(x,y)},1e-9);}; q.T5=T(.5);q.T1=T(1);q.T3=T(3);q.T25=T(.25);q.S1=Z(1);q.S4=Z(.25); }
        sg0[i][k]=q.g0;sg1[i][k]=q.g1; e0[i*SUB+k]=q.g0*q.g0*(1-1e-7); e1[i*SUB+k]=q.g1>1e29?1e60:q.g1*q.g1*(1+1e-7); gF[i*SUB+k]=pow(min(1.,q.g0),S)*(1-1e-6); const bool slow=q.g1<=1+1e-9; for(int lev=0;lev<2;lev++)for(int b=0;b<(lev?NB2:NB);b++){ const D nb=lev?NB2:NB; I T{b/nb,(b+1.)/nb},T2{T.a*T.a,T.b*T.b},T3{T2.a*T.a,T2.b*T.b},z=slow?I{T.a*sqrt(q.g0),T.b*sqrt(q.g1)}:I{q.g1>1e29?0:T.a/sqrt(q.g1),T.b/sqrt(q.g0)}; z=pad(z,1e-12);
            I P=I{1,1}+sc(A[6],q.T5)+sc(A[10],q.T1)+sc(A[14],q.T3)+mul(T,sc(A[27],q.T25)+sc(A[29],q.T1)+sc(A[31],q.T3))+mul(T2,sc(A[28],q.T25)+sc(A[30],q.T1)+sc(A[32],q.T3));
            I Q=sc(1/PI,mul(T,I{A[36],A[36]}+sc(A[37],q.S1)+sc(A[38],q.S4))+mul(T2,I{A[39],A[39]}+sc(A[40],q.S1)+sc(A[41],q.S4)))+sc(-A[4],T)+sc(-A[5],T3); const D e[4]={1.,19/12.,2.5,4.}; for(int m=0;m<4;m++)if(A[m])Q=Q+sc(-A[m],m?pw(z,e[m]):z);
            (lev?gP[i][k]:fP[i][k])[b]=P.a-1e-6;(lev?gA[i][k]:fA[i][k])[b]=Q.a-1e-6;(lev?gB[i][k]:fB[i][k])[b]=Q.b+1e-6; } } }
// least P+th Q for the two folds x and y over speed cell i and heights [ta,tb] >= 0
static inline void least(int i,int k,D ta,D tb,float x,float y,float&mx,float&my,D ga=0,D gb=INF){ const D g0=max(ga,sg0[i][k]),g1=min(gb,sg1[i][k]); /* [ga,gb]: the speed, where it is known better */ D lo,hi; if(sg1[i][k]<=1+1e-9){ lo=ta/g1; if(lo>1+1e-9)return; hi=g0>0?min(1.,tb/g0):1; } else {lo=ta;hi=tb;} const bool f=hi-lo<4./NB; const int nb=f?NB2:NB; int a=max(0,min(nb-1,(int)floor(lo*nb-1e-5))),b=max(a,min(nb-1,(int)floor(hi*nb+1e-5))); const float*P=f?gP[i][k]:fP[i][k],*U=f?gA[i][k]:fA[i][k],*V=f?gB[i][k]:fB[i][k],*X=x>=0?U:V,*Y=y>=0?U:V; float m=mx,n=my;
    #pragma omp simd reduction(min:m,n)
    for(int q=a;q<=b;q++){ float v=P[q]+x*X[q],w=P[q]+y*Y[q]; m=m<v?m:v; n=n<w?n:w; } mx=m;my=n; }
static inline D sq(D x){return x*x;}
static inline float ac(float x){ float y=fabsf(x); y=y>1?1:y; float v=sqrtf(1-y)*(1.5707288f+y*(-.2121144f+y*(.0742610f-.0187293f*y))); return x<0?3.14159265f-v:v; } // error below 7e-5
static inline void ang(D xa,D xb,const float*r0,const float*r1,float*lo,float*hi){ float a=xa,b=xb; for(int i=0;i<R;i++){ float rb=b>0?r0[i]:r1[i],ra=a<0?r0[i]:r1[i]; float ub=b/(rb+1e-20f),ua=a/(ra+1e-20f); ub=ub>1?1:ub; ua=ua<-1?-1:ua; bool bad=ub<-1.000001f||ua>1.000001f; ub=ub<-1?-1:ub; ua=ua>1?1:ua; lo[i]=bad?100.f:ac(ub)-1.2e-4f; hi[i]=bad?-100.f:ac(ua)+1.2e-4f; } }
// A cell of face j: an interval of t_j, one of t_j+1 and one of the spin. The chain shares heights between neighbouring faces, so it stands for all the small boxes at once.
struct TS{D a,b; alignas(32) float ga[R],P[R],Qa[R],Qb[R],C0[R],C1[R],r0[R],r1[R],q0[R],q1[R],F0[RF],F1[RF]; D ta2,tb2;};       // rule on one height interval of one ray
struct Cell{D a0,a1,b0,b1,z0,z1; int ia,ib; float o0,o1,i0,i1,f0,f1; alignas(32) float al0[R],al1[R],be0[R],be1[R];}; // o: To at ray j, i: Ti at ray j+1, f: longitude
// C0 + C1 th: the least of P + th Q over a cell is concave in the fold th, so the chord over the box's fold range lies below it
static void mkTS(TS&T,I F){ const float f0=F.a-1e-5,f1=F.b+1e-5; D a=T.a,b=T.b,ta=a>0?a:b<0?-b:0,tb=min(1.,max(fabs(a),fabs(b))+1e-12); T.ta2=ta*ta-1e-12;T.tb2=tb*tb+1e-12; for(int i=0;i<R;i++){ I P,Q; if(!pq(max(0.,ta-1e-12),tb,rc[i],P,Q)){T.ga[i]=1;T.P[i]=T.C0[i]=1e9;T.C1[i]=T.Qa[i]=T.Qb[i]=T.r0[i]=T.r1[i]=T.q0[i]=T.q1[i]=0; for(int k=0;k<SUB;k++){T.F0[i*SUB+k]=1e9;T.F1[i*SUB+k]=0;} continue;} { float x=1e9,y=1e9; for(int k=0;k<SUB;k++){ float u=1e9,v=1e9; if(b>0)least(i,k,max(0.,a),b,f0,f1,u,v); if(a<=0)least(i,k,max(0.,-b),-a,-f0,-f1,u,v); const int f=i*SUB+k; if(u>1e8||v>1e8){T.F0[f]=1e9;T.F1[f]=0;} else {T.F1[f]=(v-u)/(f1-f0);T.F0[f]=u-T.F1[f]*f0-4e-6;x=min(x,u);y=min(y,v);} } if(x>1e8||y>1e8){T.C0[i]=1e9;T.C1[i]=0;} else {T.C1[i]=(y-x)/(f1-f0);T.C0[i]=x-T.C1[i]*f0-4e-6;} } if(b<=0)Q={-Q.b,-Q.a}; else if(a<0){D k=mag(Q);Q={-k,k};} T.ga[i]=gA0[i];T.P[i]=P.a-2e-6;T.Qa[i]=Q.a-1e-6;T.Qb[i]=Q.b+1e-6; T.r0[i]=sqrt(max(0.,rc[i].g0*rc[i].g0-tb*tb-1e-15))*(1-1e-6); T.r1[i]=i==R-1?1e15:sqrt(max(0.,rc[i].g1*rc[i].g1-ta*ta+1e-15))*(1+1e-6); T.q0[i]=T.r0[i]*T.r0[i]*(1-1e-6f); T.q1[i]=T.r1[i]*T.r1[i]*(1+1e-6f); } }
// al + be = pi - th gives r^2 sin^2 th = x^2 + y^2 + 2 x y cos th for x = r cos al, y = r cos be: the range of the right side over a box of x, y, th (convex in x,y; linear in cos th), and of sin^2 th
static inline void rtheta(I x,I y,D ta,D tb,float&nl,float&nh,float&sl,float&sh){ D ca=cos(ta),cb=cos(tb),cl=min(ca,cb),ch=ta<=0&&tb>=0?1:max(ca,cb); if(tb>=PI||ta<=-PI)cl=-1; D lo=INF,hi=0; auto q=[&](D u,D v,D c){return u*u+v*v+2*u*v*c;}; for(D c:{cl,ch}){ if(x.a<=0&&x.b>=0&&y.a<=0&&y.b>=0)lo=0; for(D u:{x.a,x.b}){lo=min(lo,q(u,clp(-u*c,y.a,y.b),c));hi=max(hi,max(q(u,y.a,c),q(u,y.b,c)));} for(D v:{y.a,y.b})lo=min(lo,q(clp(-v*c,x.a,x.b),v,c)); } const D e=1e-9*(1+sq(mag(x))+sq(mag(y))); nl=max(0.,lo-e)*(1-1e-6); nh=(hi+e)*(1+1e-6); D m2=max(sq(cl),sq(ch)),l2=cl<=0&&ch>=0?0:min(sq(cl),sq(ch)); sl=max(0.,1-m2-1e-9); sh=1-l2+1e-9; }
static inline float F0_(const TS&T,int f,float l,float u){ float a=l*T.F1[f],b=u*T.F1[f]; return T.F0[f]+(a<b?a:b); }
struct Work{ I th[J]; vector<TS> ts[J]; vector<Cell> f[J],nf; vector<int> st[J]; vector<int> col[J]; vector<float> val[J]; };
static int findT(vector<TS>&v,D a,D b,I F){ for(int i=(int)v.size()-1;i>=0;i--)if(v[i].a==a&&v[i].b==b)return i; v.emplace_back(); v.back().a=a;v.back().b=b; mkTS(v.back(),F); return v.size()-1; }
static bool fill(Work&w,int j,Cell&c){ int n=(j+1)%J; I ta{c.a0,c.a1},tb{c.b0,c.b1},T,U; if(!ToR(ta,tb,T)||!ToR(tb,ta,U))return false; I p=phR(ta,tb); c.o0=T.a-1e-6;c.o1=T.b+1e-6;c.i0=U.a-1e-6;c.i1=U.b+1e-6;c.f0=p.a-1e-6;c.f1=p.b+1e-6; c.ia=findT(w.ts[j],c.a0,c.a1,w.th[j]); c.ib=findT(w.ts[n],c.b0,c.b1,w.th[n]); I m=pad(sc(.25/h,ta+tb),1e-7); const TS&A_=w.ts[j][c.ia]; ang(m.a+c.z0,m.b+c.z1,A_.r0,A_.r1,c.al0,c.al1); const TS&B_=w.ts[n][c.ib]; ang(m.a-c.z1,m.b-c.z0,B_.r0,B_.r1,c.be0,c.be1); return true; }
static int NMAX=300,GR=3; static D GV=1.2;
static D chain(const Box&B,const I*Th,int rounds,D*indep,bool show=false){ static thread_local Work*wp=nullptr; if(!wp)wp=new Work; Work&w=*wp; nchain++; const D MRG=MARGT<1e98?MARGT:MARG; const D base=sqrt(5.)-7; D tot=base;
    for(int j=0;j<J;j++){ w.ts[j].clear(); w.f[j].clear(); w.th[j]=Th[j]; TS&T=w.ts[j][findT(w.ts[j],B.t[j].a,B.t[j].b,Th[j])]; float m=1e9; for(int i=0;i<R;i++){ I q=mul(Th[j],{T.Qa[i],T.Qb[i]}); float v=max((D)T.P[i]+q.a,T.C0[i]+min(T.C1[i]*Th[j].a,T.C1[i]*Th[j].b)); v=v>=0?T.ga[i]*v:v; m=min(m,v);} tot+=m; } *indep=tot; if(tot>MRG||rounds<=0) return tot;
    const D e[13]={-1e12,-8,-2.5,-1,-.45,-.2,0,.2,.45,1,2.5,8,1e12}; for(int j=0;j<J;j++)for(int i=0;i<12;i++){ Cell c; int n=(j+1)%J; c.a0=B.t[j].a;c.a1=B.t[j].b;c.b0=B.t[n].a;c.b1=B.t[n].b;c.z0=e[i];c.z1=e[i+1]; if(!fill(w,j,c)) return INF; w.f[j].push_back(c); }
    D best=tot,mu=0,mlo=-3,mhi=3; int stall=0; static thread_local vector<float> thr[J],A1[4][J],B1[5][J],F[J],G[J];
    for(int rd=0;rd<rounds;rd++){ nrounds++; const float lim=MRG-base+1e-4+2*PI*mu; size_t nz=0;
        for(int j=0;j<J;j++){ int p=(j+6)%J; auto&fa=w.f[p],&fb=w.f[j]; w.st[j].assign(fa.size()+1,0); w.col[j].clear(); w.val[j].clear(); const bool wide=Th[j].b-Th[j].a>.5; const float ta=Th[j].a-1e-6,tb=Th[j].b+1e-6; for(size_t a=0;a<fa.size();a++){ const Cell&x=fa[a]; for(size_t b=0;b<fb.size();b++){ const Cell&y=fb[b]; if(x.b0>=y.a1||y.a0>=x.b1) continue; float tl=max(ta,x.i0+y.o0),tu=min(tb,x.i1+y.o1); if(tl>tu)continue; const TS&T=(x.b1-x.b0)<(y.a1-y.a0)?w.ts[j][x.ib]:w.ts[j][y.ia]; const float*x0=y.al0,*x1=y.al1,*y0=x.be0,*y1=x.be1,*P=T.P,*Qa=T.Qa,*Qb=T.Qb,*ga=T.ga,*C0=T.C0,*C1=T.C1,*q0_=T.q0,*q1_=T.q1; float m=1e9,nl,nh,sl,sh; D rlo=0,rhi=1e59; { I mx=pad(sc(.25/h,I{y.a0+y.b0,y.a1+y.b1}),1e-7),my=pad(sc(.25/h,I{x.a0+x.b0,x.a1+x.b1}),1e-7); const I X{mx.a+y.z0,mx.b+y.z1},Y{my.a-x.z1,my.b-x.z0}; rtheta(X,Y,tl,tu,nl,nh,sl,sh);
                    // r^2 is at least x^2 and y^2; with the fold within dl < 1 of shut, al and be are both within dl of 0 or both of pi, so r is at most |x| / cos dl
                    auto away=[](I u){return u.a>0?u.a:u.b<0?-u.b:0.;}; rlo=sq(max(away(X),away(Y)))*(1-1e-9); const D dl=PI-min(fabs((D)tl),fabs((D)tu))+1e-6; if((D)tl*tu>0&&dl<1&&mag(X)<1e9&&mag(Y)<1e9)rhi=sq(min(mag(X),mag(Y))/cos(dl))*(1+1e-9)+1e-12; }
                int s0=0,s1=RF-1; D glo=0,ghi=INF; if(!wide){ D lo=T.ta2+max((D)nl/sh,rlo),hi=T.tb2+min(sl>1e-6?(D)nh/sl:1e59,rhi); s0=lower_bound(e1,e1+RF,lo)-e1; s1=(int)(upper_bound(e0,e0+RF,hi)-e0)-1; if(s0>s1)continue; glo=sqrt(max(0.,lo))*(1-1e-7); ghi=hi>1e58?INF:sqrt(hi)*(1+1e-7); }
                if(!wide&&s1-s0<4&&T.a*T.b>=0){ const bool neg=T.b<=0; const D ha=neg?-T.b:T.a,hb=neg?-T.a:T.b; for(int f=s0;f<=s1;f++){ const int i=f/SUB; float l=3.1415925f-x1[i]-y1[i],u=3.1415928f-x0[i]-y0[i]; l=l>tl?l:tl; u=u<tu?u:tu; if(l>u)continue; float p=1e9,q=1e9; least(i,f%SUB,max(0.,ha),hb,neg?-l:l,neg?-u:u,p,q,glo,ghi); float v=(p<q?p:q)-4e-6f; if(v>1e8)continue; float v2=F0_(T,f,l,u); v=v>v2?v:v2; v=v>=0?gF[f]*v:v; m=m<v?m:v; } } else
                if(!wide&&s1-s0<160){ for(int i=s0/SUB;i<=s1/SUB;i++){ float l=3.1415925f-x1[i]-y1[i],u=3.1415928f-x0[i]-y0[i]; l=l>tl?l:tl; u=u<tu?u:tu; if(l>u)continue; const int a_=max(s0,i*SUB),b_=min(s1,i*SUB+SUB-1); const float*F0=T.F0,*F1=T.F1; for(int f=a_;f<=b_;f++){ float q0=l*F1[f],q1=u*F1[f]; float v=F0[f]+(q0<q1?q0:q1); v=v>=0?gF[f]*v:v; m=m<v?m:v; } } } else if(!wide){
                #pragma omp simd reduction(min:m)
                for(int i=0;i<R;i++){ float l=3.1415925f-x1[i]-y1[i],u=3.1415928f-x0[i]-y0[i]; l=l>tl?l:tl; u=u<tu?u:tu; float q0=l*C1[i],q1=u*C1[i]; q0=q0<q1?q0:q1; float v=C0[i]+q0; v=v>=0?ga[i]*v:v; v=(l<=u)&(q1_[i]*sh>=nl)&(q0_[i]*sl<=nh)?v:1e9f; m=m<v?m:v; } } else {
                #pragma omp simd reduction(min:m)
                for(int i=0;i<R;i++){ float l=3.1415925f-x1[i]-y1[i],u=3.1415928f-x0[i]-y0[i]; l=l>tl?l:tl; u=u<tu?u:tu; float q0=l*Qa[i],q1=l*Qb[i],q2=u*Qa[i],q3=u*Qb[i]; q0=q0<q1?q0:q1; q2=q2<q3?q2:q3; float v=P[i]+(q0<q2?q0:q2),e0=l*C1[i],e1=u*C1[i]; e0=C0[i]+(e0<e1?e0:e1); v=v>e0?v:e0; v=v>=0?ga[i]*v:v; v=(l<=u)&(q1_[i]*sh>=nl)&(q0_[i]*sl<=nh)?v:1e9f; m=m<v?m:v; } }
                if(m<1e8){ w.col[j].push_back(b); w.val[j].push_back(m+(mu>=0?(float)mu*y.f0:(float)mu*y.f1)); } } w.st[j][a+1]=w.col[j].size(); } nz+=w.col[j].size(); }
        // open walks of seven steps first: cells they already rule out never matter
        auto fw=[&](int j,const vector<float>&x,vector<float>&y){ y.assign(w.f[j].size(),1e9f); for(size_t a=0;a<x.size();a++){float c=x[a]; if(c>1e8)continue; for(int k=w.st[j][a];k<w.st[j][a+1];k++){float z=c+w.val[j][k]; int b=w.col[j][k]; if(z<y[b])y[b]=z;}} };   // x on face j-1, y on face j
        auto bw=[&](int j,const vector<float>&x,vector<float>&y){ size_t n=w.f[(j+6)%J].size(); y.assign(n,1e9f); for(size_t a=0;a<n;a++){float m=1e9; for(int k=w.st[j][a];k<w.st[j][a+1];k++){float z=w.val[j][k]+x[w.col[j][k]]; m=z<m?z:m;} y[a]=m;} };
        for(int j=0;j<J;j++){A1[0][j].assign(w.f[j].size(),0);B1[0][j]=A1[0][j];} for(int k=1;k<4;k++)for(int j=0;j<J;j++)fw(j,A1[k-1][(j+6)%J],A1[k][j]); for(int k=1;k<5;k++)for(int j=0;j<J;j++)bw((j+1)%J,B1[k-1][(j+1)%J],B1[k][j]);
        D op=1e9; int s0=0; size_t ns=1e9; for(int j=0;j<J;j++){ size_t al=0; thr[j].assign(w.f[j].size(),0); for(size_t b=0;b<thr[j].size();b++){thr[j][b]=A1[3][j][b]+B1[4][j][b]; op=min(op,(D)thr[j][b]); al+=thr[j][b]<=lim;} if(al<ns){ns=al;s0=j;} }
        D val; int dir=0; if(op>1e8) return INF; if(op>lim) val=op; else { // closed chains through every start cell of the smallest face
            vector<float> tc[J]; for(int j=0;j<J;j++)tc[j].assign(w.f[j].size(),1e9f); val=1e9; for(size_t s=0;s<w.f[s0].size();s++){ if(thr[s0][s]>lim)continue; vector<float> x(w.f[s0].size(),1e9f); x[s]=0; F[0]=x; for(int k=1;k<=J;k++){int j=(s0+k)%J; vector<float>&o=k<J?F[k]:x; fw(j,F[k-1],o); if(k<J)for(size_t b=0;b<o.size();b++)if(thr[j][b]>lim)o[b]=1e9f; } float v=x[s]; if(v>1e8)continue; tc[s0][s]=v; bool nb=v<val; if(nb)val=v; if(v>lim)continue; vector<float> g(w.f[s0].size(),1e9f); g[s]=0; D fl=w.f[s0][s].f0,fu=w.f[s0][s].f1; for(int k=J-1;k>=1;k--){int j=(s0+k)%J; bw((j+1)%J,g,G[0]); g=G[0]; float bm=1e9;int bi=0; for(size_t b=0;b<g.size();b++){float z=F[k][b]+g[b]; if(z<tc[j][b])tc[j][b]=z; if(z<bm){bm=z;bi=b;}} if(nb){fl+=w.f[j][bi].f0;fu+=w.f[j][bi].f1;}} if(nb)dir=mu>1e-9?(fl>2*PI?1:-1):mu<-1e-9?(fu<2*PI?-1:1):fl>2*PI?1:fu<2*PI?-1:0; }
            for(int j=0;j<J;j++)for(size_t b=0;b<tc[j].size();b++)thr[j][b]=max(thr[j][b],tc[j][b]); if(val>1e8) return INF; }
        D v=val+base-2*PI*mu-1e-4; size_t nc=0,al=0; for(int j=0;j<J;j++){nc=max(nc,w.f[j].size());} if(show)printf(" r%d(%zu,mu %.2f):%.3f",rd,nc,mu,v); if(v>MRG) return v; best=max(best,v); if(rd==rounds-1||(rd>=GR&&v<-GV))break;
        if(dir>0)mlo=max(mlo,mu); else if(dir<0)mhi=min(mhi,mu); // the slope of the bound in mu: a face's longitude counts at its low end for mu>0, at its high end for mu<0
        // split the cells that are still alive
        size_t mx=0; for(int j=0;j<J;j++){ int n=(j+1)%J; w.nf.clear(); for(size_t b=0;b<w.f[j].size();b++)if(thr[j][b]<=lim){ al++; Cell c=w.f[j][b]; D L=sqrt(max(.02,.75-sq((c.a0+c.a1)/2)-sq((c.b0+c.b1)/2)+(c.a0+c.a1)*(c.b0+c.b1)/4)); D wa=(c.a1-c.a0)*(.8+1.2/L),wb=(c.b1-c.b0)*(.8+1.2/L),wz=min(c.z1-c.z0,4.)*(c.z1>1e11||c.z0<-1e11?.3:1/max(1.,.4*max(fabs(c.z0),fabs(c.z1)))); int d=wz>=wa&&wz>=wb?2:wa>=wb?0:1; Cell x=c,y=c; if(d==0){D m=(c.a0+c.a1)/2;x.a1=y.a0=m;} else if(d==1){D m=(c.b0+c.b1)/2;x.b1=y.b0=m;} else {D m=c.z0<-1e11?3*c.z1:c.z1>1e11?3*c.z0:c.z0>=2.5?sqrt(c.z0*c.z1):c.z1<=-2.5?-sqrt(c.z0*c.z1):(c.z0+c.z1)/2; x.z1=y.z0=m;} if(fill(w,j,x))w.nf.push_back(x); if(fill(w,j,y))w.nf.push_back(y); } swap(w.f[j],w.nf); (void)n; if(w.f[j].empty()) return INF; mx=max(mx,w.f[j].size()); }
        if((int)mx>NMAX) break; if(rd>=2&&dir){ if(mlo>-3&&mhi<3)mu=(mlo+mhi)/2; else mu+=dir>0?.25:-.25; if(fabs(mu)<.02)mu=0; if(rd%4==3){mlo-=.15;mhi+=.15;} } (void)stall; }
    return best; }
static void cut(const Box&B,int k,Box&L,Box&U);
static D CW=2;
// cut the ray that shrinks the fold ranges (as the whole box knows them) and the heights the most, per box it creates
static int choose(const Box&B){ auto size=[&](const Box&X,bool&ok){ I Th[J]; D s=0; ok=geom(X,Th); if(ok)for(int i=0;i<J;i++)s+=min(Th[i].b-Th[i].a,2.5)+CW*(X.t[i].b-X.t[i].a); return s; }; bool o,a,b; D G=size(B,o),bs=-1; int k=0; for(int j=0;j<J;j++){ if(B.t[j].b-B.t[j].a<1e-13)continue; Box X,Y; cut(B,j,X,Y); D x=size(X,a),y=size(Y,b),s=a&&b?G-(x+y)/2:2*(G-x-y); if(s>bs){bs=s;k=j;} } return k; }
// Two or three rays near the vertical: turning the pieces between them about the axis leaves the folds there free one by one, but the longitudes still add to 2 pi:
//   sum over those rays of +-fold = 2 pi - (longitudes of the faces that touch none of them) - sum (pi + the two epR terms),   + for a ray up, - for one down
struct Rel{ int n; int j[J]; D s[J]; I C; };
static bool rel(const Box&B,Rel&q){ q.n=0; q.C={2*PI,2*PI}; bool near[J]={}; for(int j=0;j<J;j++){ int n=(j+1)%J,p=(j+6)%J; I a=B.t[j],bn=B.t[n],bp=B.t[p]; bool neg=a.b<0; if(neg){a={-a.b,-a.a};bn={-bn.b,-bn.a};bp={-bp.b,-bp.a};} if(a.a<.9)continue; I e1,e2; if(!epR(a,bn,e1)||!epR(a,bp,e2)||near[p]||near[j])continue; { I f1=phR(B.t[j],B.t[n]),f2=phR(B.t[p],B.t[j]); if(f1.b-f1.a+f2.b-f2.a<=1.5*(e1.b-e1.a+e2.b-e2.a))continue; } /* a steep ray whose two longitudes are known as well as that is no use here, and would blur C */ near[p]=near[j]=true; /* faces j-1 and j */ q.j[q.n]=j; q.s[q.n++]=neg?-1:1; q.C=q.C-(I{PI,PI}+e1+e2); }
    for(int j=0;j<J;j++)if(!near[j])q.C=q.C-phR(B.t[j],B.t[(j+1)%J]); q.C=pad(q.C); return q.n>=2; }
static bool tight(const Rel&q,I*Th){ for(int r=0;r<2;r++)for(int k=0;k<q.n;k++){ I o=q.C; for(int m=0;m<q.n;m++)if(m!=k)o=o-sc(q.s[m],Th[q.j[m]]); o=sc(q.s[k],o); I&t=Th[q.j[k]]; t.a=max(t.a,o.a); t.b=min(t.b,o.b); if(t.a>t.b)return false; } return true; }
static D bound(const Box&B,const I*Th,const Rel&q,int lv){ const D MRG=MARGT<1e98?MARGT:MARG; D ind,v=chain(B,Th,ROUNDS,&ind); if(v>MRG||q.n<2||lv>=14)return v; int k=-1; D w=max(.005,3*(q.C.b-q.C.a)); for(int m=0;m<q.n;m++){I t=Th[q.j[m]]; if(t.b-t.a>w){w=t.b-t.a;k=q.j[m];}} if(k<0)return v; D m=(Th[k].a+Th[k].b)/2,lo=INF; for(int e=0;e<2;e++){ I U[J]; for(int j=0;j<J;j++)U[j]=Th[j]; if(e)U[k].a=m; else U[k].b=m; if(!tight(q,U))continue; lo=min(lo,bound(B,U,q,lv+1)); if(lo<=MRG)return v; /* given up: the other half was not looked at, so lo is no bound */ } return max(v,lo); }
static Out eval(const Box&B){ I Th[J]; if(!geom(B,Th)) return {0,0,0}; Rel q; q.n=0; if(rel(B,q)&&!tight(q,Th))return {0,0,0}; D v=-99,w=0; for(int j=0;j<J;j++)w=max(w,B.t[j].b-B.t[j].a); if(w<.6){ v=bound(B,Th,q,q.C.b-q.C.a<.1?0:14); if(v>MARG) return {v,0,1}; } return {v,choose(B),2}; }
// trim to the legal range: |t_k+1 - t_k/2| <= h C_k both ways
static void trim(Box&B){ for(int r=0;r<2;r++)for(int j=0;j<J;j++)for(int e:{1,6}){ I t=B.t[j]; I&n=B.t[(j+e)%J]; auto up=[&](D x){return x/2+h*sqrt(Csq(x));}; D hi=max(up(t.a),up(t.b)); if(t.a<.5&&t.b>.5)hi=1; D lo=min(-up(-t.a),-up(-t.b)); if(t.a<-.5&&t.b>-.5)lo=-1; n.a=max(n.a,lo-1e-9); n.b=min(n.b,hi+1e-9); if(n.a>n.b){n.b=n.a;} } }
static void cut(const Box&B,int k,Box&L,Box&U){L=U=B; D m=(B.t[k].a+B.t[k].b)/2; L.t[k].b=m; U.t[k].a=m; L.d=U.d=B.d+1; if(B.d>=20){trim(L);trim(U);}}
static Box root(){Box B; for(int j=0;j<J;j++)B.t[j]={-1,1}; B.t[0]={0,1}; B.d=0; return B;}
int main(int c,char**v){ S=atof(v[2]);MARG=atof(v[3]); D lim=atof(v[4]); {FILE*f=fopen(getenv("RULE")?getenv("RULE"):"rule.txt","r"); int k;D x; if(!f)return 1; while(fscanf(f,"%d %lf",&k,&x)==2)A[k]=x; fclose(f);} if(getenv("CW"))CW=atof(getenv("CW")); if(getenv("GR"))GR=atoi(getenv("GR")); if(getenv("GV"))GV=atof(getenv("GV")); if(getenv("NMAX"))NMAX=atoi(getenv("NMAX")); if(getenv("ROUNDS"))ROUNDS=atoi(getenv("ROUNDS")); init(); fine(); auto T0=chrono::steady_clock::now(); auto el=[&]{return chrono::duration<D>(chrono::steady_clock::now()-T0).count();};
    if(!strcmp(v[1],"conv")){ // conv S margin width t0..t6: how the bound converges with the spin cells on one small box
        Box B; B.d=0; D wd=lim; for(int j=0;j<J;j++){D t=atof(v[5+j]);B.t[j]={t-wd,t+wd};} I Th[J]; if(!geom(B,Th)){puts("empty: adjust the heights");} D ind; D x=chain(B,Th,ROUNDS,&ind,true); printf(" => %.3f (independent %.3f)",x,ind); puts(""); return 0; }
    if(!strcmp(v[1],"samp")){ // samp S margin width t0..t6: values at legal points inside one box, against the bound for the box
        MARG=1e9; D wd=lim; mt19937_64 g(1); uniform_real_distribution<D> U(-1,1); Box B; B.d=0; for(int j=0;j<J;j++){D t=atof(v[5+j]);B.t[j]={t-wd,t+wd};} I Th[J]; D ind; if(geom(B,Th)) printf("box %.3f",chain(B,Th,ROUNDS,&ind)); vector<D> z; for(int k=0;k<4000&&z.size()<60;k++){ D t[J]; for(int j=0;j<J;j++)t[j]=(B.t[j].a+B.t[j].b)/2+wd*U(g); int q=k%7; auto f=[&](D x){t[q]=x;D s=0;for(int j=0;j<J;j++)s+=ph(t[j],t[(j+1)%J]).a;return s-2*PI;}; D lo=B.t[q].a,hi=B.t[q].b,fl=f(lo),fh=f(hi); if(fl*fh>0)continue; for(int i=0;i<60;i++){D m=(lo+hi)/2;if(f(m)*fl>0)lo=m;else hi=m;} t[q]=lo; Box C; C.d=0; for(int j=0;j<J;j++)C.t[j]={t[j]-1e-7,t[j]+1e-7}; bool leg=true; for(int j=0;j<J;j++){int n=(j+1)%J; if(.75-t[j]*t[j]-t[n]*t[n]+t[j]*t[n]<0)leg=false;} if(!leg)continue; int sv=0; I T[J]; D keep=C.t[1].a; (void)keep; if(!geom(C,T))continue; (void)sv; z.push_back(chain(C,T,ROUNDS,&ind)); } sort(z.begin(),z.end()); if(z.size())printf(" | %zu points inside: least %.3f median %.3f most %.3f",z.size(),z[0],z[z.size()/2],z.back()); puts(""); return 0; }
    if(!strcmp(v[1],"prove")){ // prove S margin seconds from to maxdepth: every box whose hash lies in [from,to), in the order of the hash. The first cuts are to a fixed grid, so the list does not depend on the machine
        D from=atof(v[5]),to=atof(v[6]); MAXD=atoi(v[7]); vector<Box> q{root()}; for(int k=0;k<20;k++){ int j=k<6?k+1:k<13?k-6:k-13; // t1..t6, then twice t0..t6
            vector<Box> n; for(auto&b:q){Box L,U; cut(b,j,L,U); I t[J]; if(geom(L,t))n.push_back(L); if(geom(U,t))n.push_back(U);} q.swap(n); }
        vector<pair<D,Box>> w; for(auto&b:q){ unsigned long long x=1469598103934665603ull; for(int j=0;j<J;j++){x^=(unsigned long long)(llround((b.t[j].a+1)*4)+17);x*=1099511628211ull;x^=x>>29;} x*=0xbf58476d1ce4e5b9ull; x^=x>>32; D u=(x>>11)*0x1p-53; bool at=true; if(getenv("AT")){ istringstream f(getenv("AT")); for(int j=0;j<J;j++){D x;f>>x;at&=x>=b.t[j].a-1e-6&&x<=b.t[j].b+1e-6;} } /* AT="t0 .. t6": only the grid boxes round that corner */ if(at&&u>=from&&u<to)w.push_back({u,b}); } sort(w.begin(),w.end(),[](auto&a,auto&b){return a.first<b.first;});
        printf("S %g margin %g: %zu boxes of the grid, %zu in [%g,%g)\n",S,MARG,q.size(),w.size(),from,to); fflush(stdout); // STATE=<file>: "D u" a grid box that is done, "O u" one with an open box, "L u d a0 b0 .. a6 b6" a box still to do. Read at the start, written anew at the end
        vector<vector<Box>> left(w.size()); vector<char> was(w.size(),0); const char*sf=getenv("STATE"); if(sf){ if(FILE*f=fopen(sf,"r")){ char k; D u; while(fscanf(f," %c %lf",&k,&u)==2){ size_t i=lower_bound(w.begin(),w.end(),u,[](auto&a,D x){return a.first<x;})-w.begin(); bool in=i<w.size()&&w[i].first==u; if(k=='L'){ Box B; if(fscanf(f,"%d",&B.d)!=1)return 1; for(int j=0;j<J;j++)if(fscanf(f,"%lf %lf",&B.t[j].a,&B.t[j].b)!=2)return 1; if(in)left[i].push_back(B); } else if(in)was[i]=k; } fclose(f); } }
        long visits=0,leaves=0,open=0,done=0,cut_=0; int deep=0; size_t next=0; D last=0; vector<char> ok(w.size(),0);
        auto save=[&]{ if(!sf)return; string tmp=string(sf)+".new"; FILE*f=fopen(tmp.c_str(),"w"); if(!f)return; for(size_t i=0;i<w.size();i++){ if(was[i])fprintf(f,"%c %.17g\n",was[i],w[i].first); for(auto&B:left[i]){fprintf(f,"L %.17g %d",w[i].first,B.d);for(int j=0;j<J;j++)fprintf(f," %.17g %.17g",B.t[j].a,B.t[j].b);fputs("\n",f);} } fclose(f); rename(tmp.c_str(),sf); }; // left, was: only under the lock "keep"
        const long GIVEUP=getenv("GIVEUP")?atol(getenv("GIVEUP")):2000; // so many open boxes, and the run ends: the rule or the bound has to change first
        #pragma omp parallel reduction(+:visits,leaves,done)
        { D sv=el(); while(1){ size_t i; bool stop=false;
            #pragma omp critical
            { if(next>=w.size()||el()>lim||open>GIVEUP)stop=true; else i=next++; if(el()-last>60){last=el();printf("  %zu of %zu, %.0fs, open %ld\n",next,w.size(),last,open);fflush(stdout);} }
            if(stop)break; if(was[i]=='D'){ok[i]=1;done++;continue;} vector<Box> st=left[i]; if(st.empty())st.push_back(w[i].second);
            #pragma omp critical(keep)
            left[i]=st;
            bool fin=true,op=false; while(!st.empty()){ if(el()>lim||open>GIVEUP){fin=false;
                    #pragma omp critical(keep)
                    left[i]=st;
                    break;}
                if(el()-sv>300){ sv=el();
                    #pragma omp critical(keep)
                    { left[i]=st; if(op)was[i]='O'; save(); } } Box B=st.back(); st.pop_back(); Out o=eval(B); visits++; if(o.state!=2){leaves++;
                if(B.d>deep){
                    #pragma omp critical
                    deep=max(deep,B.d); } continue;} if(B.d>=MAXD){
                #pragma omp critical
                { open++; op=true; if(open<200){printf("OPEN %.17g value %.4f",w[i].first,o.v);for(int j=0;j<J;j++)printf(" %.17g %.17g",B.t[j].a,B.t[j].b);puts("");fflush(stdout);} } continue; } Box L,U; cut(B,o.split,L,U); st.push_back(U); st.push_back(L); }
            #pragma omp critical(keep)
            { if(op)was[i]='O'; if(fin)left[i].clear(); if(fin&&!op&&was[i]!='O')was[i]='D'; }
            if(fin&&was[i]=='D'){ok[i]=1;done++;was[i]='D';} else if(fin){} else {
                #pragma omp critical
                { cut_++; printf("CUT SHORT %.17g\n",w[i].first); } } } }
        save();
        size_t c=0; while(c<w.size()&&ok[c])c++; printf("END %s: %ld of %zu grid boxes, visits %ld, leaves %ld, open %ld, cut short %ld, deepest %d, %.0fs; complete below %.17g\n",w.empty()?"EMPTY (is AT turned so that the tallest ray comes first and is positive?)":c==w.size()&&!open?"PROVED":"INCOMPLETE",done,w.size(),visits,leaves,open,cut_,deep,el(),c==w.size()?to:w[c].first); return 0; }
    if(!strcmp(v[1],"box")){ // box S margin 0 a0 b0 .. a6 b6: one box round by round
        Box B; B.d=0; for(int j=0;j<J;j++)B.t[j]={atof(v[5+2*j]),atof(v[6+2*j])}; I Th[J]; bool ok=geom(B,Th); printf("%s",ok?"":"empty "); if(ok){ D ind,x=chain(B,Th,ROUNDS,&ind,true); printf(" => %.4f",x); Rel q; if(rel(B,q)){ bool f=tight(q,Th); printf("; %d vertical rays, relation [%.3f %.3f]: %.4f",q.n,q.C.a,q.C.b,f?bound(B,Th,q,0):INF);} printf("\n folds"); for(int j=0;j<J;j++)printf(" [%.1f %.1f]",Th[j].a*180/PI,Th[j].b*180/PI); } puts(""); return 0; }
    if(!strcmp(v[1],"check")){ // check S margin file: lines "value t0..t6" of real corners; the bound for boxes of several widths round each must not exceed the value
        FILE*f=fopen(v[4],"r"); double x,t[J]; long n=0,bad=0,lost=0,nrel=0; D gap[4]={0,0,0,0}; mt19937_64 g(5); uniform_real_distribution<D> U(0,1); vector<array<D,8>> all; while(fscanf(f,"%lf",&x)==1){array<D,8> z; z[0]=x; for(int j=0;j<J;j++)if(fscanf(f,"%lf",&z[j+1])!=1)return 1; all.push_back(z);} fclose(f);
        #pragma omp parallel for schedule(dynamic) private(t) reduction(+:n,bad,lost,nrel)
        for(size_t k=0;k<all.size();k++){ for(int q=0;q<4;q++){ const D wd[4]={1e-6,.004,.03,.12}; Box B; B.d=0; mt19937_64 h_(k*4+q); for(int j=0;j<J;j++){D c=all[k][j+1],o=wd[q]*U(h_); B.t[j]={max(-1.,c-o),min(1.,c-o+wd[q])}; if(c<B.t[j].a||c>B.t[j].b)B.t[j]={c-1e-9,c+1e-9};}
            // symmetry tests of geom are switched off by turning the corner so that its tallest ray is first and up
            I Th[J]; NOSYM=true; bool ok=geom(B,Th); NOSYM=false; n++; if(!ok){lost++; printf("LOST width %g corner %zu\n",wd[q],k); continue;} const D keep=all[k][0]; for(D m:{keep+1e-3,keep+.05,keep+.5}){ // the target m lies above a true value, so no bound may pass it. (Below a true value there is nothing to test: whatever lies above the target is dropped, and the least of the rest is reported.)
                MARGT=m; Rel qq; qq.n=0; if(rel(B,qq)){ nrel++; if(!tight(qq,Th)){lost++;printf("LOST by the relation: width %g corner %zu\n",wd[q],k);break;} } D ind,b=bound(B,Th,qq,0); if(b>m){bad++; printf("BAD width %g corner %zu bound %.6f value %.6f target %.6f\n",wd[q],k,b,keep,m);}
                #pragma omp critical
                if(m>keep+.4)gap[q]+=keep-b; } } }
        printf("%ld boxes round %zu corners: %ld bounds above the value, %ld corners lost, %ld runs with two vertical rays | mean gap by width 1e-6 .004 .03 .12: %.3f %.3f %.3f %.3f\n",n,all.size(),bad,lost,nrel,gap[0]/all.size(),gap[1]/all.size(),gap[2]/all.size(),gap[3]/all.size()); return bad||lost; }
    if(!strcmp(v[1],"pool")){ // pool S margin seed depth count file: boxes of one depth, drawn in proportion to their number (geometry only)
        mt19937_64 g((int)lim); int dep=atoi(v[5]),cnt=atoi(v[6]); vector<pair<D,Box>> p; D tw=0; while((int)p.size()<cnt*12){ Box B=root(); D w=1; bool ok=true; while(B.d<dep){ I t[J]; if(!geom(B,t)){ok=false;break;} Box L,U; cut(B,choose(B),L,U); bool a=geom(L,t),b=geom(U,t); if(!a&&!b){ok=false;break;} if(a&&b){w*=2;B=(g()&1)?L:U;}else B=a?L:U; } if(ok){p.push_back({w,B});tw+=w;} }
        FILE*f=fopen(v[7],"w"); D u=0,step=tw/cnt,acc=0; for(auto&q:p){acc+=q.first; while(u<acc){for(int j=0;j<J;j++)fprintf(f,"%.17g %.17g ",q.second.t[j].a,q.second.t[j].b);fputs("\n",f);u+=step;}} fclose(f); return 0; }
    if(!strcmp(v[1],"score")){ // score S margin file: share of the boxes in a file that one rule leaves open, and the time
        FILE*f=fopen(v[4],"r"); vector<Box> p; Box B; B.d=0; while(1){bool ok=true;for(int j=0;j<J;j++)if(fscanf(f,"%lf %lf",&B.t[j].a,&B.t[j].b)!=2)ok=false; if(!ok)break;p.push_back(B);} fclose(f); long op=0; D sv=0,tm=0;
        #pragma omp parallel for schedule(dynamic) reduction(+:op,sv,tm)
        for(size_t i=0;i<p.size();i++){D t_=el(); Out o=eval(p[i]); tm+=el()-t_; if(o.state==2){op++;sv+=min(3.,MARG-o.v);}} printf("%.4f %.4f %.5f\n",(D)op/p.size(),sv/p.size(),tm/p.size()); return 0; }
    if(!strcmp(v[1],"dive")){ MAXD=c>6?atoi(v[6]):90; double TT=0,TT2=0,W=0,W2=0,stuckW=0,ST=0; long nd=0,stuck=0,nc=0; vector<pair<D,Box>> worst; vector<D> byd(200,0.);
        #pragma omp parallel
        { mt19937_64 g(atoi(v[5])*1000+omp_get_thread_num()); while(el()<lim){ Box B=root(); D w=1,sum=0,tsum=0; bool st=false; Out o; vector<pair<int,D>> hist; while(1){ sum+=w; D t_=el(); o=eval(B); tsum+=w*(el()-t_); hist.push_back({B.d,w}); if(o.state!=2)break; if(B.d>=MAXD){st=true;break;} Box L,U; cut(B,o.split,L,U); I t[J]; bool a=geom(L,t),b=geom(U,t); if(!a&&!b)break; if(a&&b){w*=2;B=(g()&1)?L:U;} else B=a?L:U; }
            #pragma omp critical
            { nd++; W+=sum; TT+=tsum; TT2+=tsum*tsum;W2+=sum*sum; for(auto&q:hist)byd[q.first]+=q.second; if(st){stuck++;stuckW+=w; printf("STUCK w %.2g value %.3f |",w,o.v); for(int j=0;j<J;j++)printf(" %.17g %.17g",B.t[j].a,B.t[j].b); puts(""); worst.push_back({w,B});} else worst.push_back({w,B}); } }
          #pragma omp atomic
          nc+=nchain; }
        printf("S %g margin %g: %ld dives, boxes %.3g +- %.2g, stuck at depth %d: %ld dives, %.3g boxes; %.0f chains/s per core\n",S,MARG,nd,W/nd,sqrt(max(0.,W2/nd-W/nd*W/nd)/nd),MAXD,stuck,stuckW/nd,nc/el()/omp_get_max_threads()); printf(" core hours %.3g +- %.2g\n",TT/nd/3600,sqrt(max(0.,TT2/nd-TT/nd*TT/nd)/nd)/3600); printf(" boxes by depth:"); for(int d=0;d<=MAXD;d+=6){D q=0;for(int k=d;k<min(d+6,200);k++)q+=byd[k]; printf(" %d:%.2g",d,q/nd);} puts("");
        sort(worst.begin(),worst.end(),[](auto&a,auto&b){return a.first>b.first;}); for(int i=0;i<(int)min<size_t>(8,worst.size());i++){Box&B=worst[i].second; I Th[J]; bool ok=geom(B,Th); Out o=eval(B); printf(" %.2g depth %d value %.3f t",worst[i].first,B.d,o.v); for(int j=0;j<J;j++)printf(" %.4f",(B.t[j].a+B.t[j].b)/2); printf(" folds"); if(ok)for(int j=0;j<J;j++)printf(" %.0f(%.0f)",(Th[j].a+Th[j].b)*90/PI,(Th[j].b-Th[j].a)*180/PI); puts("");} }
}
