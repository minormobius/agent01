// One star of seven unit triangles and its copies lifted by 3h, 6h, ...: which sign splits can stay clear?
// g++ -O3 -march=native -o one_star one_star.cpp; ./one_star RISE MINORITY SEED SECONDS [OUT]
#include <bits/stdc++.h>
using namespace std;typedef array<double,3> V;
static V operator+(V a,V b){return{a[0]+b[0],a[1]+b[1],a[2]+b[2]};}static V operator-(V a,V b){return{a[0]-b[0],a[1]-b[1],a[2]-b[2]};}static V operator*(V a,double r){return{a[0]*r,a[1]*r,a[2]*r};}
static double dot(V a,V b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}static V cr(V a,V b){return{a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};}
static double det(V a,V b,V c,V d){return dot(cr(b-a,c-a),d-a);}
struct C{double a[6];int g;};double T;int K;
static bool link(const C&c,V*u){u[0]={sin(c.a[0]),0,cos(c.a[0])};V n={0,1,0},m=cr(n,u[0]);const double q=sqrt(3)/2;V d=m*cos(c.a[1])+n*sin(c.a[1]);u[1]=u[0]*.5+d*q;
 for(int i=2;i<6;i++){V b=(u[i-2]-u[i-1]*.5)*(1/q);V o=cr(u[i-1],b);u[i]=u[i-1]*.5+(b*cos(c.a[i])+o*sin(c.a[i]))*q;}
 double g=dot(u[5],u[0]);if(g<-.499999||g>.999)return false;V z=cr(u[5],u[0]);double al=.5/(1+g),k2=(1-2*al*al*(1+g))/dot(z,z);if(k2<0)return false;u[6]=(u[5]+u[0])*al+z*(c.g*sqrt(k2));return true;}
// deepest piercing: smallest of the five determinants, largest over all edge-face pairs
static double pierce(V p,V q,const V*t){double a=det(t[0],t[1],t[2],p),b=det(t[0],t[1],t[2],q);if(a*b>=0)return 0;double x=det(p,q,t[0],t[1]),y=det(p,q,t[1],t[2]),z=det(p,q,t[2],t[0]);if(!((x>0&&y>0&&z>0)||(x<0&&y<0&&z<0)))return 0;return min({fabs(a),fabs(b),fabs(x),fabs(y),fabs(z)});}
static double energy(const V*u,double stop){double m=0;const V o{0,0,0};for(int i=0;i<7&&m<stop;i++){V t[3]={o,u[i],u[(i+1)%7]};for(int j=0;j<7;j++)if(j!=i&&j!=(i+1)%7&&(j+1)%7!=i)m=max(m,pierce(u[j],u[(j+1)%7],t));for(int j=0;j<7;j++)if((j+1)%7==i||j==(i+1)%7){}
  for(int k=1;k<=K;k++)for(int s=-1;s<2;s+=2){V w{0,0,s*k*T};V h[3]={w,u[i]+w,u[(i+1)%7]+w};for(int j=0;j<7;j++){m=max(m,pierce(u[j],u[(j+1)%7],h));m=max(m,pierce(o,u[j],h));}}}return m;}
static int minority(const V*u,double&zmin){int p=0;zmin=9;for(int i=0;i<7;i++){double z=cr(u[i],u[(i+1)%7])[2];p+=z>0;zmin=min(zmin,fabs(z));}return min(p,7-p);}
int main(int c,char**v){T=3*atof(v[1]);K=int(2/T)+1;int want=atoi(v[2]);mt19937_64 g(atoi(v[3]));double secs=atof(v[4]);uniform_real_distribution<double>U(-M_PI,M_PI),W(0,1);normal_distribution<double>N;auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 long n=0,ok=0;double best=9,steep=9;V bu[7],u[7];vector<double> all;while(el()<secs){C x;for(double&y:x.a)y=U(g);x.g=W(g)<.5?1:-1;double z;if(!link(x,u)||minority(u,z)!=want)continue;n++;double e=energy(u,9),st=.4;int bad=0;for(int k=0;k<4000&&e>0&&st>1e-7;k++){C y=x;for(double&q:y.a)if(W(g)<.5)q+=st*N(g);if(W(g)<.02)y.g=-y.g;V w[7];if(!link(y,w)||minority(w,z)!=want){if(++bad>40)bad=0,st*=.6;continue;}double f=energy(w,e);if(f<e){e=f;x=y;copy(w,w+7,u);bad=0;st*=1.2;}else if(++bad>40)bad=0,st*=.6;}
  all.push_back(e);if(e==0){ok++;minority(u,z);steep=min(steep,z);}if(e<best){best=e;copy(u,u+7,bu);}}
 sort(all.begin(),all.end());printf("rise %.4f minority %d: %ld descents, %ld clear, shallowest crossing %.2g, 5%% %.2g",T/3,want,n,ok,best,n?all[n/20]:0.);if(ok)printf(", steepest |nz| in a clear star %.4f",steep/(sqrt(3)/2));puts("");
 if(c>5&&best==0){ofstream o(v[5]);o<<setprecision(17);for(auto&p:bu)o<<p[0]<<" "<<p[1]<<" "<<p[2]<<"\n";}}
