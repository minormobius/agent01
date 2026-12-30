// Every two-ring screw strip at one rise: at most one outer face reversed (or at most one up)?
// Interval branch and bound over four dihedral angles and three branch signs. Outward rounding throughout.
// g++ -O3 -march=native -fopenmp -frounding-math -ffp-contract=off -o two_all two_all.cpp; ./two_all NUM DEN SECONDS MINWIDTH
#include <bits/stdc++.h>
#include <cfenv>
#include <omp.h>
using namespace std;
const double BIG=1e100;
struct I{double n,b;I(double x=0):n(-x),b(x){}I(double lo,double hi,int):n(-lo),b(hi){}double lo()const{return -n;}double hi()const{return b;}}; // n = -lo, FE_UPWARD
static inline I operator+(I x,I y){I r;r.n=x.n+y.n;r.b=x.b+y.b;return r;} static inline I operator-(I x){I r;r.n=x.b;r.b=x.n;return r;} static inline I operator-(I x,I y){return x+(-y);}
static inline I operator*(I x,I y){double a=-x.n,b=x.b,c=-y.n,d=y.b;I r;r.b=max(max(a*c,a*d),max(b*c,b*d));r.n=max(max(x.n*c,x.n*d),max((-b)*c,(-b)*d));return r;}
static inline I cap(I x,I y){I r;r.n=min(x.n,y.n);r.b=min(x.b,y.b);return r;}
static inline I inv(I x){if(x.lo()<=1e-12)return I(-BIG,BIG,0);I r;r.b=1/x.lo();r.n=(-1)/x.hi();return r;}
static inline I rt(I x){double l=max(0.,x.lo()),h=max(0.,x.hi());return I(max(0.,nextafter(sqrt(l),-1)),sqrt(h),0);}
static inline I pad(double x,double e=1e-12){return I(-(e-x),x+e,0);}
struct A{I v,d[4];A(double x=0):v(x){}A(I x):v(x){}};
static inline A operator+(const A&x,const A&y){A r;r.v=x.v+y.v;for(int i=0;i<4;i++)r.d[i]=x.d[i]+y.d[i];return r;} static inline A operator-(const A&x,const A&y){A r;r.v=x.v-y.v;for(int i=0;i<4;i++)r.d[i]=x.d[i]-y.d[i];return r;}
static inline A operator*(const A&x,const A&y){A r;r.v=x.v*y.v;for(int i=0;i<4;i++)r.d[i]=x.d[i]*y.v+x.v*y.d[i];return r;}
static inline A inv(const A&x){A r;r.v=inv(x.v);I k=-(r.v*r.v);for(int i=0;i<4;i++)r.d[i]=k*x.d[i];return r;}
static inline A rt(const A&x){A r;r.v=rt(x.v);I k=r.v.lo()>1e-9?inv(r.v)*I(.5):I(0,BIG,0);if(r.v.lo()<=1e-12)k=I(0,BIG,0);for(int i=0;i<4;i++)r.d[i]=k*x.d[i];return r;}
template<class S>using P=array<S,3>;
template<class S>P<S> add(const P<S>&a,const P<S>&b){return{a[0]+b[0],a[1]+b[1],a[2]+b[2]};} template<class S>P<S> sub(const P<S>&a,const P<S>&b){return{a[0]-b[0],a[1]-b[1],a[2]-b[2]};}
template<class S>P<S> mul(const P<S>&a,const S&r){return{a[0]*r,a[1]*r,a[2]*r};} template<class S>S dot(const P<S>&a,const P<S>&b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
template<class S>P<S> cr(const P<S>&a,const P<S>&b){return{a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};}
const int Z=200;double H,th;I HI,cs[2*Z+1],sn[2*Z+1],om;double cd[2*Z+1],sd[2*Z+1];P<I> P0;
template<class S>P<S> mv(const P<S>&p,int k){S c(cs[k+Z]),s(sn[k+Z]);return{c*p[0]-s*p[1],s*p[0]+c*p[1],p[2]+S(HI*I(k))};}
typedef pair<int,int> L;
struct Hinge{L a,b,o;};// new vertex on edge ab, angle measured from the known apex o of a unit triangle on ab
const Hinge HG[4]={{{0,0},{0,2},{0,1}},{{2,0},{1,0},{0,0}},{{2,0},{1,-2},{0,0}},{{2,0},{3,0},{1,-2}}};// types 1,4,3,5
const int TY[4]={1,4,3,5};
const vector<array<L,3>> B={{{{0,0},{0,1},{0,2}}},{{{0,0},{0,2},{1,0}}},{{{0,0},{1,0},{2,0}}},{{{0,0},{2,0},{1,-2}}},{{{3,0},{1,-2},{2,0}}},{{{1,0},{4,0},{2,0}}},{{{5,0},{3,0},{2,0}}},{{{6,0},{5,0},{2,0}}},{{{4,0},{6,0},{2,0}}},{{{7,0},{4,0},{1,0}}},{{{3,2},{7,0},{1,0}}}};
vector<array<L,2>> E;
struct Box{double c[4],r[4];int s,g;};// g: stage 0 types 0,1,2; 1 adds 3; 2 adds 4,7; 3 adds 5,6
const int ST[8]={0,0,0,1,2,3,3,2};const int AS[4]={0,2,1,3};
// a has unit edges to b and c. With g = u.v the new corner is a + (u+v)/(2(1+g)) +- (u x v) sqrt((1+2g)/(1-g))/(sqrt2 (1+g)); it exists iff g >= -1/2.
template<class S>P<S> three(const P<S>&a,const P<S>&b,const P<S>&c,int s,bool&dead){P<S> u=sub(b,a),v=sub(c,a),n=cr(u,v);S g=dot(u,v),e=S(1.)+g+g;
 if constexpr(is_same<S,I>::value){if(e.hi()<0)dead=true;g=cap(g,I(-.5,1,0));}else{if(e.v.hi()<0)dead=true;g.v=cap(g.v,I(-.5,1,0));if(g.v.n<-g.v.b)dead=true;}
 S al=inv(S(2.)*(S(1.)+g)),k=al*rt(S(2.)*(S(1.)+g+g)*inv(S(1.)-g));if(s<0)k=S(0.)-k;return add(a,add(mul(add(u,v),al),mul(n,k)));}
template<class S>void place(int g,const S*co,const S*si,int sg,array<P<S>,8>&X,bool&dead,function<void(int)> fix){for(int k=0;k<3;k++)X[0][k]=S(P0[k]);auto at=[&](L q){return mv(X[q.first],q.second);};
 auto hinge=[&](int i){P<S> a=at(HG[i].a),b=at(HG[i].b),o=at(HG[i].o),m=mul(add(a,b),S(.5)),w=sub(o,m),u=sub(b,a);X[TY[i]]=add(m,add(mul(w,co[i]),mul(cr(u,w),si[i])));fix(TY[i]);};
 hinge(0);X[2]=three(at({0,0}),at({1,0}),at({1,-2}),sg&1?1:-1,dead);fix(2);if(g<1)return;hinge(2);if(g<2)return;hinge(1);X[7]=three(at({1,0}),at({4,0}),at({3,2}),sg&4?1:-1,dead);fix(7);if(g<3)return;hinge(3);X[6]=three(at({2,0}),at({5,0}),at({4,0}),sg&2?1:-1,dead);fix(6);}
static I mean(const I&c,const A&q,const double*r){I s=c;for(int i=0;i<4;i++){double m=max(q.d[i].n,q.d[i].b);if(!(m<1e50))return q.v;double k=max(0.,m)*r[i];s=s+I(-k,k,0);}I t=cap(s,q.v);return t;}
template<class S>S vol(const P<S>&a,const P<S>&b,const P<S>&c,const P<S>&d){return dot(cr(sub(b,a),sub(c,a)),sub(d,a));}
// 0 open, 1 crossing or impossible, 2 at most one reversed / at most one up
int judge(const Box&b,bool rev,vector<double>*info=nullptr,int need=2){I cc[4],sc[4];A cb[4],sb[4];for(int i=0;i<4;i++){double c=cos(b.c[i]),s=sin(b.c[i]),r=b.r[i]+1e-15;cc[i]=pad(c);sc[i]=pad(s);double e=fabs(s)*r+r*r/2+1e-12,f=fabs(c)*r+r*r/2+1e-12;cb[i]=A(I(-min(1.,e-c),min(1.,c+e),0));sb[i]=A(I(-min(1.,f-s),min(1.,s+f),0));cb[i].d[i]=-sb[i].v;sb[i].d[i]=cb[i].v;}
 array<P<I>,8>C;array<P<A>,8>X;bool dead=false,no=false;place<I>(b.g,cc,sc,b.s,C,no,[](int){});place<A>(b.g,cb,sb,b.s,X,dead,[&](int t){for(int k=0;k<3;k++){I c=C[t][k];if(c.hi()-c.lo()<1e-6)X[t][k].v=mean(c,X[t][k],b.r);I w=X[t][k].v;if(!(w.hi()-w.lo()<8))X[t][k].v=I(-4,4,0);}});if(dead)return 1;
 bool good=true;double Y[8][3];for(int t=0;t<8;t++)if(ST[t]<=b.g)for(int k=0;k<3;k++){Y[t][k]=(C[t][k].hi()+C[t][k].lo())/2;if(!(fabs(Y[t][k])<5))good=false,Y[t][k]=(X[t][k].v.lo()+X[t][k].v.hi())/2;}
 // signs of J on the seven outer faces
 if(rev&&b.g==3){int np=0,nn=0;for(int i=4;i<11;i++){P<A> q[3];P<I> qc[3];for(int j=0;j<3;j++)q[j]=mv(X[B[i][j].first],B[i][j].second),qc[j]=mv(C[B[i][j].first],B[i][j].second);P<A> n=cr(sub(q[1],q[0]),sub(q[2],q[0]));P<I> nc=cr(sub(qc[1],qc[0]),sub(qc[2],qc[0]));bool p=false,m=false;for(int j=0;j<3;j++){A J=n[2]+A(om)*(n[1]*q[j][0]-n[0]*q[j][1]);I Jc=nc[2]+om*(nc[1]*qc[j][0]-nc[0]*qc[j][1]);I v=Jc.hi()-Jc.lo()<1e-6?mean(Jc,J,b.r):J.v;p|=v.lo()>0;m|=v.hi()<0;}np+=p;nn+=m;}if(info){info->push_back(np);info->push_back(nn);}if(np>7-need||nn>7-need)return 2;}
 // piercings at the centre, most robust first, then proved over the box
 struct Q{double m;int e,f,d;};Q top[4];int nt=0;static const int D=min(Z-4,int(3/H)+2);double sp=0;
 auto fl=[&](L q,int d,double*o){double*y=Y[q.first];int k=q.second+d+Z;o[0]=cd[k]*y[0]-sd[k]*y[1];o[1]=sd[k]*y[0]+cd[k]*y[1];o[2]=y[2]+H*(q.second+d);};
 double ed[24][2][3];for(size_t e=0;e<E.size();e++)fl(E[e][0],0,ed[e][0]),fl(E[e][1],0,ed[e][1]);
 auto det=[](const double*a,const double*b,const double*c,const double*d){double x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];return(y*w-z*v)*(d[0]-a[0])+(z*u-x*w)*(d[1]-a[1])+(x*v-y*u)*(d[2]-a[2]);};
 auto gf=[&](int f){return max({ST[B[f][0].first],ST[B[f][1].first],ST[B[f][2].first]});};auto ge=[&](int e){return max(ST[E[e][0].first],ST[E[e][1].first]);};
 for(int f=0;f<11;f++){if(gf(f)>b.g)continue;double z0[3][3];for(int j=0;j<3;j++)fl(B[f][j],0,z0[j]);double fl0=min({z0[0][2],z0[1][2],z0[2][2]}),fh0=max({z0[0][2],z0[1][2],z0[2][2]});
  for(size_t e=0;e<E.size();e++){if(ge(e)>b.g)continue;double el=min(ed[e][0][2],ed[e][1][2]),eh=max(ed[e][0][2],ed[e][1][2]);int d0=max(-D,int(ceil((el-fh0)/H))),d1=min(D,int(floor((eh-fl0)/H)));for(int d=d0;d<=d1;d++){bool sh=false;for(auto&x:E[e])for(auto&y:B[f])sh|=x.first==y.first&&x.second==y.second+d;if(sh)continue;double t[3][3];for(int j=0;j<3;j++)fl(B[f][j],d,t[j]);bool far=false;for(int k=0;k<2;k++){if(max(ed[e][0][k],ed[e][1][k])<min({t[0][k],t[1][k],t[2][k]})||min(ed[e][0][k],ed[e][1][k])>max({t[0][k],t[1][k],t[2][k]}))far=true;}if(far)continue;
    const double*p=ed[e][0],*q=ed[e][1];double a=det(t[0],t[1],t[2],p),b2=det(t[0],t[1],t[2],q);if(a*b2>=0)continue;double x=det(p,q,t[0],t[1]),y=det(p,q,t[1],t[2]),z=det(p,q,t[2],t[0]);if(!((x>0&&y>0&&z>0)||(x<0&&y<0&&z<0)))continue;double m=min({fabs(a),fabs(b2),fabs(x),fabs(y),fabs(z)});
    Q c{m,(int)e,f,d};for(int i=0;i<4;i++){if(i>=nt){top[nt++]=c;break;}if(c.m>top[i].m)swap(c,top[i]);}}}}
 if(info)info->push_back(nt?top[0].m:0);
 for(int i=0;i<nt;i++){Q&c=top[i];P<A> p[5];P<I> q[5];L l[5]={E[c.e][0],E[c.e][1],{B[c.f][0].first,B[c.f][0].second+c.d},{B[c.f][1].first,B[c.f][1].second+c.d},{B[c.f][2].first,B[c.f][2].second+c.d}};for(int j=0;j<5;j++)p[j]=mv(X[l[j].first],l[j].second),q[j]=mv(C[l[j].first],l[j].second);
  auto sg=[&](int a,int b1,int c1,int d){I o=vol(q[a],q[b1],q[c1],q[d]);A g=vol(p[a],p[b1],p[c1],p[d]);I v=o.hi()-o.lo()<1e-6?mean(o,g,b.r):g.v;return v.lo()>0?1:v.hi()<0?-1:0;};int a=sg(2,3,4,0);if(!a||sg(2,3,4,1)!=-a)continue;int x=sg(0,1,2,3);if(!x||sg(0,1,3,4)!=x||sg(0,1,4,2)!=x)continue;return 1;}
 return 0;}
int main(int c,char**v){double num=atof(v[1]),den=atof(v[2]),secs=atof(v[3]),mw=atof(v[4]);H=num/den;{set<array<L,2>>s;for(auto&f:B)for(int i=0;i<3;i++){L a=f[i],b=f[(i+1)%3];int m=min(a.first,b.first)==a.first?a.second:b.second;if(a>b)swap(a,b);m=a.second;s.insert({L{a.first,0},L{b.first,b.second-m}});}E.assign(s.begin(),s.end());}
 double ct=-(1+2*H*H)/(2*(1-H*H));th=acos(ct);om=pad((th-2*M_PI/3)/H,1e-11);for(int k=-Z;k<=Z;k++){cd[k+Z]=cos(k*th);sd[k+Z]=sin(k*th);cs[k+Z]=pad(cd[k+Z]);sn[k+Z]=pad(sd[k+Z]);}HI=pad(H,1e-16);P0={pad(-(1-H*H)/2),pad(-(1-H*H)*sqrt(3)/6),I(0.)};


 // random starts + descent on the worst piercing margin, keeping at least `need` faces each way
 int need=atoi(v[5]);long tried=0,valid=0,want=0,emb=0;vector<array<double,8>> best;auto t0=omp_get_wtime();vector<double> hist;
 #pragma omp parallel reduction(+:tried,valid,want,emb)
 {fesetround(FE_UPWARD);mt19937_64 g(omp_get_thread_num()+7);uniform_real_distribution<double>U(-M_PI,M_PI),V(0,1);normal_distribution<double>N;
  auto f=[&](const double*x,int s,int&np,int&nn)->double{Box b;for(int i=0;i<4;i++)b.c[i]=x[i],b.r[i]=1e-13;b.s=s;b.g=3;vector<double> w;int j=judge(b,true,&w,need);if(w.size()<2)return 9;np=w[0];nn=w[1];if(j==2)return 8;return w.size()>2?w[2]:9;};
  while(omp_get_wtime()-t0<secs){double x[4];int s=g()%8,np=0,nn=0;for(double&y:x)y=U(g);tried++;double m=f(x,s,np,nn);if(m>=9)continue;valid++;if(m>=8)continue;want++;double m0=m;double st=.3;int bad=0;
   for(int k=0;k<1500&&m>0&&st>1e-6;k++){double y[4];for(int i=0;i<4;i++)y[i]=x[i]+(V(g)<.6?st*N(g):0);int a,b;double q=f(y,s,a,b);if(q<m){m=q;copy(y,y+4,x);np=a;nn=b;bad=0;st*=1.3;}else if(++bad>25)bad=0,st*=.6;}
   if(m==0)emb++;
   #pragma omp critical
   {hist.push_back(m);best.push_back({m,(double)s,x[0],x[1],x[2],x[3],(double)np,(double)nn});}}}
 fesetround(FE_TONEAREST);sort(best.begin(),best.end());sort(hist.begin(),hist.end());printf("rise %g need %d: %ld tried, %ld exist, %ld have both kinds, %zu descents, %ld with no piercing; margin quantiles",H,need,tried,valid,want,hist.size(),emb);for(double q:{0.,.01,.05,.1,.25,.5})if(hist.size())printf(" %.2g",hist[int(q*(hist.size()-1))]);puts("");
 map<array<int,6>,int> seen;int sh=0;ofstream o("stuck.txt");for(auto&b:best){if(b[0]==0||sh<8){array<int,6>k={(int)b[1],(int)round(b[2]*4),(int)round(b[3]*4),(int)round(b[4]*4),(int)round(b[5]*4),0};if(seen[k]++==0&&sh++<10)printf("  %.3g s%d  %.3f %.3f %.3f %.3f  up %d rev %d\n",b[0],(int)b[1],b[2],b[3],b[4],b[5],(int)b[6],(int)b[7]);}if(b[0]==0)o<<b[1]<<" "<<setprecision(17)<<b[2]<<" "<<b[3]<<" "<<b[4]<<" "<<b[5]<<"\n";}}
