// The lone-pleat claim with everything forgotten except what passes through one edge (lone.md, "Cutting the claim into small pieces"). A search, not a proof.
//   g++ -O3 -march=native -fopenmp -o decoupled decoupled.cpp;  RULE=../../sheets/corner_box.rule ./decoupled <seconds for the neighbour table> <seconds for the pleat corner> <flap test 0|1> [file for the table]
// Part 1. M(ta,g): least balance of a corner of degree seven when one of its edges has projection t = ta*min(1,g) and speed ratio g. All else is free.
// Part 2. Least value over a pleat corner of   its own balance + sum over its three outer neighbours of  min(1,g)^S * M / (corners of the pleat it touches: 2, 1, 2).
#include <bits/stdc++.h>
#include <omp.h>
using namespace std; typedef double D; D c[127]; const D S=.25,H=sqrt(.75),PI=acos(-1.),BASE=sqrt(5.)-7;
D worst(D t,D th,D g){ D ro=log(g),m=min(1.,g),ta=max(-1.,min(1.,t/m)),a=fabs(ta),sg=(ta>0)-(ta<0),ra=min(1.,fabs(t)*exp(-ro/2)),P=1,Q=0;
  Q-=sg*(c[0]*ra+c[1]*pow(ra,19./12)+c[2]*pow(ra,2.5)+c[3]*ra*ra*ra*ra+c[4]*a+c[5]*a*a*a);
  P+=c[6]*tanh(.5*ro)+c[10]*tanh(ro)+c[14]*tanh(3*ro)+(c[27]*a+c[28]*a*a)*tanh(.25*ro)+(c[29]*a+c[30]*a*a)*tanh(ro)+(c[31]*a+c[32]*a*a)*tanh(3*ro);
  D s1=1/cosh(ro),s2=1/cosh(ro/4); Q+=sg/PI*((c[36]+c[37]*s1+c[38]*s2)*a+(c[39]+c[40]*s1+c[41]*s2)*a*a); D K=P+th*Q; return min(K,pow(m,S)*K); }
struct Tab{ int n,m; vector<float> v; D operator()(D x,D y)const{ x*=n;y*=m; int i=min(n-1,max(0,(int)x)),j=min(m-1,max(0,(int)y)); D a=min(1.,max(0.,x-i)),b=min(1.,max(0.,y-j)); const float*p=&v[i*(m+1)+j]; return (1-a)*((1-b)*p[0]+b*p[1])+a*((1-b)*p[m+1]+b*p[m+2]); } };
const int MT=16,MG=24; const D LG=6; Tab M{MT,MG};
D tq(D a,D b){ return asin(max(-1.,min(1.,(b-a/2)/H/sqrt(max(1-a*a,1e-300))))); }
D disc(D a,D b){ return .75-a*a-b*b+a*b; }
D ph(D a,D b){ return atan2(sqrt(max(disc(a,b),0.)),.5-a*b); }
bool turn(D*t,int n,int fix,D T=2*PI){ // move the free heights until the faces close up round D
  for(int it=0;it<14;it++){ D s=-T; for(int j=0;j<n;j++)s+=ph(t[j],t[(j+1)%n]); if(fabs(s)<1e-10){ for(int j=0;j<n;j++)if(disc(t[j],t[(j+1)%n])<0)return false; return true; }
    D g[7],q=0; for(int j=fix;j<n;j++){ D x=t[j],e=1e-6,l=t[(j+n-1)%n],r=t[(j+1)%n]; g[j]=(ph(l,x+e)+ph(x+e,r)-ph(l,x-e)-ph(x-e,r))/(2*e); q+=g[j]*g[j]; } if(q<1e-9)return false; for(int j=fix;j<n;j++)t[j]=max(-1.,min(1.,t[j]-s*g[j]/q)); }
  return false; }
D fold(D*t,int n,int j){ return tq(t[j],t[(j+1)%n])+tq(t[j],t[(j+n-1)%n]); }
// Speed ratio at an edge from the spins of its two faces: x, y are the parts of the neighbour's velocity across the edge, in the plane of each face. Both normal parts must be >= 0.
D speed(D t,D th,D x,D y,D&bad){ D s=sin(th),q=cos(th); if(fabs(s)<1e-7){bad+=9;return 1;} D no=(y+x*q)/s,ni=(x+y*q)/s,e=1e-9; bad+=max(0.,-no-e)+max(0.,-ni-e); return max(1e-200,sqrt(t*t+x*x+no*no)); }
// t: heights, z: spins of the 7 faces (face j lies between edges j and j+1); the spin of face 0 is taken from g and an angle z[0]
D seven(D*t,D*z,D g,D&bad){ D m[7]; for(int j=0;j<7;j++)m[j]=(t[j]+t[(j+1)%7])/(4*H); D th=fold(t,7,0),r=sqrt(max(0.,g*g-t[0]*t[0])),lo=max(0.,-th),hi=min(PI,PI-th); // al+be = pi-th, both normal parts r sin >= 0
  D al=lo+z[0]*(hi-lo),x=r*cos(al),y=-r*cos(al+th);
  D Z[7]; Z[0]=x-m[0]; Z[6]=m[6]-y; for(int j=1;j<6;j++)Z[j]=z[j]; D s=BASE+worst(t[0],th,g); for(int j=1;j<7;j++){ D h=fold(t,7,j); s+=worst(t[j],h,speed(t[j],h,m[j]+Z[j],m[j-1]-Z[j-1],bad)); } return s; }
bool FL; bool flaps(D*t){ D v[5][3],f=0; for(int j=0;j<5;j++){ D r=sqrt(max(0.,1-t[j]*t[j])); v[j][0]=r*cos(f);v[j][1]=r*sin(f);v[j][2]=t[j]; f+=ph(t[j],t[(j+1)%5]); } D N[5][3]; for(int j=0;j<5;j++){ D*a=v[j],*b=v[(j+1)%5]; for(int k=0;k<3;k++)N[j][k]=a[(k+1)%3]*b[(k+2)%3]-a[(k+2)%3]*b[(k+1)%3]; } for(int j=0;j<4;j++)if(N[4][0]*N[j][0]+N[4][1]*N[j][1]+N[4][2]*N[j][2]<-1e-12)return false; return true; }
D pw(D g){ return pow(min(1.,g),S); }
D give(D t,D g,int j){ D h=1/g; D m=M((max(-1.,min(1.,-t/g/min(1.,h)))+1)/2,(log(h)+LG)/(2*LG)); return (j==2?1:.5)*pw(g)*max(0.,m); }
D five(D*t,D*z,D&bad,bool say=false){ D m[5]; for(int j=0;j<5;j++)m[j]=(t[j]+t[(j+1)%5])/(4*H); D s=BASE,own=BASE; string o; char b[200]; // p,w,e,w2,q ; face 4 is the central triangle
  for(int j=0;j<5;j++){ D h=fold(t,5,j),x=m[j]+z[j],y=m[(j+4)%5]-z[(j+4)%5],g=speed(t[j],h,x,y,bad); if(j==0||j==4){ D v=pw(g)+pw(hypot(t[j],j?x:y)); s+=v; own+=v; if(say){snprintf(b,200," | pleat edges %.2f",v);o+=b;} } else { D v=worst(t[j],h,g),w=give(t[j],g,j); s+=v+w; own+=v; if(say){snprintf(b,200," | outer: ratio %.2f, edge %.2f, gives %.2f",g,v,w);o+=b;} } }
  if(say)printf("  its own balance %.3f%s\n",own,o.c_str()); return s; }
template<class F> D descend(int n,D*t,int nt,int fix,D*z,int nz,int z0,mt19937_64&r,int steps,F f,D&viol){ uniform_real_distribution<D> U(-1,1); normal_distribution<D> Z; D bad=0,v=f(t,z,bad),y=v+3*bad; viol=bad; for(int it=0;it<steps;it++){ D fr=it/(D)steps,la=3*pow(300,min(1.,fr*1.5)),w=.6*pow(.0004,fr)*exp(3*(U(r)-1)); if(it%200==0)y=v+la*viol; D u[7],q[7]; memcpy(u,t,sizeof(D)*nt); memcpy(q,z,sizeof(D)*nz); D pr=U(r)*.4; if(U(r)<.4){ for(int j=fix;j<nt;j++)if(U(r)<pr)u[j]=max(-1.,min(1.,u[j]+w*Z(r))); if(!turn(u,nt,fix))continue; } for(int j=0;j<nz;j++)if(U(r)<pr){ if(j<z0)q[j]=max(0.,min(1.,q[j]+w*Z(r))); else q[j]+=w*(.1+fabs(q[j]))*2*Z(r); } bad=0; D nv=f(u,q,bad); if(!(nv+la*bad<v+la*viol))continue; v=nv;viol=bad; memcpy(t,u,sizeof(D)*nt); memcpy(z,q,sizeof(D)*nz); } return v; }
int main(int n,char**a){ ifstream f(getenv("RULE")); int i; D x; while(f>>i>>x)c[i]=x; D s1=atof(a[1]),s2=atof(a[2]); FL=n>3&&atoi(a[3]); int nc=(MT+1)*(MG+1); M.v.assign(nc,1e9); vector<int> tries(nc);
  #pragma omp parallel for schedule(dynamic)
  for(int q=0;q<nc;q++){ mt19937_64 r(q+1); uniform_real_distribution<D> U(-1,1); normal_distribution<D> Z; D ta=.999*(-1+2.*(q/(MG+1))/MT),g=exp(-LG+2*LG*(q%(MG+1))/MG),t1=ta*min(1.,g),end=omp_get_wtime()+s1*omp_get_max_threads()/nc,B=1e9; bool first=true;
    while(first||omp_get_wtime()<end){ first=false; D t[7],z[7]; bool ok=false; for(int k=0;k<20000&&!ok;k++){ t[0]=t1; for(int j=1;j<7;j++)t[j]=U(r); ok=turn(t,7,1); } if(!ok)break; z[0]=(U(r)+1)/2; for(int j=1;j<6;j++)z[j]=Z(r)*exp(2*U(r)); D bad; D y=descend(7,t,7,1,z,6,1,r,30000,[&](D*u,D*w,D&b){return seven(u,w,g,b);},bad); if(bad<1e-6){tries[q]++; if(y<B)B=y;} } M.v[q]=B; }
  int lo=min_element(M.v.begin(),M.v.end())-M.v.begin(); printf("neighbour table: %d points, least %.3f at ta %.2f ratio %.3g, unreached %d, good descents a point %d..\n",nc,M.v[lo],-1+2.*(lo/(MG+1))/MT,exp(-LG+2*LG*(lo%(MG+1))/MG),(int)count(tries.begin(),tries.end(),0),*min_element(tries.begin(),tries.end()));
  printf("        "); for(int j=0;j<=MG;j+=2)printf("%7.2g",exp(-LG+2*LG*j/MG)); puts(""); for(int i=0;i<=MT;i++){ printf("  %5.2f ",-1+2.*i/MT); for(int j=0;j<=MG;j+=2){float v=M.v[i*(MG+1)+j]; if(v>1e8)printf("      -");else printf("%7.2f",v);} puts(""); }
  if(n>4){ ofstream o(a[4]); o<<MT<<' '<<MG<<' '<<LG<<'\n'; for(float v:M.v)o<<v<<'\n'; }
  D B=1e9,bt[5]={0},bz[5]={0}; long cnt=0;
  #pragma omp parallel reduction(+:cnt)
  { mt19937_64 r(777+omp_get_thread_num()); uniform_real_distribution<D> U(-1,1); normal_distribution<D> Z; D end=omp_get_wtime()+s2; while(omp_get_wtime()<end){ D t[5],z[5]; bool ok=false; for(int k=0;k<100000&&!ok;k++){ for(int j=0;j<5;j++)t[j]=U(r); ok=turn(t,5,0)&&(!FL||flaps(t)); } if(!ok)continue; for(int j=0;j<5;j++)z[j]=Z(r)*exp(2*U(r)); D bad; D y=descend(5,t,5,0,z,5,0,r,30000,[&](D*u,D*w,D&b){ if(FL&&!flaps(u))b+=5; return five(u,w,b);},bad); if(bad>1e-6)continue; cnt++;
      #pragma omp critical
      if(y<B){B=y;memcpy(bt,t,sizeof bt);memcpy(bz,z,sizeof bz);} } }
  D bad=0; printf("pleat corner, flap test %d: %ld descents, least %.3f at heights p %.3f w %.3f e %.3f w2 %.3f q %.3f\n",FL,cnt,B,bt[0],bt[1],bt[2],bt[3],bt[4]); five(bt,bz,bad,true); }
