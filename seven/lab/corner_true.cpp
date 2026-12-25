// Least value of the corner inequality over all velocities, for given heights and folds: an upper bound on the least value, found by a closed-chain search on a refined grid of spins. Written apart from corner_box.cpp.
//   g++ -O3 -march=native -fopenmp -o corner_true corner_true.cpp;  RULE=<rule file> ./corner_true <grid> [v] < lines "t0..t6 th0..th6"   v: also the seven speeds (a resting ray prints -2-tau, or -9 for no payment)
// in: lines t0..t6 th0..th6 ; out: least value, and with -v the speeds. RULE=file
#include <bits/stdc++.h>
using namespace std; typedef double D; D c[127]; const D hh=sqrt(.75),PI=acos(-1.);
D val(D,D,D);
D cost(D t,D th,D x,D y,D*G=0){ // x=r cos(al), y=r cos(be), al+be=pi-th
  if(fabs(t)<1e-6&&fabs(x)<1e-7&&fabs(y)<1e-7){ D b=1e9; for(int k=-20;k<=20;k++){D v=val(k/20.*1e-30,th,1e-30); if(v<b){b=v;if(G)*G=-2-k/20.;}} if(b>0){b=0; if(G)*G=-9;} return b; }
  D s=sin(th),q=cos(th),r2; if(fabs(s)<1e-7){ if(fabs(x*q+y)>1e-4*(1e-9+fabs(x)+fabs(y))) return 1e9; r2=x*x; /* any normal part is allowed */ D b=1e9; for(int k=0;k<=40;k++){D n=k?exp(-9+k*.45):0;D S=sin(1e-3);(void)S; D g=sqrt(t*t+x*x+n*n); D v=val(t,th,max(g,1e-200)); if(v<b){b=v;if(G)*G=g;}} return b; }
  D no=(y+x*q)/s, ni=(x+y*q)/s; D e=1e-9*(1+fabs(x)+fabs(y)); if(no<-e||ni<-e) return 1e9; r2=x*x+no*no; D g=sqrt(t*t+r2); if(G)*G=g; return val(t,th,max(g,1e-200)); }
D val(D t,D th,D g){ D ro=log(g),m=min(1.,g),ta=max(-1.,min(1.,t/m)),a=fabs(ta),sg=(ta>0)-(ta<0),ra=min(1.,fabs(t)*exp(-ro/2)),P=1,Q=0;
  Q-=sg*(c[0]*ra+c[1]*pow(ra,19./12)+c[2]*pow(ra,2.5)+c[3]*ra*ra*ra*ra+c[4]*a+c[5]*a*a*a);
  P+=c[6]*tanh(.5*ro)+c[10]*tanh(ro)+c[14]*tanh(3*ro)+(c[27]*a+c[28]*a*a)*tanh(.25*ro)+(c[29]*a+c[30]*a*a)*tanh(ro)+(c[31]*a+c[32]*a*a)*tanh(3*ro);
  D s1=1/cosh(ro),s2=1/cosh(ro/4); Q+=sg/PI*((c[36]+c[37]*s1+c[38]*s2)*a+(c[39]+c[40]*s1+c[41]*s2)*a*a); D K=P+th*Q; return min(K,pow(m,.25)*K); }
int main(int n,char**v){ ifstream f(getenv("RULE")); int i; D x; while(f>>i>>x)c[i]=x; int N=n>1?atoi(v[1]):160; bool verb=n>2; vector<array<D,14>> A; array<D,14> a; while(1){bool ok=true;for(auto&q:a)if(!(cin>>q)){ok=false;break;} if(!ok)break;A.push_back(a);} vector<string> out(A.size());
 #pragma omp parallel for schedule(dynamic)
 for(size_t k=0;k<A.size();k++){ D*t=&A[k][0],*th=t+7,m[7]; for(int j=0;j<7;j++)m[j]=(t[j]+t[(j+1)%7])/(4*hh); D best=1e9; vector<D> bz(7);
  vector<vector<D>> Z(7); for(int j=0;j<7;j++){ auto&z=Z[j]; for(int i=0;i<N;i++){D u=-1+2*(i+.5)/N; z.push_back(sinh(13*u)*.03);} for(D q:{0.,1e-3,-1e-3,.02,-.02})z.insert(z.end(),{-m[j]+q,m[j]+q}); }
  for(int round=0;round<9;round++){ { int j0=0; for(int j=1;j<7;j++)if(fabs(sin(th[j]))>fabs(sin(th[j0])))j0=j; auto base=Z; // nearly shut or flat folds: the spin after them follows from the one before (y + x cos th = sin th * normal part)
      auto dedup=[](vector<D>&z){sort(z.begin(),z.end());z.erase(unique(z.begin(),z.end()),z.end());};
      for(int k=1;k<7;k++){ int j=(j0+k)%7,p=(j+6)%7; D sn=sin(th[j]),q=cos(th[j]); if(fabs(sn)>.25)continue; vector<D> add; for(D zp:Z[p]){ D y=m[p]-zp; add.push_back(-y/q-m[j]); if(fabs(sn)>1e-7)for(D no:{.3,2.,20.})add.push_back((sn*no-y)/q-m[j]); } if(add.size()>400){vector<D> t; for(size_t i=0;i<add.size();i+=add.size()/400+1)t.push_back(add[i]); add=t;} Z[j].insert(Z[j].end(),add.begin(),add.end()); dedup(Z[j]); } }
   vector<vector<float>> M(7); for(int j=0;j<7;j++){ auto&p=Z[(j+6)%7],&z=Z[j]; M[j].resize(p.size()*z.size()); for(size_t a=0;a<p.size();a++)for(size_t b=0;b<z.size();b++)M[j][a*z.size()+b]=cost(t[j],th[j],m[j]+z[b],m[(j+6)%7]-p[a]); }
   // closed chain through z0: product M1..M6 then M0 
   size_t n0=Z[0].size(); vector<vector<int>> from(7); vector<float> cur=M[1]; for(int j=2;j<=7;j++){ int J=j%7; size_t nm=Z[j-1].size(),nz=Z[J].size(); vector<float> nx(n0*nz,1e9f); from[J].assign(n0*nz,0); for(size_t s=0;s<n0;s++)for(size_t q=0;q<nm;q++){ float w=cur[s*nm+q]; if(w>=1e8f)continue; float*r=&nx[s*nz],*mm=&M[J][q*nz]; int*fr=&from[J][s*nz]; for(size_t b=0;b<nz;b++){float y=w+mm[b]; if(y<r[b]){r[b]=y;fr[b]=q;}} } cur.swap(nx); }
   size_t bs=0; for(size_t s=0;s<n0;s++)if(cur[s*n0+s]<cur[bs*n0+bs])bs=s; vector<D> z(7); size_t q=bs; z[0]=Z[0][bs]; for(int j=7;j>=2;j--){int J=j%7; q=from[J][bs*Z[J].size()+q]; z[j-1]=Z[j-1][q];}
   D e=0; for(int j=0;j<7;j++)e+=cost(t[j],th[j],m[j]+z[j],m[(j+6)%7]-z[(j+6)%7]); if(e<best){best=e;bz=z;} if(best>1e8)break; 
   for(int j=0;j<7;j++){ D w=(fabs(bz[j])+.05)*.25*pow(.3,round); Z[j].clear(); for(int i=-14;i<=14;i++)Z[j].push_back(bz[j]+w*pow(fabs(i)/14.,1.5)*(i<0?-1:1)); Z[j].push_back(-m[j]);Z[j].push_back(m[j]); } }
  char b[600]; int l=sprintf(b,"%.12f",best>1e8?1e9:best+sqrt(5)-7); if(verb)for(int j=0;j<7;j++){D g=0;cost(t[j],th[j],m[j]+bz[j],m[(j+6)%7]-bz[(j+6)%7],&g);l+=sprintf(b+l," %.15g",g);} out[k]=b; }
 for(auto&s:out)puts(s.c_str()); }
