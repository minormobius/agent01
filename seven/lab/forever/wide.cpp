// Sheets K of any number of rings with threefold symmetry, built together with a one-sided motion (see pleats.md).
//   g++ -O3 -march=native -o wide wide.cpp; ./wide <seed> <seconds> <5 or 7 faces at the middle corners> <rings> <least margin> <file for the best>
//   ring3_shape.txt: ./wide 43 85 5 3 .03 ring3_shape.txt   (3 s). Then sheet_check.py and strict_check.py on it, and pleat_lift.py to build the pleat.
#include <bits/stdc++.h>
using namespace std; typedef double D; struct V{D x,y,z;}; 
V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} V operator*(D k,V a){return{k*a.x,k*a.y,k*a.z};} D dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} V cr(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} D nn(V a){return sqrt(dot(a,a));}
const int NV=6000;V p[NV]; mt19937_64 g; D U(D a,D b){return uniform_real_distribution<D>(a,b)(g);}
struct F{int a,b,c;}; struct Ed{int a,b;};
V turn(V o,V q,V x,D th){ V k=q-o,v=x-o,par=dot(k,v)*k,per=v-par; return o+par+cos(th)*per+sin(th)*cr(k,per);} // k is a unit
bool root(V o,V a,V b,int s,V&r){ V u=a-o,v=b-o; D c=dot(u,v); if(c>.9999999||c<-.4999999)return false; D k=.5/(1+c); V w=k*(u+v); D h2=1-dot(w,w); if(h2<=0)return false; V n=cr(u,v); r=o+w+(s*sqrt(h2)/nn(n))*n; return true; }
bool cut(int e0,int e1,const F&f){ V a=p[f.a],n=cr(p[f.b]-a,p[f.c]-a); D u=dot(p[e0]-a,n),v=dot(p[e1]-a,n); if(u*v>0)return false; V x=p[e0]+(u/(u-v))*(p[e1]-p[e0]); const int t[4]={f.a,f.b,f.c,f.a}; for(int i=0;i<3;i++)if(dot(cr(p[t[i+1]]-p[t[i]],x-p[t[i]]),n)<0)return false; return true; }
bool sh(int a,const F&f){return a==f.a||a==f.b||a==f.c;}
struct Mesh{ vector<F> f; vector<Ed> e; size_t nf=0,ne=0; void add(int a,int b,int c){f.push_back({a,b,c}); for(Ed q:{Ed{a,b},Ed{b,c},Ed{c,a}}){bool h=false;for(auto&r:e)h|=(r.a==q.a&&r.b==q.b)||(r.a==q.b&&r.b==q.a); if(!h)e.push_back(q);} }
  bool ok(){ for(size_t i=0;i<e.size();i++)for(size_t j=0;j<f.size();j++){ if(i<ne&&j<nf)continue; if(sh(e[i].a,f[j])||sh(e[i].b,f[j]))continue; if(cut(e[i].a,e[i].b,f[j]))return false; } return true; } };


// sheets with 3-fold symmetry about the middle triangle, together with a one-sided motion u. id = 3*orbit + rotation
V u[NV]; const D S3=sqrt(.75); V rot(V a,int r){ const D c=-.5,s=r==1?S3:-S3; return r==0?a:V{c*a.x-s*a.y,s*a.x+c*a.y,a.z}; }
struct Op{int kind,v,a,b,q,id;}; // kind 0: apex id on rim edge v->q ; 1: free fan point id after a at v ; 2: last fan point between a and b at v
int R1(int id){return id/3*3+(id%3+1)%3;} int Rk(int id,int k){while(k--)id=R1(id);return id;}
void setp(int id,V P,V U_){ int o=id/3*3,r=id%3; V b=rot(P,(3-r)%3),c=rot(U_,(3-r)%3); for(int k=0;k<3;k++){p[o+k]=rot(b,k);u[o+k]=rot(c,k);} }
vector<Op> ops; vector<int> ringend; vector<array<int,3>> fc[4000]; // faces made by each op (one image)
void plan(int c0,int rings){ int nx=1; vector<int> rim{0}; map<int,int> deg; deg[0]=1; // rim: one third, orbit ids with rotation
  auto nextof=[&](vector<int>&r,int k){return k+1<(int)r.size()?r[k+1]:R1(r[0]);};
  for(int ring=0;ring<rings;ring++){ int L=rim.size(); vector<int> ap(L),nr; map<int,int> nd; int first; 
    // apex of the edge before rim[0] is the rotated-back apex of the last edge
    int last=3*nx++; int before=Rk(last,2); { Op o{0,rim[L-1],-1,-1,nextof(rim,L-1),last}; ops.push_back(o); fc[ops.size()-1].push_back({o.q,o.v,last}); }
    int prev=before; for(int k=0;k<L;k++){ int v=rim[k],q=nextof(rim,k),b; if(k<L-1){ b=3*nx++; Op o{0,v,-1,-1,q,b}; ops.push_back(o); fc[ops.size()-1].push_back({q,v,b}); } else b=last;
      int n=(ring==0?c0:7)-deg[v/3]-2, a=prev; nr.push_back(prev); nd[prev/3]+=1; for(int j=0;j<n-1;j++){ int f=3*nx++; Op o{j<n-2?1:2,v,a,b,q,f}; ops.push_back(o); fc[ops.size()-1].push_back({v,a,f}); if(j==n-2)fc[ops.size()-1].push_back({v,f,b}); nd[a/3]++; nd[f/3]++; if(j==n-2){nd[f/3]++;nd[b/3]++;} nr.push_back(f); a=f; }
      if(n==1){fprintf(stderr,"n=1\n");exit(1);} prev=b; }
    // every apex has its own rim face: counted once per edge
    rim=nr; deg=nd; ringend.push_back(ops.size()); } 
}
V solve3(V a,V b,V c,D x,D y,D z){ V bc=cr(b,c),ca=cr(c,a),ab=cr(a,b); return (1/dot(a,bc))*(x*bc+y*ca+z*ab); }
// at corner x (complete or not): moving the star by u[x] must not carry one of its faces through another
bool slips(V w,V a,V b,V c){ D d=dot(a,cr(b,c)); if(fabs(d)<1e-12)return false; return dot(w,cr(b,c))/d>-1e-9&&dot(w,cr(c,a))/d>-1e-9&&dot(w,cr(a,b))/d>-1e-9; }
template<class M> bool clean(M&m,int x){ vector<array<V,2>> r; for(auto&t:m.f)if(sh(x,t)){ int a=t.a==x?t.b:t.a,b=t.c==x?t.b:t.c; r.push_back({p[a]-p[x],p[b]-p[x]}); } for(size_t i=0;i<r.size();i++)for(size_t j=0;j<r.size();j++)if(i!=j){ V A=r[i][0],B=r[i][1],C=-1.*r[j][0],E=-1.*r[j][1]; if(slips(u[x],A,B,C)||slips(u[x],A,B,E)||slips(u[x],A,C,E)||slips(u[x],B,C,E))return false; } return true; }
int main(int c,char**v){ g.seed(atoi(v[1])); D lim=atof(v[2]); int c0=atoi(v[3]),rings=atoi(v[4]); D mar=atof(v[5]); plan(c0,rings); int N=ops.size(); auto T0=chrono::steady_clock::now(); auto el=[&]{return chrono::duration<D>(chrono::steady_clock::now()-T0).count();};
  vector<long> reach(N+1,0); int best=0; long starts=0;
  while(el()<lim){ starts++; setp(0,{1/sqrt(3.),0,0},{0,0,1}); Mesh m; m.add(0,1,2); vector<Mesh> st{m}; vector<int> cnt(N+1,0); int k=0,top=0; long steps=0;
    while(el()<lim&&steps++<3000000){ if(k==N)break; if(++cnt[k]>(ops[k].kind==2?3:60)){ cnt[k]=0; if(k==0)break; k--; st.pop_back(); if(steps>200000&&top<=ringend[0])break; continue; }
      Op&o=ops[k]; V P,W; 
      if(o.kind<2){ int s=o.v,t=o.kind?o.a:o.q; V mid=.5*(p[s]+p[t]),e=p[t]-p[s],h=fabs(e.z)<.9?V{0,0,1}:V{1,0,0}; V f=cr(e,h); f=(1/nn(f))*f; V g2=cr(e,f); D th=U(0,2*M_PI); P=mid+(S3*cos(th))*f+(S3*sin(th))*g2; V d1=P-p[s],d2=P-p[t]; V n=o.kind?cr(p[t]-p[s],d1):cr(p[s]-p[t],P-p[t]); n=(1/nn(n))*n; if(dot(n,u[s])<mar||dot(n,u[t])<mar)continue; W=solve3(d1,d2,n,dot(d1,u[s]),dot(d2,u[t]),mar*exp(U(0,log(3/mar)))); }
      else { if(!root(p[o.v],p[o.a],p[o.b],cnt[k]==1?1:-1,P)){cnt[k]=3;continue;} if(cnt[k]>2)continue; V d1=P-p[o.v],d2=P-p[o.a],d3=P-p[o.b]; if(fabs(dot(d1,cr(d2,d3)))<.01)continue; W=solve3(d1,d2,d3,dot(d1,u[o.v]),dot(d2,u[o.a]),dot(d3,u[o.b])); if(nn(W)>5)continue; }
      setp(o.id,P,W); bool ok=true; for(auto&f:fc[k]){ V n=cr(p[f[1]]-p[f[0]],p[f[2]]-p[f[0]]); n=(1/S3/1.)*n; for(int j=0;j<3;j++)ok&=dot(n,u[f[j]])>mar; } if(!ok)continue;
      Mesh q=st.back(); for(auto&f:fc[k])for(int r=0;r<3;r++)q.add(Rk(f[0],r),Rk(f[1],r),Rk(f[2],r)); for(auto&f:fc[k])for(int j=0;j<3&&ok;j++)ok=clean(q,f[j]); if(!ok||!q.ok())continue; q.nf=q.f.size();q.ne=q.e.size(); st.push_back(q); k++; cnt[k]=0; top=max(top,k);
      if(k>best){best=k; FILE*f=fopen(v[6],"w"); vector<char> us(NV,0); for(auto&t:st.back().f)us[t.a]=us[t.b]=us[t.c]=1; for(int i=0;i<NV;i++)if(us[i])fprintf(f,"v %d %.17g %.17g %.17g\n",i,p[i].x,p[i].y,p[i].z); for(auto&t:st.back().f)fprintf(f,"f %d %d %d\n",t.a,t.b,t.c); for(int i=0;i<NV;i++)if(us[i])fprintf(f,"u %d %.17g %.17g %.17g\n",i,u[i].x,u[i].y,u[i].z); fclose(f);} }
    reach[top]++; if(top==N)break; }
  printf("centre %d margin %g: steps in all %d, rings end at",c0,mar,N); for(int e:ringend)printf(" %d",e); printf(" | starts %ld best %d, %.0fs | tops",starts,best,el()); for(int i=0;i<=N;i++)if(reach[i])printf(" %d:%ld",i,reach[i]); puts(""); }
