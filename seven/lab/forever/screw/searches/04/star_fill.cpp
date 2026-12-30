// Sample fillings of one open star on a frozen screw strip; find sets of fillings usable in ANY order.
// ./star_fill IN SECONDS MARGIN SEED [OUT]
#include <bits/stdc++.h>
using namespace std; typedef array<double,3> V;
static V operator+(V a,V b){return{a[0]+b[0],a[1]+b[1],a[2]+b[2]};} static V operator-(V a,V b){return{a[0]-b[0],a[1]-b[1],a[2]-b[2]};}
static V operator*(V a,double r){return{a[0]*r,a[1]*r,a[2]*r};} static double dot(V a,V b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
static V cr(V a,V b){return{a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};}
static bool pierce(V p,V q,const V*A,double m){V n=cr(A[1]-A[0],A[2]-A[0]);n=n*(1/sqrt(dot(n,n)));double u=dot(p-A[0],n),v=dot(q-A[0],n);if((u>m&&v>m)||(u<-m&&v<-m))return false;
 if(fabs(u-v)<1e-12)return true;double t=min(1.,max(0.,u/(u-v)));V x=p+(q-p)*t;for(int i=0;i<3;i++)if(dot(cr(A[(i+1)%3]-A[i],x-A[i]),n)<-m)return false;return true;}
static double segd(V p,V q,V r,V s){V d1=q-p,d2=s-r,w=p-r;double a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,w),c=dot(d1,w),b=dot(d1,d2),D=a*e-b*b,s1=D>1e-12?min(1.,max(0.,(b*f-c*e)/D)):0,t=(b*s1+f)/e;if(t<0){t=0;s1=min(1.,max(0.,-c/a));}else if(t>1){t=1;s1=min(1.,max(0.,(b-c)/a));}V z=w+d1*s1-d2*t;return sqrt(dot(z,z));}
struct T{V p[3];int t[3],s[3];V l,u;void box(){l={9,9,1e9};u={-9,-9,-1e9};for(auto&x:p)for(int k=0;k<3;k++)l[k]=min(l[k],x[k]),u[k]=max(u[k],x[k]);}};
double M,H,th;V mv(V p,int k){double c=cos(th*k),s=sin(th*k);return{c*p[0]-s*p[1],s*p[0]+c*p[1],p[2]+H*k};}
T sh(const T&a,int k){T b=a;for(int i=0;i<3;i++)b.p[i]=mv(a.p[i],k),b.s[i]+=k;b.box();return b;}
bool hit(const T&A,const T&B){for(int k=0;k<3;k++)if(A.l[k]>B.u[k]+M||B.l[k]>A.u[k]+M)return false;int sa=0,sb=0,ns=0;for(int x=0;x<3;x++)for(int y=0;y<3;y++)if(A.t[x]==B.t[y]&&A.s[x]==B.s[y])sa|=1<<x,sb|=1<<y,ns++;
 if(ns==3)return false;double m=ns?min(M,1e-4):M;if(ns==2){V z=A.p[(sa^7)>>1]-B.p[(sb^7)>>1];return dot(z,z)<4*M*M;}
 for(int x=0;x<3;x++){int y=(x+1)%3;if(!((sa>>x|sa>>y)&1)&&pierce(A.p[x],A.p[y],B.p,m))return true;if(!((sb>>x|sb>>y)&1)&&pierce(B.p[x],B.p[y],A.p,m))return true;}
 if(!ns)for(int x=0;x<3;x++)for(int y=0;y<3;y++)if(segd(A.p[x],A.p[(x+1)%3],B.p[y],B.p[(y+1)%3])<M)return true;return false;}
struct N{int t,n,p[3],s[3];};
int main(int c,char**a){ifstream f(a[1]);double secs=atof(a[2]);M=atof(a[3]);mt19937_64 g(atoi(a[4]));uniform_real_distribution<double>U(0,1);int nt,nx,n0,nn,n1,v0;f>>H>>nt>>nx>>n0>>nn>>n1>>v0;double C=-(1+2*H*H)/(2*(1-H*H));th=acos(C);double w=(th-2*M_PI/3)/H;
 vector<V>X(nt);for(int i=0;i<nx;i++){int t;f>>t;for(double&x:X[t])f>>x;}vector<T>F0(n0),F1(n1);auto rd=[&](T&q){for(int j=0;j<3;j++)f>>q.t[j]>>q.s[j];};for(auto&q:F0){rd(q);for(int j=0;j<3;j++)q.p[j]=mv(X[q.t[j]],q.s[j]);q.box();}
 vector<N>P(nn);for(auto&p:P){f>>p.t>>p.n;for(int j=0;j<p.n;j++)f>>p.p[j]>>p.s[j];}for(auto&q:F1)rd(q);
 double lo=1e9,hi=-1e9;for(auto&q:F0)lo=min(lo,q.l[2]),hi=max(hi,q.u[2]);
 // frame neighbours within reach: hashed on a grid of 0.5
 V ctr=X[v0];vector<T>nb;int D=(hi-lo+3)/H+2;for(int d=-D;d<=D;d++)for(auto&q:F0){T b=sh(q,d);bool far=false;for(int k=0;k<3;k++)if(b.l[k]>ctr[k]+2.1||b.u[k]<ctr[k]-2.1)far=true;if(!far)nb.push_back(b);}
 auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 struct Fill{vector<V>x;vector<T>q;vector<int>J;vector<int>g;};vector<Fill>ok;long tried=0,geo=0,fr=0;vector<char>fd;
 while(el()<secs&&ok.size()<1500){tried++;Fill z;bool bad=false;for(auto&p:P){V A=mv(X[p.p[0]],p.s[0]),B=mv(X[p.p[1]],p.s[1]),u=B-A;double L=dot(u,u);V y;if(p.n==2){if(L>3.99||L<.001){bad=true;break;}V e=cr(u,fabs(u[2])<.9*sqrt(L)?V{0,0,1}:V{1,0,0});e=e*(1/sqrt(dot(e,e)));V k=cr(u,e)*(1/sqrt(L));double r=2*M_PI*U(g);y=(A+B)*.5+(e*cos(r)+k*sin(r))*sqrt(1-L/4);}
   else{V q=mv(X[p.p[2]],p.s[2])-A,n=cr(u,q);double zz=dot(n,n);if(zz<1e-5){bad=true;break;}V m=(cr(q,n)*L+cr(n,u)*dot(q,q))*(1/(2*zz));double r=1-dot(m,m);if(r<1e-4){bad=true;break;}int s=U(g)<.5?-1:1;z.g.push_back(s);y=A+m+n*(s*sqrt(r/zz));}
   X[p.t]=y;z.x.push_back(y);
   // reject as soon as a finished face hits the frame
   for(auto q:F1){int mx=max({q.t[0],q.t[1],q.t[2]});if(mx!=p.t)continue;for(int j=0;j<3;j++)q.p[j]=mv(X[q.t[j]],q.s[j]);q.box();for(auto&b:nb)if(hit(q,b)){bad=true;break;}if(bad)break;}
   if(bad)break;}
  if(bad)continue;geo++;for(auto q:F1){for(int j=0;j<3;j++)q.p[j]=mv(X[q.t[j]],q.s[j]);q.box();V n=cr(q.p[1]-q.p[0],q.p[2]-q.p[0]);double J=0;for(auto&y:q.p)J+=dot(n,V{-w*y[1],w*y[0],1});z.J.push_back(J>0?1:-1);z.q.push_back(q);}
  auto cmp=[&](const Fill&A,const Fill&B,bool self){int D=5/H;for(int d=self?0:-D;d<=D;d++){if(!self&&d==0)continue;for(auto&q:B.q){if(q.l[2]+H*d>9)break;T b=sh(q,d);for(auto&r:A.q){if(self&&d==0&&&q<=&r)continue;if(hit(r,b))return false;}}}return true;};
  if(!cmp(z,z,true))continue;ok.push_back(z);}
 auto dist=[&](const Fill&A,const Fill&B){double m=0;for(size_t i=0;i<A.x.size();i++){V z=A.x[i]-B.x[i];m=max(m,sqrt(dot(z,z)));}return m;};
 auto cross=[&](const Fill&A,const Fill&B){int D=5/H;for(int d=-D;d<=D;d++)if(d)for(auto&q:B.q){T b=sh(q,d);for(auto&r:A.q)if(hit(r,b))return false;}return true;};
 // farthest compatible pair, then a greedy clique with spacing .3
 double best=0;int bi=-1,bj=-1;double el0=el();int n=ok.size();long pairs=0,good=0;for(int k=0;k<60000&&n>1&&el()<el0+secs/2;k++){int i=g()%n,j=g()%n;if(i==j)continue;pairs++;bool cc=cross(ok[i],ok[j]);good+=cc;double d=dist(ok[i],ok[j]);if(cc&&d>best)best=d,bi=i,bj=j;}
 vector<int>cl;if(bi>=0){cl={bi,bj};for(int i=0;i<n&&el()<el0+secs;i++){bool y=true;for(int j:cl)if(dist(ok[i],ok[j])<.3||!cross(ok[i],ok[j])){y=false;break;}if(y)cl.push_back(i);}}
 auto sg=[&](const Fill&z){string s;for(int j:z.J)s+=j>0?'+':'-';return s;};
 printf("star %2d new verts %d faces %d: tried %ld clear-of-frame %ld usable %d; pairs any-order %ld/%ld, farthest %.3f %s %s, alphabet %zu\n",v0,nn,n1,tried,geo,n,good,pairs,best,bi<0?"":sg(ok[bi]).c_str(),bi<0?"":sg(ok[bj]).c_str(),cl.size());
 if(c>5&&bi>=0){ofstream o(a[5]);o<<setprecision(17)<<v0<<" "<<cl.size()<<" "<<nn<<"\n";for(int i:cl){int k=0;for(int j=0;j<nn;j++){if(P[j].n==3)o<<P[j].t<<" s "<<ok[i].g[k++]<<"\n";else o<<P[j].t<<" p "<<ok[i].x[j][0]<<" "<<ok[i].x[j][1]<<" "<<ok[i].x[j][2]<<"\n";}}}}
