// corner_guard.cpp with more patience for tiny boxes (OUTWARD.md, "A box proof for the corner"). The bound is corner_box.cpp, included as it stands, and the cuts are those of corner_guard.cpp.
// For a box narrower than 1e-3 the bound refines its cells until it decides, or until a face has NFINE cells. That limit was 1500, and most of the last boxes ran into it while the bound was still rising.
// Here the limit is an argument. It only says when to stop trying, so any value is sound.
//   g++ -O3 -march=native -fno-math-errno -fno-trapping-math -ffinite-math-only -fno-signed-zeros -fopenmp -o corner_fine corner_fine.cpp
//   RULE=<rule file> ./corner_fine <S> <margin> <seconds> <in> <out> <maxdepth> [guard, 64] [cells, 6000] [rounds, 20]
#define main corner_box_main
#include "corner_box.cpp"
#undef main
#include <string>
static D GUARD=64;
static int pick(const Box&B){ D W=0; for(int j=0;j<J;j++)W=max(W,B.t[j].b-B.t[j].a); Rel r0; r0.n=0; const bool R0=rel(B,r0); bool in[J]={}; if(R0)for(int m=0;m<r0.n;m++)in[r0.j[m]]=true;
    auto size=[&](const Box&X,bool&ok){ I Th[J]; D s=0; ok=geom(X,Th); if(ok&&R0){ Rel r; r.n=0; if(rel(X,r)){ if(!tight(r,Th)){ok=false;return 0.;} s+=min(r.C.b-r.C.a,2.5); } } if(ok)for(int i=0;i<J;i++)s+=(in[i]?.1:1.)*min(Th[i].b-Th[i].a,2.5)+CW*(X.t[i].b-X.t[i].a); return s; };
    bool o,a,b; const D G=size(B,o); D bs=-INF; int k=-1; for(int j=0;j<J;j++){ if(B.t[j].b-B.t[j].a<W/GUARD)continue; Box X,Y; cut(B,j,X,Y); const D x=size(X,a),y=size(Y,b),s=a&&b?G-(x+y)/2:2*(G-x-y); if(k<0||s>bs){bs=s;k=j;} } return k; }
int main(int c,char**v){ if(c<7){puts("see the head of the file");return 1;} S=atof(v[1]);MARG=atof(v[2]); const D lim=atof(v[3]); MAXD=atoi(v[6]); if(c>7)GUARD=atof(v[7]); NFINE=c>8?atoi(v[8]):6000; ROUNDS=c>9?atoi(v[9]):20;
    { FILE*f=fopen(getenv("RULE")?getenv("RULE"):"rule.txt","r"); int k;D x; if(!f){puts("no rule file");return 1;} while(fscanf(f,"%d %lf",&k,&x)==2)A[k]=x; fclose(f); } init(); fine();
    const auto T0=chrono::steady_clock::now(); auto el=[&]{return chrono::duration<D>(chrono::steady_clock::now()-T0).count();};
    struct Item{string u;vector<Box> st,op;}; vector<Item> it; { ifstream f(v[4]); if(!f){puts("no list");return 1;} string l; while(getline(f,l)){ istringstream z(l); Item i; Box B; z>>i.u>>B.d; for(int j=0;j<J;j++)z>>B.t[j].a>>B.t[j].b; if(!z){puts("bad line");return 1;} i.st.push_back(B); it.push_back(i); } }
    auto save=[&]{ const string tmp=string(v[5])+".new"; FILE*f=fopen(tmp.c_str(),"w"); if(!f)return false; long m=0; for(auto&i:it)for(int e=0;e<2;e++)for(auto&B:e?i.op:i.st){ m++; fprintf(f,"%s%s %d",e?"O ":"",i.u.c_str(),B.d); for(int j=0;j<J;j++)fprintf(f," %.17g %.17g",B.t[j].a,B.t[j].b); fputs("\n",f); } bool ok=fprintf(f,"END in %zu left %ld\n",it.size(),m)>0; ok=!fclose(f)&&ok; return ok&&!rename(tmp.c_str(),v[5]); };
    long visits=0,open=0; int deep=0; D saved=0; for(D slice=5;el()<lim;slice*=2){ bool any=false; for(auto&i:it){ if(i.st.empty())continue; any=true; const D a=el(); while(!i.st.empty()&&el()-a<slice&&el()<lim){
        const Box B=i.st.back(); i.st.pop_back(); const Out o=eval(B); visits++; deep=max(deep,B.d); if(o.state!=2)continue; if(B.d>=MAXD){i.op.push_back(B);open++;continue;} Box L,U; cut(B,pick(B),L,U); i.st.push_back(U); i.st.push_back(L); } // a box goes only when it is proved or empty, or its two halves take its place
        if(el()-saved>300){ if(!save()){puts("could not write");return 1;} saved=el(); } if(el()>=lim)break; } if(!any)break; }
    if(!save()){puts("could not write what is left");return 1;} long left=0,fin=0; for(auto&i:it){left+=i.st.size()+i.op.size();fin+=i.st.empty()&&i.op.empty();}
    printf("WORK in %zu finished %ld left %ld open %ld visits %ld deepest %d, %.0fs\n",it.size(),fin,left,open,visits,deep,el()); return 0; }
