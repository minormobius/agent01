// Anneal a screw strip toward half its outer band reversed (J < 0). Floats only: check.py certifies.
// g++ -O3 -march=native -o search balance_search.cpp; python3 topo.py 3 > t3; ./search t3 SEED SECONDS OUT
#include <bits/stdc++.h>
using namespace std; typedef array<double,3> V;
static V operator+(V a,V b){return{a[0]+b[0],a[1]+b[1],a[2]+b[2]};} static V operator-(V a,V b){return{a[0]-b[0],a[1]-b[1],a[2]-b[2]};}
static V operator*(V a,double r){return{a[0]*r,a[1]*r,a[2]*r};} static double dot(V a,V b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
static V cr(V a,V b){return{a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};}
int K,N,F; struct P{int d,n,t[3],s[3];}; struct T{int out,t[3],s[3];}; vector<P> par; vector<T> fac;
struct S{double h;vector<double>a;vector<int>g;};
struct R{double e;int cross,bad,neg,pos,outn;double an,ap,minJ;};
vector<V> X; double C,Sn,H;
V mv(V p,int k){double t=atan2(Sn,C)*k,c=cos(t),s=sin(t);return{c*p[0]-s*p[1],s*p[0]+c*p[1],p[2]+H*k};}
// segment pq against triangle abc, with a small collar
static bool pierce(V p,V q,V a,V b,V c,double m){V n=cr(b-a,c-a);double L=sqrt(dot(n,n));n=n*(1/L);double u=dot(p-a,n),v=dot(q-a,n);
 if((u>m&&v>m)||(u<-m&&v<-m))return false; if(fabs(u-v)<1e-12)return fabs(u)<m; double t=u/(u-v);if(t<0)t=0;if(t>1)t=1;V x=p+(q-p)*t;
 V A[3]={a,b,c};for(int i=0;i<3;i++){V e=A[(i+1)%3]-A[i];if(dot(cr(e,x-A[i]),n)<-m)return false;}return true;}
double margin=.004;vector<int> want;int wrong=0;
static double segd(V p,V q,V r,V s){V d1=q-p,d2=s-r,w=p-r;double a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,w),c=dot(d1,w),b=dot(d1,d2),D=a*e-b*b,s1=D>1e-12?min(1.,max(0.,(b*f-c*e)/D)):0,t=(b*s1+f)/e;
 if(t<0){t=0;s1=min(1.,max(0.,-c/a));}else if(t>1){t=1;s1=min(1.,max(0.,(b-c)/a));}V z=w+d1*s1-d2*t;return sqrt(dot(z,z));}
R eval(const S&s,double target){R r{};H=s.h;double t=H*H;C=-(1+2*t)/(2*(1-t));Sn=sqrt(max(0.,1-C*C));double w=(atan2(Sn,C)-2*M_PI/3)/H;
 X.assign(N,V{});X[0]={-(1-t)/2,-(1-t)*sqrt(3)/6,0};
 for(int v=1;v<N;v++){auto&p=par[v];V a=mv(X[p.t[0]],p.s[0]),b=mv(X[p.t[1]],p.s[1]),u=b-a;double L=dot(u,u);
  if(p.n==2){if(L>3.99||L<1e-3){r.bad=N-v;r.e=1e4+100*r.bad+min(L,9.);return r;}V z=fabs(u[2])<.9*sqrt(L)?V{0,0,1}:V{1,0,0};V e=cr(u,z);e=e*(1/sqrt(dot(e,e)));V f=cr(u,e)*(1/sqrt(L));X[v]=(a+b)*.5+(e*cos(s.a[v])+f*sin(s.a[v]))*sqrt(1-L/4);}
  else{V c=mv(X[p.t[2]],p.s[2])-a,n=cr(u,c);double z=dot(n,n);if(z<1e-5){r.bad=N-v;r.e=1e4+100*r.bad+5;return r;}V m=(cr(c,n)*L+cr(n,u)*dot(c,c))*(1/(2*z));double q=1-dot(m,m);if(q<1e-4){r.bad=N-v;r.e=1e4+100*r.bad+min(50.,-q);return r;}X[v]=a+m+n*(s.g[v]*sqrt(q/z));}}
 vector<array<V,3>>f0(F);double lo=1e9,hi=-1e9;for(int i=0;i<F;i++)for(int j=0;j<3;j++){f0[i][j]=mv(X[fac[i].t[j]],fac[i].s[j]);lo=min(lo,f0[i][j][2]);hi=max(hi,f0[i][j][2]);}
 r.minJ=9;double viol=0;wrong=0;for(int i=1;i<F;i++)if(want[i]){auto&q=f0[i];V n=cr(q[1]-q[0],q[2]-q[0]);for(int j=0;j<3;j++){double z=.01-want[i]*dot(n,V{-w*q[j][1],w*q[j][0],1});if(z>0)viol+=.15+z,wrong++;}}
 for(int i=1;i<F;i++)if(fac[i].out){r.outn++;auto&q=f0[i];V n=cr(q[1]-q[0],q[2]-q[0]);double k=sqrt(dot(n,n));n=n*(1/k);double J[3],m=0;for(int j=0;j<3;j++){J[j]=dot(n,V{-w*q[j][1],w*q[j][0],1});m+=J[j]/3;r.minJ=min(r.minJ,fabs(J[j]));}
  if(J[0]<-.01&&J[1]<-.01&&J[2]<-.01)r.neg++;if(J[0]>.01&&J[1]>.01&&J[2]>.01)r.pos++;if(m<0)r.an-=m*k/2;else r.ap+=m*k/2;}
 int last=(hi-lo)/H+1;double pen=0;
 for(int d=0;d<=last;d++){double th=atan2(Sn,C)*d,c=cos(th),sn=sin(th);for(int i=0;i<F;i++){array<V,3>A;V l{9e9,9e9,9e9},u{-9e9,-9e9,-9e9};for(int j=0;j<3;j++){V p=f0[i][j];A[j]={c*p[0]-sn*p[1],sn*p[0]+c*p[1],p[2]+H*d};for(int k=0;k<3;k++){l[k]=min(l[k],A[j][k]);u[k]=max(u[k],A[j][k]);}}
  for(int j=0;j<(d?F:i);j++){auto&B=f0[j];bool sep=false;for(int k=0;k<3&&!sep;k++){double x=min({B[0][k],B[1][k],B[2][k]}),y=max({B[0][k],B[1][k],B[2][k]});sep=x>u[k]+margin||y<l[k]-margin;}if(sep)continue;
   int sa=0,sb=0,ns=0;for(int x=0;x<3;x++)for(int y=0;y<3;y++)if(fac[i].t[x]==fac[j].t[y]&&fac[i].s[x]+d==fac[j].s[y]){sa|=1<<x;sb|=1<<y;ns++;}
   bool hit=false;if(ns==2){int x=(sa^7)>>1,y=(sb^7)>>1;V z=A[x]-B[y];hit=dot(z,z)<.0016;}
   else{for(int x=0;x<3&&!hit;x++){int y=(x+1)%3;if(!((sa>>x|sa>>y)&1))hit=pierce(A[x],A[y],B[0],B[1],B[2],ns?1e-3:margin);if(!hit&&!((sb>>x|sb>>y)&1))hit=pierce(B[x],B[y],A[0],A[1],A[2],ns?1e-3:margin);}
    if(!hit&&!ns)for(int x=0;x<3&&!hit;x++)for(int y=0;y<3&&!hit;y++)hit=segd(A[x],A[(x+1)%3],B[y],B[(y+1)%3])<margin;}
   if(hit)r.cross++;}}}
 double nf=double(min(r.neg,r.pos))/r.outn,af=min(r.an,r.ap)/(r.an+r.ap+1e-12);
 r.e=r.cross*1.+viol*target;return r;}
static double ang(int v,const V&x){auto&p=par[v];V a=mv(X[p.t[0]],p.s[0]),b=mv(X[p.t[1]],p.s[1]),u=b-a;double L=dot(u,u);V z=fabs(u[2])<.9*sqrt(L)?V{0,0,1}:V{1,0,0};V e=cr(u,z);e=e*(1/sqrt(dot(e,e)));V f=cr(u,e)*(1/sqrt(L));V d=x-(a+b)*.5;return atan2(dot(d,f),dot(d,e));}
int main(int c,char**v){ifstream f(v[1]);f>>K>>N>>F;par.resize(N);fac.resize(F);for(auto&p:par){f>>p.d>>p.n;for(int i=0;i<p.n;i++)f>>p.t[i]>>p.s[i];}for(auto&q:fac){f>>q.out;for(int i=0;i<3;i++)f>>q.t[i]>>q.s[i];}
 {ifstream p(v[6]);int z;while(p>>z)want.push_back(z);want.resize(F);}ifstream y(v[2]);S s;y>>s.h;s.a.assign(N,0);s.g.assign(N,1);X.assign(N,V{});for(auto&x:X)for(double&q:x)y>>q;mt19937_64 g(atoi(v[3]));double secs=atof(v[4]);string out=v[5];double tg=c>7?atof(v[7]):3,h0=c>8?atof(v[8]):0;uniform_real_distribution<double>U(0,1);normal_distribution<double>G;
 H=s.h;C=-(1+2*H*H)/(2*(1-H*H));Sn=sqrt(1-C*C);for(int i=1;i<N;i++){auto&p=par[i];if(p.n==2)s.a[i]=ang(i,X[i]);else{V a=mv(X[p.t[0]],p.s[0]);s.g[i]=dot(X[i]-a,cr(mv(X[p.t[1]],p.s[1])-a,mv(X[p.t[2]],p.s[2])-a))>0?1:-1;}}
 auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};margin=.01*s.h;R r=eval(s,tg);if(0)fprintf(stderr,"%s start h %.4f clashes %d\n",v[2],s.h,r.cross);vector<double>mark={.45,.4,.35,.3,.25,.2,.18,.16,.14,.12,.1,.085,.07,.06,.05,.04,.03,.02,.014};
 if(h0>0)s.h=h0,margin=.01*h0,r=eval(s,tg);{S w=s;R q=r;double T=1.2;S best=w;double be=q.e;while(q.e>0&&el()<secs*.4){T=max(.12,T*.99995);S n=w;int i=1+int(U(g)*(N-1));if(par[i].n==3){if(U(g)<.3)n.g[i]=-n.g[i];}else{double z=U(g);n.a[i]+=(z<.4?.02:z<.7?.15:1.5)*G(g);if(U(g)<.4){int j=1+int(U(g)*(N-1));n.a[j]+=.05*G(g);}}R e=eval(n,tg);if(e.e<=q.e||U(g)<exp((q.e-e.e)/T)){w=n;q=e;if(q.e<be)be=q.e,best=w;}}
  if(q.e>0){r=eval(best,tg);printf("%s %s seed %s h %.3f pattern NOT reached: %d crossings, %d wrong corners\n",v[6],v[2],v[3],s.h,r.cross,wrong);return 0;}s=w;printf("%s %s seed %s h %.3f pattern reached at %.0f s\n",v[6],v[2],v[3],s.h,el());}
 const double DS=getenv("DS")?atof(getenv("DS")):.995;double last=s.h;bool first=true;while(el()<secs&&s.h>.0141){double nx=s.h*DS;for(double q:mark)if(q<s.h-1e-9&&q>nx-1e-9)nx=q;if(first)nx=s.h;S w=s;w.h=round(nx*1e5)/1e5;margin=.01*w.h;R q=eval(w,tg);double T=.22,t1=el();long k=0;while(q.e>0&&el()<secs){k++;T=max(.07,T*.9998);if(k%40000==0)T=.3;S n=w;int i=1+int(U(g)*(N-1));if(par[i].n==3){if(U(g)<.2)n.g[i]=-n.g[i];}else{double z=U(g);n.a[i]+=(z<.45?.01:z<.9?.06:.5)*G(g);if(U(g)<.4){int j=1+int(U(g)*(N-1));n.a[j]+=.03*G(g);}}R e=eval(n,tg);if(e.e<=q.e||U(g)<exp((q.e-e.e)/T)){w=n;q=e;}}
  if(q.e>0){printf("%s seed %s stuck below %.4f (clashes %d at %.4f)\n",v[2],v[3],s.h,q.cross,w.h);break;}s=w;r=eval(s,tg);last=s.h;first=false;bool mk=true;for(double z:mark)mk|=fabs(z-s.h)<1e-7;if(mk){ofstream z(out+".pos");z<<setprecision(17)<<s.h<<"\n";for(auto&x:X)z<<x[0]<<" "<<x[1]<<" "<<x[2]<<"\n";z.close();char b[99];snprintf(b,99,"%s.json",out.c_str());ofstream o(b);o<<"{\n \"rings\": "<<K<<",\n \"rise\": ["<<lround(s.h*1e5)<<", 100000],\n \"grid\": 100000000000000,\n \"choices\": [\n";for(int i=1;i<N;i++){if(par[i].n==3)o<<"  "<<s.g[i];else o<<"  ["<<llround(X[i][0]*1e14)<<", "<<llround(X[i][1]*1e14)<<", "<<llround(X[i][2]*1e14)<<"]";o<<(i<N-1?",\n":"\n");}o<<" ]\n}\n";}}
 printf("%s seed %s reached %.4f t=%.0f outer -%d +%d\n",v[2],v[3],last,el(),r.neg,r.pos);}
