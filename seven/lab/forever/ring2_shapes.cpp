// Random embedded two-ring sheets K: five faces at the corners of the middle triangle, seven at every other complete corner.
// Used by ring2_search.py:  g++ -O3 -march=native -o ring2_shapes ring2_shapes.cpp; ./ring2_shapes <seed> <seconds> <how many>
#include <bits/stdc++.h>
using namespace std; typedef double D; struct V{D x,y,z;}; 
V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} V operator*(D k,V a){return{k*a.x,k*a.y,k*a.z};} D dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} V cr(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} D nn(V a){return sqrt(dot(a,a));}
const int NV=2000;V p[NV]; mt19937_64 g; D U(D a,D b){return uniform_real_distribution<D>(a,b)(g);}
struct F{int a,b,c;}; struct Ed{int a,b;};
V turn(V o,V q,V x,D th){ V k=q-o,v=x-o,par=dot(k,v)*k,per=v-par; return o+par+cos(th)*per+sin(th)*cr(k,per);} // k is a unit
bool root(V o,V a,V b,int s,V&r){ V u=a-o,v=b-o; D c=dot(u,v); if(c>.9999999||c<-.4999999)return false; D k=.5/(1+c); V w=k*(u+v); D h2=1-dot(w,w); if(h2<=0)return false; V n=cr(u,v); r=o+w+(s*sqrt(h2)/nn(n))*n; return true; }
bool cut(int e0,int e1,const F&f){ V a=p[f.a],n=cr(p[f.b]-a,p[f.c]-a); D u=dot(p[e0]-a,n),v=dot(p[e1]-a,n); if(u*v>0)return false; V x=p[e0]+(u/(u-v))*(p[e1]-p[e0]); const int t[4]={f.a,f.b,f.c,f.a}; for(int i=0;i<3;i++)if(dot(cr(p[t[i+1]]-p[t[i]],x-p[t[i]]),n)<0)return false; return true; }
bool sh(int a,const F&f){return a==f.a||a==f.b||a==f.c;}
struct Mesh{ vector<F> f; vector<Ed> e; size_t nf=0,ne=0; void add(int a,int b,int c){f.push_back({a,b,c}); for(Ed q:{Ed{a,b},Ed{b,c},Ed{c,a}}){bool h=false;for(auto&r:e)h|=(r.a==q.a&&r.b==q.b)||(r.a==q.b&&r.b==q.a); if(!h)e.push_back(q);} }
  bool ok(){ for(size_t i=0;i<e.size();i++)for(size_t j=0;j<f.size();j++){ if(i<ne&&j<nf)continue; if(sh(e[i].a,f[j])||sh(e[i].b,f[j]))continue; if(cut(e[i].a,e[i].b,f[j]))return false; } return true; } };



// the sheet a pleat is a stack of: triangle 0,1,2 with five faces at each corner, seven at all others; two rings
enum{W0=3,E0=6,A0=9,B0=12,X0=15,Y0=18,Z0=21};
int main(int c,char**v){ g.seed(atoi(v[1])); D lim=atof(v[2]); int want=atoi(v[3]),got=0; auto T0=chrono::steady_clock::now(); auto el=[&]{return chrono::duration<D>(chrono::steady_clock::now()-T0).count();}; auto R=[]{return U(0,2*M_PI);}; auto sg=[]{return (g()&1)?1:-1;};
  // indices mod 3: i+2 = i-1, i-2 = i+1
  while(el()<lim&&got<want){ p[0]={0,0,0};p[1]={1,0,0};p[2]={.5,sqrt(.75),0}; Mesh m; m.add(0,1,2); bool ok=true; for(int i=0;i<3;i++){p[W0+i]=turn(p[i],p[(i+2)%3],p[(i+1)%3],R());m.add(i,(i+2)%3,W0+i);} for(int i=0;i<3&&ok;i++){ok=root(p[i],p[W0+i],p[W0+(i+1)%3],sg(),p[E0+i]);m.add(i,W0+i,E0+i);m.add(i,E0+i,W0+(i+1)%3);} if(!ok||!m.ok())continue; m.nf=m.f.size();m.ne=m.e.size();
    for(int rep=0;rep<40;rep++){ vector<Mesh> st{m}; int k=0,cnt[7]={0}; while(k<6){ if(++cnt[k]>200){cnt[k]=0;if(--k<0)break;st.pop_back();continue;} Mesh q=st.back(); int i=k%3; 
        if(k<3){ int e=E0+i; if(i==0){p[A0]=turn(p[e],p[W0+1],p[0],R());q.add(e,W0+1,A0);} else {/* a_i from w_(i-2)=w_(i+1): free as well */ p[A0+i]=turn(p[e],p[W0+(i+1)%3],p[i],R());q.add(e,W0+(i+1)%3,A0+i);} p[B0+i]=turn(p[e],p[W0+i],p[i],R()); p[X0+i]=turn(p[e],p[A0+i],p[W0+(i+1)%3],R()); if(!root(p[e],p[X0+i],p[B0+i],sg(),p[Y0+i]))continue; q.add(e,A0+i,X0+i);q.add(e,X0+i,Y0+i);q.add(e,Y0+i,B0+i);q.add(e,B0+i,W0+i); }
        else { int w=W0+i; if(!root(p[w],p[B0+i],p[A0+(i+2)%3],sg(),p[Z0+i])){ if(cnt[k]>4)cnt[k]=200; continue;} if(cnt[k]>6)cnt[k]=200; q.add(w,B0+i,Z0+i);q.add(w,Z0+i,A0+(i+2)%3); }
        if(!q.ok())continue; q.nf=q.f.size();q.ne=q.e.size(); st.push_back(q); k++; cnt[k]=0; }
      if(k==6){ got++; for(int j=0;j<24;j++)printf("%.15g %.15g %.15g ",p[j].x,p[j].y,p[j].z); puts(""); break; } } }
  fprintf(stderr,"%d in %.0fs, faces 31\n",got,el()); }
