// Long pleats: a strip of n triangles folded onto one, every inner corner complete. Corner i copies corner i-3 with a small shift.
//   g++ -O3 -march=native -o pleat pleat.cpp; ./pleat <seed> <seconds> <opening> <n> <file for the result>      pleat60.txt came from seed 3, opening .0001, n 60
// Can a nearly shut accordion be surrounded? O with faces OAB, OBC, OCD, |A-C| and |B-D| about eps; complete O, B, C, A, D in turn by random sampling, embedded at every stage.
#include <bits/stdc++.h>
using namespace std; typedef double D; struct V{D x,y,z;}; 
V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} V operator*(D k,V a){return{k*a.x,k*a.y,k*a.z};} D dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} V cr(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} D nn(V a){return sqrt(dot(a,a));}
const int NV=700;V p[NV]; mt19937_64 g; D U(D a,D b){return uniform_real_distribution<D>(a,b)(g);}
struct F{int a,b,c;}; struct Ed{int a,b;};
V turn(V o,V q,V x,D th){ V k=q-o,v=x-o,par=dot(k,v)*k,per=v-par; return o+par+cos(th)*per+sin(th)*cr(k,per);} // k is a unit
bool root(V o,V a,V b,int s,V&r){ V u=a-o,v=b-o; D c=dot(u,v); if(c>.9999999||c<-.4999999)return false; D k=.5/(1+c); V w=k*(u+v); D h2=1-dot(w,w); if(h2<=0)return false; V n=cr(u,v); r=o+w+(s*sqrt(h2)/nn(n))*n; return true; }
bool cut(int e0,int e1,const F&f){ V a=p[f.a],n=cr(p[f.b]-a,p[f.c]-a); D u=dot(p[e0]-a,n),v=dot(p[e1]-a,n); if(u*v>0)return false; V x=p[e0]+(u/(u-v))*(p[e1]-p[e0]); const int t[4]={f.a,f.b,f.c,f.a}; for(int i=0;i<3;i++)if(dot(cr(p[t[i+1]]-p[t[i]],x-p[t[i]]),n)<0)return false; return true; }
bool sh(int a,const F&f){return a==f.a||a==f.b||a==f.c;}
struct Mesh{ vector<F> f; vector<Ed> e; size_t nf=0,ne=0; void add(int a,int b,int c){f.push_back({a,b,c}); for(Ed q:{Ed{a,b},Ed{b,c},Ed{c,a}}){bool h=false;for(auto&r:e)h|=(r.a==q.a&&r.b==q.b)||(r.a==q.b&&r.b==q.a); if(!h)e.push_back(q);} }
  bool ok(){ for(size_t i=0;i<e.size();i++)for(size_t j=0;j<f.size();j++){ if(i<ne&&j<nf)continue; if(sh(e[i].a,f[j])||sh(e[i].b,f[j]))continue; if(cut(e[i].a,e[i].b,f[j]))return false; } return true; } };

int main(int c,char**v){ g.seed(atoi(v[1])); D lim=atof(v[2]),eps=atof(v[3]); const int n=atoi(v[4]); auto T0=chrono::steady_clock::now(); auto el=[&]{return chrono::duration<D>(chrono::steady_clock::now()-T0).count();};
  auto X=[](int i){return i;}; auto Wv=[](int i){return 200+i;}; auto Ev=[](int i){return 400+i;}; int best=0; map<int,int> hist; long tries=0;
  while(el()<lim){ tries++; p[0]={0,0,0};p[1]={1,0,0};p[2]={.5,sqrt(.75),0}; Mesh m; m.add(0,1,2); for(int i=0;i<n-1;i++){ D d=eps*exp(U(-1,0)); V q=turn(p[i+1],p[i+2],p[i],d); if(q.z<p[i].z)q=turn(p[i+1],p[i+2],p[i],-d); p[i+3]=q; m.add(i+1,i+2,i+3); } if(!m.ok()){hist[-1]++;continue;} m.nf=m.f.size();m.ne=m.e.size();
    // corners 2 .. n-1 lie on four faces... each has v(i-2),v(i-1),v(i+1),v(i+2)
    p[Wv(0)]=turn(p[2],p[0],p[1],U(0,2*M_PI)); m.add(2,Wv(0),0); if(!m.ok())continue; m.nf=m.f.size();m.ne=m.e.size(); int i=2; vector<Mesh> st{m}; vector<int> cnt(n+2,0); int top=2; long steps=0;
    while(i<=n-1&&el()<lim&&steps++<60000){ if(i>=3&&st.size()==1+(size_t)(i-2)){} Mesh q=st.back(); if(++cnt[i]>300){ cnt[i]=0; if(i==2)break; st.pop_back(); i--; continue; }
      if(i==3){ // the other free side: the face on v1 v3
        p[Wv(1)]=turn(p[3],p[1],p[2],U(0,2*M_PI)); q.add(3,Wv(1),1); }
      { D th=U(0,2*M_PI); if(i>=5&&U(0,1)<.9){ V k=p[i+2]-p[i],x=p[i+1]-p[i],y=p[Wv(i-3)]-p[i]; x=x-dot(x,k)*k; y=y-dot(y,k)*k; th=atan2(dot(k,cr(x,y)),dot(x,y))+((g()&1)?1:-1)*eps*exp(U(-4,4)); } p[Wv(i)]=turn(p[i],p[i+2],p[i+1],th); } if(!root(p[i],p[Wv(i)],p[Wv(i-2)],(g()&1)?1:-1,p[Ev(i)]))continue; q.add(i,i+2,Wv(i));q.add(i,Wv(i),Ev(i));q.add(i,Ev(i),Wv(i-2)); if(!q.ok())continue; q.nf=q.f.size();q.ne=q.e.size(); st.push_back(q); i++; top=max(top,i); if(i<=n)cnt[i]=0; }
    hist[top-2]++; if(top-2>best){best=top-2; printf("%d corners complete on a pleat of %d (%zu faces), %.0fs\n",best,n,st.back().f.size(),el());fflush(stdout); if(best==n-2){ FILE*f=fopen(v[5],"w"); for(int k=0;k<NV;k++){bool u=false;for(auto&t:st.back().f)u|=sh(k,t); if(u)fprintf(f,"v %d %.15g %.15g %.15g\n",k,p[k].x,p[k].y,p[k].z);} for(auto&t:st.back().f)fprintf(f,"f %d %d %d\n",t.a,t.b,t.c); fclose(f); break; } } }
  printf("n %d eps %g tries %ld: ",n,eps,tries); for(auto&h:hist)printf("%d:%d ",h.first,h.second); puts(""); }
