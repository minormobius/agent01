// SAMPLED near the folded limit shapes (each offset about RISE^0.5 to RISE^2; no descent). One star of seven unit triangles and its copies lifted by 3h, 6h, ...: which sign splits can stay clear?
// g++ -O3 -march=native -o one_star one_star.cpp; ./sample RISE MINORITY(-1: any) SEED SECONDS MODE [OUT]   MODE i: axis inside the triangle, d: two flaps at one corner, y: zigzag of five, x: two zigzags, w: two flaps at one corner on the far neighbours, p: control, v: vertical edge and a flap below, e: vertical edge, f: vertical face, r: any direction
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
static bool hit(V p,V q,const V*t){return pierce(p,q,t)>0;}
static long simple_=0;static bool clear_(const V*u){const V o{0,0,0};for(int i=0;i<7;i++){V t[3]={o,u[i],u[(i+1)%7]};for(int j=0;j<7;j++)if(j!=i&&j!=(i+1)%7&&(j+1)%7!=i&&hit(u[j],u[(j+1)%7],t))return false;}
 simple_++;
 for(int k=1;k<=K;k++)for(int i=0;i<7;i++)for(int s=-1;s<2;s+=2){V w{0,0,s*k*T};V h[3]={w,u[i]+w,u[(i+1)%7]+w};for(int j=0;j<7;j++)if(hit(u[j],u[(j+1)%7],h)||hit(o,u[j],h))return false;}return true;}
static int minority(const V*u,double&zmin){int p=0;zmin=9;for(int i=0;i<7;i++){double z=cr(u[i],u[(i+1)%7])[2];p+=z>0;zmin=min(zmin,fabs(z));}return min(p,7-p);}

static V unit(V a){return a*(1/sqrt(dot(a,a)));}
int main(int c,char**v){T=3*atof(v[1]);K=int(2/T)+1;int want=atoi(v[2]);mt19937_64 g(atoi(v[3]));double secs=atof(v[4]);char mode=v[5][0];uniform_real_distribution<double>W(0,1);normal_distribution<double>N;const double q=sqrt(3)/2;
 auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 const V A{0,0,1},B{q,0,.5},D=[&]{V d{.5/q*.5,0,.5};d[0]=(.5-.25)/q;d[1]=sqrt(1-d[0]*d[0]-.25);return d;}();   // u3, u2, u6: a regular tetrahedron corner
 auto round60=[&](V a,V r,double t){V b=unit(r-a*dot(r,a)),o=cr(a,b);return a*.5+(b*cos(t)+o*sin(t))*q;};
 long n=0,ok=0,tries=0;double best=9;V bu[7],u[7];map<string,int> pat;
 while(el()<secs){tries++;auto S=[&]{return pow(T,.5+1.5*W(g))*N(g);};char zm=strchr("dxyw",mode)?"ier"[(int)(3*W(g))]:mode;V z=zm=='i'?A*W(g)+B*W(g)+D*W(g):(zm=='e'||zm=='v')?(W(g)<.5?A:B):zm=='f'?unit(A*W(g)+B*W(g)):V{N(g),N(g),N(g)};z=unit(unit(z)+V{S(),S(),S()});if(W(g)<.5)z=z*-1.;
  V mir=D;if(W(g)<.5)mir[1]=-mir[1];double r=W(g);V u1=r<.35?A:r<.5?mir:round60(B,A,2*M_PI*W(g));r=W(g);V u4=r<.35?B:r<.5?mir:round60(A,B,2*M_PI*W(g));
  if(mode=='v'){u1=round60(B,A,M_PI);u4=W(g)<.5?B:mir;if(W(g)<.3)u4=round60(A,B,2*M_PI*W(g));}
  V t[7]={B,u1,B,A,u4,A,mir};
  if(mode=='d'){V x=W(g)<.35?A:W(g)<.5?mir:round60(B,A,2*M_PI*W(g)),y=W(g)<.35?A:W(g)<.5?mir:round60(B,A,2*M_PI*W(g));V q7[7]={B,x,B,y,B,A,mir};copy(q7,q7+7,t);}   // two flaps at one corner
  if(mode=='y'){V q7[7]={B,A,B,A,B,A,mir};copy(q7,q7+7,t);}     // five faces in one zigzag
  if(mode=='x'){V q7[7]={A,B,A,B,mir,B,mir};copy(q7,q7+7,t);}   // two zigzags of three on neighbouring faces
  if(mode=='w'){V q7[7]={B,A,B,mir,B,A,mir};copy(q7,q7+7,t);}   // two flaps at one corner, each on the far neighbour
  if(mode=='p'){ // control: a five-triangle star, with one face replaced by a zigzag of three
   V p[5];double h=(2*W(g)-1)*.3;for(;;){V a0=unit(V{1,0,h+.3*N(g)});V b0=round60(a0,z,2*M_PI*W(g)),c0=round60(b0,a0,2*M_PI*W(g)),d0=round60(c0,b0,2*M_PI*W(g));double gg=dot(d0,a0);if(gg<-.45||gg>.95)continue;V zz=cr(d0,a0);double al=.5/(1+gg),k2=(1-2*al*al*(1+gg))/dot(zz,zz);if(k2<0)continue;p[0]=a0;p[1]=b0;p[2]=c0;p[3]=d0;p[4]=(d0+a0)*al+zz*((W(g)<.5?1:-1)*sqrt(k2));z=unit(V{N(g),N(g),N(g)});int up=0;for(int i=0;i<5;i++)up+=dot(cr(p[i],p[(i+1)%5]),z)>0;if(up==5)break;}
   V q7[7]={p[0],p[1],p[0],p[1],p[2],p[3],p[4]};copy(q7,q7+7,t);}
V ex=unit(t[0]-z*dot(t[0],z)),ey=cr(z,ex);for(auto&p:t)p={dot(p,ex),dot(p,ey),dot(p,z)};
  C x;x.a[0]=atan2(t[0][0],t[0][2]);{V n0{0,1,0},m=cr(n0,t[0]);V d=(t[1]-t[0]*.5)*(1/q);x.a[1]=atan2(dot(d,n0),dot(d,m));}
  for(int i=2;i<6;i++){V b=(t[i-2]-t[i-1]*.5)*(1/q),o=cr(t[i-1],b);x.a[i]=atan2(dot(t[i],o),dot(t[i],b));}
  for(double&y:x.a)y+=S();x.g=1;double z0;V w[7];double d1=9,d2=9;if(link(x,w)){V e=w[6]-t[6];d1=dot(e,e);}x.g=-1;if(link(x,w)){V e=w[6]-t[6];d2=dot(e,e);}x.g=d1<d2?1:-1;
  if(!link(x,u)||(want>=0&&minority(u,z0)!=want))continue;n++;bool e=!clear_(u);if(!e){best=0;copy(u,u+7,bu);}
  if(e==0){ok++;int p=0;string s;for(int i=0;i<7;i++){s+=cr(u[i],u[(i+1)%7])[2]>0?'+':'-';}p=count(s.begin(),s.end(),'+');if(p<4)for(char&h:s)h=h=='+'?'-':'+';string b=s;for(int i=0;i<7;i++){rotate(s.begin(),s.begin()+1,s.end());b=min(b,s);}pat[b]++;}}
 printf("rise %.4f minority %d mode %c: %ld seeds, %ld simple, %ld clear",T/3,want,mode,n,simple_,ok);for(auto&p:pat)printf("  %s %d",p.first.c_str(),p.second);puts("");
 if(c>6&&best==0){ofstream o(v[6]);o<<setprecision(17);for(auto&p:bu)o<<p[0]<<" "<<p[1]<<" "<<p[2]<<"\n";}}
