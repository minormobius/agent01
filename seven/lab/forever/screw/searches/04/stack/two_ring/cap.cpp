// Every two-ring screw strip at one rise: at most one outer face reversed (or at most one up)?
// Interval branch and bound over four dihedral angles and three branch signs. Outward rounding throughout.
// g++ -O3 -march=native -fopenmp -frounding-math -ffp-contract=off -o two_all two_all.cpp; ./two_all NUM DEN SECONDS MINWIDTH
#include <bits/stdc++.h>
#include <cfenv>
#include <omp.h>
using namespace std;
const double BIG=1e30;
struct I{double n,b;I(double x=0):n(-x),b(x){}I(double lo,double hi,int):n(-lo),b(hi){}double lo()const{return -n;}double hi()const{return b;}}; // n = -lo, FE_UPWARD
static inline I operator+(I x,I y){I r;r.n=x.n+y.n;r.b=x.b+y.b;return r;} static inline I operator-(I x){I r;r.n=x.b;r.b=x.n;return r;} static inline I operator-(I x,I y){return x+(-y);}
static inline I operator*(I x,I y){double a=-x.n,b=x.b,c=-y.n,d=y.b;I r;r.b=max(max(a*c,a*d),max(b*c,b*d));r.n=max(max(x.n*c,x.n*d),max((-b)*c,(-b)*d));return r;}
static inline I cap(I x,I y){I r;r.n=min(x.n,y.n);r.b=min(x.b,y.b);return r;}
static inline I inv(I x){if(x.lo()<=1e-12)return I(-BIG,BIG,0);I r;r.b=1/x.lo();r.n=(-1)/x.hi();return r;}
static inline I rt(I x){double l=max(0.,x.lo()),h=max(0.,x.hi());return I(max(0.,nextafter(sqrt(l),-1)),sqrt(h),0);}
static inline I pad(double x,double e=1e-12){return I(-(e-x),x+e,0);}
struct A{I v,d[5];A(double x=0):v(x){}A(I x):v(x){}};
static inline A operator+(const A&x,const A&y){A r;r.v=x.v+y.v;for(int i=0;i<5;i++)r.d[i]=x.d[i]+y.d[i];return r;} static inline A operator-(const A&x,const A&y){A r;r.v=x.v-y.v;for(int i=0;i<5;i++)r.d[i]=x.d[i]-y.d[i];return r;}
static inline A operator*(const A&x,const A&y){A r;r.v=x.v*y.v;for(int i=0;i<5;i++)r.d[i]=x.d[i]*y.v+x.v*y.d[i];return r;}
static inline A inv(const A&x){A r;r.v=inv(x.v);I k=-(r.v*r.v);for(int i=0;i<5;i++)r.d[i]=k*x.d[i];return r;}
static inline A rt(const A&x){A r;r.v=rt(x.v);I k=r.v.lo()>1e-9?inv(r.v)*I(.5):I(0,BIG,0);if(r.v.lo()<=1e-12)k=I(0,BIG,0);for(int i=0;i<5;i++)r.d[i]=k*x.d[i];return r;}
template<class S>using P=array<S,3>;
template<class S>P<S> add(const P<S>&a,const P<S>&b){return{a[0]+b[0],a[1]+b[1],a[2]+b[2]};} template<class S>P<S> sub(const P<S>&a,const P<S>&b){return{a[0]-b[0],a[1]-b[1],a[2]-b[2]};}
template<class S>P<S> mul(const P<S>&a,const S&r){return{a[0]*r,a[1]*r,a[2]*r};} template<class S>S dot(const P<S>&a,const P<S>&b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
template<class S>P<S> cr(const P<S>&a,const P<S>&b){return{a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};}
const int Z=200;double H,th;I HI,cs[2*Z+1],sn[2*Z+1],om;double cd[2*Z+1],sd[2*Z+1];P<I> P0;
template<class S>P<S> mv(const P<S>&p,int k){S c(cs[k+Z]),s(sn[k+Z]);return{c*p[0]-s*p[1],s*p[0]+c*p[1],p[2]+S(HI*I(k))};}
typedef pair<int,int> L;
const vector<array<L,3>> B={{{{0,0},{0,1},{0,2}}},{{{0,0},{0,2},{1,0}}},{{{0,0},{1,0},{2,0}}},{{{0,0},{2,0},{1,-2}}},{{{3,0},{1,-2},{2,0}}},{{{1,0},{4,0},{2,0}}},{{{5,0},{3,0},{2,0}}},{{{6,0},{5,0},{2,0}}},{{{4,0},{6,0},{2,0}}},{{{7,0},{4,0},{1,0}}},{{{3,2},{7,0},{1,0}}}};
vector<array<L,2>> E;
// Coordinates. c[0] folds corner 1. Corner 2 is solved for (sign bit 0). Star of (1,0), chart p: 0 folds 4 then 3, solves 7; 1 folds 4 then 7, solves 3; 2 folds 3 then 7, solves 4
// (sign bit 1). Star of (2,0), chart q: 0 folds 5, solves 6; 1 folds 6, solves 5 (sign bit 2). Stage g: how many of c[1..3] have been used.
// slab: c[0] within 1e-6 of the value where corner 2 only just closes. There its offset K along the normal is a coordinate of its own, c[4], covering both signs.
struct Box{double c[5]={0,0,0,0,0},r[5]={0,0,0,0,0};int s,g,p=0,q=0;bool slab=false;};
thread_local int foldflag;thread_local double foldslope,foldK;
static inline int stage(int t,int p){return t<3?0:t==4?(p==2?2:1):t==3?(p==2?1:2):t==7?2:3;}
// a has unit edges to b and c. With g = u.v the new corner is a + (u+v)/(2(1+g)) +- (u x v) sqrt(2(1+2g)/(1-g))/(2(1+g)); it exists iff -1/2 <= g < 1
// (g = 1 means b = c, which is not embedded). dead: no such corner anywhere in the box. flag 1: value fine, slope unbounded. flag 2: value unknown.
static inline I val(const I&x){return x;} static inline I val(const A&x){return x.v;} static inline void setv(I&x,const I&y){x=y;} static inline void setv(A&x,const I&y){x.v=y;}
template<class S>P<S> three(const P<S>&a,const P<S>&b,const P<S>&c,int s,bool&dead,int&flag,const I*tight){P<S> u=sub(b,a),v=sub(c,a),n=cr(u,v);S g=dot(u,v);if(tight)setv(g,cap(val(g),*tight));I e=I(1.)+val(g)*I(2.);
 if(e.hi()<0)dead=true;I w=cap(val(g),I(-.5,1,0));if(w.hi()<w.lo())w=I(-.5,1,0);setv(g,w);if(e.lo()<1e-9)flag=max(flag,1);if((I(1.)-w).lo()<1e-9){flag=2;P<S> z;for(auto&y:z)y=S(I(-4,4,0));return z;}
 S al=inv(S(2.)*(S(1.)+g)),k=al*rt(S(2.)*(S(1.)+g+g)*inv(S(1.)-g));if(s<0)k=S(0.)-k;return add(a,add(mul(add(u,v),al),mul(n,k)));}
static void setk(I&k,const Box&b){k=pad(b.c[4],1e-18);} static void setk(A&k,const Box&b){k=A(pad(b.c[4],b.r[4]+1e-18));k.d[4]=I(1.);}
struct Three{L a,b,c;};const Three T2={{0,0},{1,0},{1,-2}},T7={{1,0},{4,0},{3,2}},T3={{1,-2},{2,0},{7,-2}},T4={{1,0},{2,0},{7,0}},T6={{2,0},{5,0},{4,0}},T5={{2,0},{3,0},{6,0}};
template<class S,class F,class G>void place(const Box&b,const S*co,const S*si,array<P<S>,8>&X,bool&dead,array<int,8>&fl,F fix,G tight){fl.fill(0);for(int k=0;k<3;k++)X[0][k]=S(P0[k]);auto at=[&](L q){return mv(X[q.first],q.second);};
 auto hinge=[&](int t,L a1,L b1,L o1,int i){P<S> a=at(a1),b=at(b1),o=at(o1),m=mul(add(a,b),S(.5)),w=sub(o,m),u=sub(b,a);X[t]=add(m,add(mul(w,co[i]),mul(cr(u,w),si[i])));fl[t]=max({fl[a1.first],fl[b1.first],fl[o1.first]})?1:0;fix(t);};
 auto solve=[&](int t,const Three&q,int bit){int f=max({fl[q.a.first],fl[q.b.first],fl[q.c.first]})?1:0;I g;bool h=tight(q,f,g);fl[t]=f;X[t]=three(at(q.a),at(q.b),at(q.c),b.s>>bit&1?1:-1,dead,fl[t],h?&g:nullptr);fix(t);};
 hinge(1,{0,0},{0,2},{0,1},0);if(!b.slab)solve(2,T2,0);else{P<S> a=at(T2.a),u=sub(at(T2.b),a),v=sub(at(T2.c),a);S g=dot(u,v),al=inv(S(2.)*(S(1.)+g)),K;setk(K,b);X[2]=add(a,add(mul(add(u,v),al),mul(cr(u,v),K)));fl[2]=0;fix(2);}
 if(b.g<1)return;
 if(b.p==2)hinge(3,{2,0},{1,-2},{0,0},1);else hinge(4,{2,0},{1,0},{0,0},1);if(b.g<2)return;
 if(b.p==0)hinge(3,{2,0},{1,-2},{0,0},2),solve(7,T7,1);if(b.p==1)hinge(7,{1,0},{4,0},{2,0},2),solve(3,T3,1);if(b.p==2)hinge(7,{1,0},{3,2},{2,2},2),solve(4,T4,1);if(b.g<3)return;
 if(b.q==0)hinge(5,{2,0},{3,0},{1,-2},3),solve(6,T6,2);else hinge(6,{2,0},{4,0},{1,0},3),solve(5,T5,2);}
static const bool IDEAL=getenv("IDEAL");
static I mean(const I&c,const A&q,const double*r){I s=c;for(int i=0;i<5;i++){double m=max(q.d[i].n,q.d[i].b);if(!(m<1e50))return q.v;double k=max(0.,m)*r[i];s=s+I(-k,k,0);}return IDEAL?s:cap(s,q.v);}
template<class S>S vol(const P<S>&a,const P<S>&b,const P<S>&c,const P<S>&d){return dot(cr(sub(b,a),sub(c,a)),sub(d,a));}
const double GL=-.35,GH=.8;
// 3 belongs to another chart, 0 open, 1 crossing or impossible everywhere in the box, 2 at most one outer face wholly up or at most one wholly reversed everywhere in it
int judge(const Box&b,bool rev,vector<double>*info=nullptr,int*which=nullptr){I cc[4],sc[4];A cb[4],sb[4];for(int i=0;i<4;i++){double c=cos(b.c[i]),s=sin(b.c[i]),r=(IDEAL&&b.g>1?1e-9:b.r[i])+1e-15;cc[i]=pad(c);sc[i]=pad(s);double e=fabs(s)*r+r*r/2+1e-12,f=fabs(c)*r+r*r/2+1e-12;cb[i]=A(I(-min(1.,e-c),min(1.,c+e),0));sb[i]=A(I(-min(1.,f-s),min(1.,s+f),0));cb[i].d[i]=-sb[i].v;sb[i].d[i]=cb[i].v;}
 array<P<I>,8>C;array<P<A>,8>X;array<int,8> f0,fx;bool dead=false,no=false;place<I>(b,cc,sc,C,no,f0,[](int){},[](const Three&,int,I&){return false;});
 bool t2=!b.slab;// the first solve is corner 2
 // every corner is within 4 of the axis and of height 0, so [-4,4] always holds. fx[t] > 0: slopes of corner t are not to be used.
 // cosine of the angle bc seen from a, over the box
 auto cosine=[&](const Three&q,bool rough){P<A> x=mv(X[q.a.first],q.a.second);A g=dot(sub(mv(X[q.b.first],q.b.second),x),sub(mv(X[q.c.first],q.c.second),x));P<I> y=mv(C[q.a.first],q.a.second);I c=dot(sub(mv(C[q.b.first],q.b.second),y),sub(mv(C[q.c.first],q.c.second),y));return !rough&&c.hi()-c.lo()<1e-6?mean(c,g,b.r):g.v;};
 place<A>(b,cb,sb,X,dead,fx,[&](int t){for(int k=0;k<3;k++){I c=C[t][k];if(!fx[t]&&c.hi()-c.lo()<1e-6)X[t][k].v=mean(c,X[t][k],b.r);I w=X[t][k].v;if(!(w.hi()-w.lo()<8))w=I(-4,4,0);X[t][k].v=w;if(fx[t])for(auto&y:X[t][k].d)y=I(0.);}},[&](const Three&q,int f,I&g){g=cosine(q,f);if(t2){t2=false;I e=I(1.)+g*I(2.);foldK=e.hi()>0?(inv(I(2.)*(I(1.)+g))*rt(I(2.)*I(0,e.hi(),0)*inv(I(1.)-g))).hi():0;}return true;});if(dead)return 1;
 if(!b.slab){foldflag=fx[2];foldslope=1;for(int k=0;k<3;k++)foldslope=max({foldslope,X[2][k].d[0].n,X[2][k].d[0].b});}else foldflag=0,foldslope=1;
 // who covers what: the chart whose own solved corner is best conditioned, quality min(1+2g, 2-2g) for g = the cosine it solves across. A box is left to another
 // chart only if that one is better everywhere in the box, so the best chart at a point never drops it.
 {auto rough=[&](const Three&q){return fx[q.a.first]||fx[q.b.first]||fx[q.c.first];};auto qual=[&](const Three&q){I g=cosine(q,rough(q));I x=I(1.)+g*I(2.),y=(I(1.)-g)*I(2.);return I(min(x.lo(),y.lo()),min(x.hi(),y.hi()),0);};
  if(b.g>=2){I q0=qual(T7),q1=qual(T3),q2=qual(T4),me=b.p==0?q0:b.p==1?q1:q2;if(me.hi()<max({q0.lo(),q1.lo(),q2.lo()}))return 3;}
  if(b.g>=3){I q0=qual(T6),q1=qual(T5);if(b.q?q1.hi()<q0.lo():q0.hi()<q1.lo())return 3;}}
 bool good=true;double Y[8][3];for(int t=0;t<8;t++)if(stage(t,b.p)<=b.g)for(int k=0;k<3;k++){Y[t][k]=(C[t][k].hi()+C[t][k].lo())/2;if(!(fabs(Y[t][k])<5))good=false,Y[t][k]=(X[t][k].v.lo()+X[t][k].v.hi())/2;}
 // signs of J on the seven outer faces
 if(rev&&b.g==3){int np=0,nn=0;for(int i=4;i<11;i++){P<A> q[3];P<I> qc[3];for(int j=0;j<3;j++)q[j]=mv(X[B[i][j].first],B[i][j].second),qc[j]=mv(C[B[i][j].first],B[i][j].second);P<A> n=cr(sub(q[1],q[0]),sub(q[2],q[0]));P<I> nc=cr(sub(qc[1],qc[0]),sub(qc[2],qc[0]));bool p=false,m=false,ro=false;for(int j=0;j<3;j++)ro|=fx[B[i][j].first]>0;for(int j=0;j<3;j++){A J=n[2]+A(om)*(n[1]*q[j][0]-n[0]*q[j][1]);I Jc=nc[2]+om*(nc[1]*qc[j][0]-nc[0]*qc[j][1]);I v=!ro&&Jc.hi()-Jc.lo()<1e-6?mean(Jc,J,b.r):J.v;p|=v.lo()>0;m|=v.hi()<0;}np+=p;nn+=m;}if(np>=6||nn>=6)return 2;}
 // piercings at the centre, most robust first, then proved over the box
 struct Q{double m;int e,f,d;};Q top[8];int nt=0;const int NT=8;static const int D=min(Z-4,int(3/H)+2);double sp=0;
 auto fl=[&](L q,int d,double*o){double*y=Y[q.first];int k=q.second+d+Z;o[0]=cd[k]*y[0]-sd[k]*y[1];o[1]=sd[k]*y[0]+cd[k]*y[1];o[2]=y[2]+H*(q.second+d);};
 double ed[24][2][3];for(size_t e=0;e<E.size();e++)fl(E[e][0],0,ed[e][0]),fl(E[e][1],0,ed[e][1]);
 auto det=[](const double*a,const double*b,const double*c,const double*d){double x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];return(y*w-z*v)*(d[0]-a[0])+(z*u-x*w)*(d[1]-a[1])+(x*v-y*u)*(d[2]-a[2]);};
 auto gf=[&](int f){return max({stage(B[f][0].first,b.p),stage(B[f][1].first,b.p),stage(B[f][2].first,b.p)});};auto ge=[&](int e){return max(stage(E[e][0].first,b.p),stage(E[e][1].first,b.p));};
 for(int f=0;f<11;f++){if(gf(f)>b.g)continue;double z0[3][3];for(int j=0;j<3;j++)fl(B[f][j],0,z0[j]);double fl0=min({z0[0][2],z0[1][2],z0[2][2]}),fh0=max({z0[0][2],z0[1][2],z0[2][2]});
  for(size_t e=0;e<E.size();e++){if(ge(e)>b.g)continue;double el=min(ed[e][0][2],ed[e][1][2]),eh=max(ed[e][0][2],ed[e][1][2]);int d0=max(-D,int(ceil((el-fh0)/H))),d1=min(D,int(floor((eh-fl0)/H)));for(int d=d0;d<=d1;d++){bool sh=false;for(auto&x:E[e])for(auto&y:B[f])sh|=x.first==y.first&&x.second==y.second+d;if(sh)continue;double t[3][3];for(int j=0;j<3;j++)fl(B[f][j],d,t[j]);bool far=false;for(int k=0;k<2;k++){if(max(ed[e][0][k],ed[e][1][k])<min({t[0][k],t[1][k],t[2][k]})||min(ed[e][0][k],ed[e][1][k])>max({t[0][k],t[1][k],t[2][k]}))far=true;}if(far)continue;
    const double*p=ed[e][0],*q=ed[e][1];double a=det(t[0],t[1],t[2],p),b2=det(t[0],t[1],t[2],q);if(a*b2>=0)continue;double x=det(p,q,t[0],t[1]),y=det(p,q,t[1],t[2]),z=det(p,q,t[2],t[0]);if(!((x>0&&y>0&&z>0)||(x<0&&y<0&&z<0)))continue;double m=min({fabs(a),fabs(b2),fabs(x),fabs(y),fabs(z)});
    Q c{m,(int)e,f,d};for(int i=0;i<NT;i++){if(i>=nt){top[nt++]=c;break;}if(c.m>top[i].m)swap(c,top[i]);}}}}
 if(info)info->push_back(nt?top[0].m:0);
 for(int i=0;i<nt;i++){Q&c=top[i];P<A> p[5];P<I> q[5];L l[5]={E[c.e][0],E[c.e][1],{B[c.f][0].first,B[c.f][0].second+c.d},{B[c.f][1].first,B[c.f][1].second+c.d},{B[c.f][2].first,B[c.f][2].second+c.d}};for(int j=0;j<5;j++)p[j]=mv(X[l[j].first],l[j].second),q[j]=mv(C[l[j].first],l[j].second);
  bool ro=false;for(int j=0;j<5;j++)ro|=fx[l[j].first]>0;if(which&&!i){A g=vol(p[2],p[3],p[4],p[0])+vol(p[0],p[1],p[2],p[3]);double z=-1;for(int k=0;k<4;k++){double y=(fabs(g.d[k].lo()+g.d[k].hi()))*b.r[k];if(!ro&&y>z)z=y,*which=k;}}
  auto sg=[&](int a,int b1,int c1,int d){I o=vol(q[a],q[b1],q[c1],q[d]);A g=vol(p[a],p[b1],p[c1],p[d]);I v=!ro&&o.hi()-o.lo()<1e-6?mean(o,g,b.r):g.v;return v.lo()>0?1:v.hi()<0?-1:0;};int a=sg(2,3,4,0);if(!a||sg(2,3,4,1)!=-a)continue;int x=sg(0,1,2,3);if(!x||sg(0,1,3,4)!=x||sg(0,1,4,2)!=x)continue;return 1;}
 return 0;}
int main(int c,char**v){double num=atof(v[1]),den=atof(v[2]),secs=atof(v[3]),mw=atof(v[4]);H=num/den;{set<array<L,2>>s;for(auto&f:B)for(int i=0;i<3;i++){L a=f[i],b=f[(i+1)%3];int m=min(a.first,b.first)==a.first?a.second:b.second;if(a>b)swap(a,b);m=a.second;s.insert({L{a.first,0},L{b.first,b.second-m}});}E.assign(s.begin(),s.end());}
 double ct=-(1+2*H*H)/(2*(1-H*H));th=acos(ct);om=pad((th-2*M_PI/3)/H,1e-11);for(int k=-Z;k<=Z;k++){cd[k+Z]=cos(k*th);sd[k+Z]=sin(k*th);cs[k+Z]=pad(cd[k+Z]);sn[k+Z]=pad(sd[k+Z]);}HI=pad(H,1e-16);P0={pad(-(1-H*H)/2),pad(-(1-H*H)*sqrt(3)/6),I(0.)};


 // ./two_cap NUM DEN SECONDS MINWIDTH W LOG FIRST LAST : chunks FIRST..LAST-1 of 256, each appended to LOG when finished
 // ./two_cap NUM DEN 0 0 0 : control, reads "sign a b c d" lines and reports how each is judged at many widths

 // ./two_cap NUM DEN SECONDS MINWIDTH W LOG FIRST LAST CHUNKS : chunks FIRST..LAST-1, each appended to LOG when finished
 // ./two_cap NUM DEN 0 0 0 : control. Reads "sign a b c d" lines (p = q = 0) of embedded strips, finds each in every chart, and judges boxes round it
 const double AN=getenv("AN")?atof(getenv("AN")):16;double W=atof(v[5]);const int CH=c>9?atoi(v[9]):256;const double F=M_PI+1e-9;fesetround(FE_UPWARD);
 if(secs==0){Box b;long n=0,bad=0,c2=0,c3=0,found=0,lost=0,strips=0;mt19937 g(1);while(cin>>b.s>>b.c[0]>>b.c[1]>>b.c[2]>>b.c[3]){strips++;b.s=(b.s&1)|(b.s&4?2:0)|(b.s&2?4:0);b.g=3;b.p=b.q=0;
   auto shape=[&](const Box&z){I cc[4],sc[4];for(int i=0;i<4;i++)cc[i]=pad(cos(z.c[i])),sc[i]=pad(sin(z.c[i]));array<P<I>,8>C;array<int,8>f;bool no=false;place<I>(z,cc,sc,C,no,f,[](int){},[](const Three&,int,I&){return false;});array<array<double,3>,8>o;for(int t=0;t<8;t++)for(int k=0;k<3;k++)o[t][k]=(C[t][k].lo()+C[t][k].hi())/2;return o;};
   auto X=shape(b);auto at=[&](L q){double k=cd[q.second+Z],s=sd[q.second+Z];auto&y=X[q.first];return array<double,3>{k*y[0]-s*y[1],s*y[0]+k*y[1],y[2]+H*q.second};};
   auto ang=[&](int t,L a1,L b1,L o1){auto a=at(a1),d=at(b1),o=at(o1);double m[3],w[3],u[3],x[3];for(int k=0;k<3;k++)m[k]=(a[k]+d[k])/2,w[k]=o[k]-m[k],u[k]=d[k]-a[k],x[k]=X[t][k]-m[k];double c[3]={u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]};return atan2(x[0]*c[0]+x[1]*c[1]+x[2]*c[2],x[0]*w[0]+x[1]*w[1]+x[2]*w[2]);};
   int cover=0;for(int p=0;p<3;p++)for(int q=0;q<2;q++){Box z=b;z.p=p;z.q=q;z.c[1]=p==2?ang(3,{2,0},{1,-2},{0,0}):ang(4,{2,0},{1,0},{0,0});z.c[2]=p==0?ang(3,{2,0},{1,-2},{0,0}):p==1?ang(7,{1,0},{4,0},{2,0}):ang(7,{1,0},{3,2},{2,2});z.c[3]=q?ang(6,{2,0},{4,0},{1,0}):ang(5,{2,0},{3,0},{1,-2});bool ok=false;
    for(int e=0;e<4&&!ok;e++){z.s=(b.s&1)|e<<1;auto Y=shape(z);double d=0;for(int t=0;t<8;t++)for(int k=0;k<3;k++)d=max(d,fabs(X[t][k]-Y[t][k]));ok=d<1e-6;if(ok)break;}if(!ok){lost++;continue;}found++;
    for(double r:{1e-12,1e-9,1e-6,1e-4,1e-3,.003,.01,.03,.1,.3,1.,3.})for(int k=0;k<40;k++)for(int st=0;st<4;st++){Box y=z;y.g=st;for(int i=0;i<4;i++)y.r[i]=(r+1e-7*(r>1e-6))*(1+g()%3)/3.,y.c[i]=z.c[i]+(r>1e-6?y.r[i]*((int)(g()%1999)-999)/1000.:0);if(r<1e-6)for(double&t:y.r)t=1e-7;int j=judge(y,true);n++;bad+=j==1;c2+=j==2;c3+=j==3;if(st==3&&r==1e-12&&k==0&&j!=3)cover++;}}
   if(!cover)bad++,puts("strip in no chart");}
  long sl=0,miss=0;for(int k=0;k<4000;k++){double lo=0,hi=0;Box z;z.g=0;z.s=k&1;double c0=-M_PI+2*M_PI*(k/2)/2000,c1=c0+2*M_PI/2000;z.r[0]=1e-13;auto alive=[&](double x){z.c[0]=x;return judge(z,true)!=1;};bool p=alive(c0),q=alive(c1);if(p==q)continue;lo=p?c0:c1;hi=p?c1:c0;while(fabs(hi-lo)>1e-9){double m=(lo+hi)/2;(alive(m)?lo:hi)=m;}
   for(double d:{1e-9,1e-8,1e-7,4e-7,9e-7}){double x=lo+(lo<hi?-d:d);z.c[0]=x;I cc[4],sc[4];for(int i=0;i<4;i++)cc[i]=pad(cos(z.c[i])),sc[i]=pad(sin(z.c[i]));array<P<I>,8>C,D;array<int,8>f;bool no=false;auto nf=[](int){};auto nt=[](const Three&,int,I&){return false;};z.slab=false;place<I>(z,cc,sc,C,no,f,nf,nt);Box y=z;y.c[0]=lo;y.r[0]=1e-6;judge(y,true);y.slab=true;y.r[4]=foldK*1.001;sl++;double best=9;for(int i=-1000;i<=1000;i++){Box w=y;w.c[0]=x;w.c[4]=y.r[4]*i/1000.;place<I>(w,cc,sc,D,no,f,nf,nt);double e=0;for(int k2=0;k2<3;k2++)e=max(e,fabs(C[2][k2].lo()-D[2][k2].lo()));best=min(best,e);}if(best>y.r[4]/900)miss++;z.slab=false;}}
  fesetround(FE_TONEAREST);printf("fold control: %ld positions, %ld not covered by the slab\n",sl,miss);bad+=miss;printf("control: %ld strips, found %ld times in 6 charts (%ld not), %ld boxes, %ld WRONGLY EXCLUDED, %ld one-sided, %ld left to another chart\n",strips,found,lost,n,bad,c2,c3);return bad>0;}
 long tot=0,slabs=0;auto ready=[&](const Box&b){for(int i=0;i<=b.g;i++)if(b.r[i]*(i?1:foldslope)>W)return false;return true;};
 auto split=[&](const Box&b,vector<Box>&st,int w){double e[5];for(int t=0;t<5;t++)e[t]=t<=b.g||(t==4&&b.slab)?b.r[t]*(t?1:foldslope):0;int i=max_element(e,e+5)-e;double big=e[i];if(w>=0&&e[w]>big/AN)i=w;if(big<mw)return false;Box x=b;x.r[i]=b.r[i]/2+1e-15;x.c[i]=b.c[i]-b.r[i]/2;st.push_back(x);x.c[i]=b.c[i]+b.r[i]/2;st.push_back(x);return true;};
 vector<Box> st,init;for(int q=0;q<2;q++){Box b;for(int j=0;j<4;j++)b.c[j]=0,b.r[j]=F;b.s=q;b.g=0;st.push_back(b);}
 while(!st.empty()){Box b=st.back();st.pop_back();tot++;int j=judge(b,true);if(j==1||j==3)continue;if(b.g==0&&!b.slab&&foldflag){if(foldflag>1&&b.r[0]<1e-6)abort();if(b.r[0]>1e-6){Box x=b;x.r[0]=b.r[0]/2+1e-15;x.c[0]=b.c[0]-b.r[0]/2;st.push_back(x);x.c[0]=b.c[0]+b.r[0]/2;st.push_back(x);continue;}if(b.s&1)continue;b.slab=true;b.c[4]=0;b.r[4]=foldK*1.001+1e-15;slabs++;foldslope=1;}if(ready(b)){if(b.g==1){init.push_back(b);continue;}Box x=b;x.g=1;for(x.p=0;x.p<3;x.p++)st.push_back(x);continue;}if(!split(b,st,-1))abort();}
 shuffle(init.begin(),init.end(),mt19937(1));size_t N=init.size();fprintf(stderr,"%zu start boxes (%ld tried), %ld slabs\n",N,tot,slabs);auto t0=omp_get_wtime();
 if(getenv("KNUTH")){double lim=atof(getenv("KNUTH"));double S=0,S2=0,SU=0,U2=0;long n=0;double byw[12]={0};map<string,double> hot;
 #pragma omp parallel reduction(+:S,S2,SU,U2,n) reduction(+:byw[:12])
 {fesetround(FE_UPWARD);mt19937_64 g(omp_get_thread_num()+11);while(omp_get_wtime()-t0<lim){Box b=init[g()%N];double w=N*2.,tot=w,un=0;bool deep=false;b.g=2;if(g()&1)b.s|=2;while(1){int wh=-1,j=judge(b,true,nullptr,&wh);double big=max({b.r[0]*foldslope,b.r[1],b.r[2],b.r[3]});if(b.g==3)byw[min(11,max(0,(int)-floor(log2(big))))]+=w;if(j)break;if(b.g==3&&big<.004&&!deep){deep=true;array<int,8> f{};vector<double> q;Box z=b;for(double&y:z.r)y=1e-13;int jj=judge(z,true,&q);double m=q.size()>2?q[2]:-1;string key="p"+to_string(b.p)+" q"+to_string(b.q);{I cc[4],sc[4];for(int i=0;i<4;i++)cc[i]=pad(cos(b.c[i])),sc[i]=pad(sin(b.c[i]));array<P<I>,8>C;array<int,8>f;bool no=false;place<I>(b,cc,sc,C,no,f,[](int){},[](const Three&,int,I&){return false;});auto g=[&](L a,L x,L y){auto o=mv(C[a.first],a.second);double v=dot(sub(mv(C[x.first],x.second),o),sub(mv(C[y.first],y.second),o)).lo();char t[9];snprintf(t,9," %.1f",v);return string(t);};key+=" star2: 54"+g({2,0},{5,0},{4,0})+" 63"+g({2,0},{6,0},{3,0})+" 43"+g({2,0},{4,0},{3,0})+" star1: 43"+g({1,0},{4,0},{3,2})+" 27"+g({1,0},{2,2},{7,0})+" 42"+g({1,0},{4,0},{2,2})+" 2'7"+g({1,0},{2,0},{7,0});}key+=jj==3?" else":jj==1&&m<0?" impossible":jj==2?" one-sided":m<.01?" m<.01":m<.03?" m<.03":" m big";
  #pragma omp critical
  {hot[key]+=w;}}vector<Box> k;if(b.g==2&&ready(b)){w*=256;tot+=w;double r=b.r[3]/64;Box z=b;z.g=3;z.r[3]=r+1e-14;z.c[3]=b.c[3]-b.r[3]+(2*int(g()%64)+1)*r;int e=g()%4;z.q=e&1;z.s=b.s|(e&2?4:0);b=z;continue;}if(!split(b,k,b.g==3?wh:-1)){un=w;break;}w*=2;tot+=w;b=k[g()%2];}S+=tot;S2+=tot*tot;SU+=un;U2+=un*un;n++;}}
 fesetround(FE_TONEAREST);printf("rise %g W %g: %ld probes, tree %.3g +- %.2g boxes, unresolved %.3g +- %.2g; stage-3 boxes by largest half-width 2^-k:",H,W,n,S/n,sqrt((S2/n-S/n*S/n)/n),SU/n,sqrt((U2/n-SU/n*SU/n)/n));for(int i=0;i<12;i++)printf(" %.2g",byw[i]/n);puts("");vector<pair<double,string>> o;double all=0;for(auto&x:hot)o.push_back({x.second,x.first}),all+=x.second;sort(o.rbegin(),o.rend());for(int i=0;i<9&&i<(int)o.size();i++)printf("   %.2f %s\n",o[i].first/all,o[i].second.c_str());return 0;}
 for(int ch=atoi(v[7]);ch<atoi(v[8]);ch++){double t1=omp_get_wtime();long T=0,K1=0,K2=0,K3=0,op=0,left=0,done=0;vector<Box> stuck;size_t lo=N*ch/CH,hi=N*(ch+1)/CH;
 #pragma omp parallel for schedule(dynamic,1) reduction(+:T,K1,K2,K3,op,left,done)
 for(size_t q=lo;q<hi;q++){fesetround(FE_UPWARD);vector<Box> st;{Box x=init[q];x.g=2;st.push_back(x);x.s|=2;st.push_back(x);}bool cut=false;while(!st.empty()){if(omp_get_wtime()-t0>secs){cut=true;break;}Box b=st.back();st.pop_back();T++;int w=-1,j=judge(b,true,nullptr,&w);if(j==1){K1++;continue;}if(j==2){K2++;continue;}if(j==3){K3++;continue;}
   if(b.g==2&&ready(b)){Box z=b;double r=b.r[3]/64;z.g=3;z.r[3]=r+1e-14;for(int i=0;i<64;i++)for(int e=0;e<4;e++){z.c[3]=b.c[3]-b.r[3]+(2*i+1)*r;z.q=e&1;z.s=b.s|(e&2?4:0);st.push_back(z);}continue;}
   if(!split(b,st,b.g==3?w:-1)){op++;
    #pragma omp critical
    if(stuck.size()<2000)stuck.push_back(b);
   }}if(cut)left++;else done++;}
 char line[500];fesetround(FE_TONEAREST);snprintf(line,500,"%d/%d rise %g W %g min %g starts %zu done %ld left %ld boxes %ld crossing %ld one-sided %ld elsewhere %ld UNRESOLVED %ld time %.0f",ch,CH,H,W,mw,N,done,left,T,K1,K2,K3,op,omp_get_wtime()-t1);puts(line);fflush(stdout);ofstream(v[6],ios::app)<<line<<"\n";ofstream o(string(v[6])+".stuck",ios::app);for(auto&b:stuck)o<<b.p<<" "<<b.q<<" "<<b.s<<" "<<setprecision(17)<<b.c[0]<<" "<<b.c[1]<<" "<<b.c[2]<<" "<<b.c[3]<<"\n";fesetround(FE_UPWARD);if(omp_get_wtime()-t0>secs)break;}}
