// Enumerate root assignments as linear constraints in the 27 variable
// vectors. Treat periods and vertices uniformly. No time cutoff.
#include <array>
#include <vector>
#include <iostream>
#include <cassert>
#include <algorithm>
#include <cmath>
using namespace std;
using Vec=array<int,4>;
struct Eq { int a,b; vector<pair<int,int>> terms; };
Vec v[27],flat[27];
bool known[27];
Eq eqs[84];
vector<Vec> roots;
Vec offset(Vec x,int k,const Vec& y){
    for(int j=0;j<4;++j)x[j]+=k*y[j];
    return x;
}
int code(const Vec& x){
    int n=0,q=0;
    for(int t:x){n=3*n+t;q+=t*t;}
    return q==2 ? n : 0;
}
void visit(int n){
    bool seen[24][81]={};
    int count[27]={},choice=-1,score=0;
    Vec partial[27];
    int sign[27];
    for(const auto& e:eqs){
        int missing=0,which=-1,k=0;
        Vec sum{};
        for(auto [id,c]:e.terms){
            if(known[id]) sum=offset(sum,c,v[id]);
            else {++missing;which=id;k=c;}
        }
        if(missing==0){
            int r=code(sum);
            if(!r || seen[e.a][40+r] || seen[e.b][40-r])return;
            seen[e.a][40+r]=seen[e.b][40-r]=true;
        }else if(missing==1){
            partial[which]=sum;sign[which]=k;
            if(++count[which]>score){score=count[which];choice=which;}
        }
    }
    if(n==27){
        for(auto x:v)for(int t:x) cout<<t<<" ";
        cout<<"\n";
        return;
    }
    assert(choice>=0 && abs(sign[choice])==1);
    known[choice]=true;
    for(auto r:roots){
        Vec q=offset(r,-1,partial[choice]);
        bool ok=true;
        for(int j=0;j<4;++j){
            q[j]*=sign[choice];
            if(abs(q[j]-flat[choice][j])>(j==3?2:1))ok=false;
        }
        if(ok){v[choice]=q;visit(n+1);}
    }
    known[choice]=false;
}
int main(){
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
    for(int k=-1;k<=1;k++)for(int m=-1;m<=1;m++)
        if(code({i,j,k,m}))roots.push_back({i,j,k,m});
    assert(roots.size()==24);
    for(auto& x:flat)for(auto& t:x)cin>>t;
    for(auto& e:eqs){
        cin>>e.a>>e.b;
        e.terms={{e.a,-1},{e.b,1}};
        for(int i=0;i<3;++i){
            int c;cin>>c;assert(abs(c)<=1);
            if(c)e.terms.push_back({24+i,c});
        }
    }
    assert(cin);
    for(int i:{0,2,6}){known[i]=true;v[i]=flat[i];}
    visit(3);
}
