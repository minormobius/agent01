// One free turn closes a two-vertex gap up to a choice of sphere root.
#include "long_straight_refine.hpp"

#include <string_view>

vector<Case> rows[2];
Cache cache;
bool paired, tight;
int t, a, b, c, leaves;

bool pierces(int stage){
    if(paired)return cache.hit(rows[stage]);
    for(auto &r: rows[stage]){
        int sign=0;
        bool ok=true;
        for(int j=0;j<5;j++){
            int x=r[j], v=orient(keys[abs(x)-1])*(x>0?1:-1);
            if(!v||(j!=0&&j!=2&&sign!=v)){ok=false;break;}
            sign=v;
        }
        if(ok)return true;
    }
    return false;
}

bool cover(Arc x,int depth){
    V u=tip(617,{t,a,c},x);
    if(tight)p[617]=refine(p[617],p[t],p[a],p[c],opposite(x));
    if(!pierces(0))for(int s:{1,-1}){
        int ok=root(629,t,u,p[b]-p[t],s);
        if(ok<0)break;
        if(ok){
            p[618]=tight ? refine(p[629],p[t],p[617],p[b],B(1)) : p[629];
            if(pierces(1))continue;
        }
        if(!depth)return false;
        return cover(child(x,false),depth-1)&&cover(child(x,true),depth-1);
    }
    ++leaves;
    return true;
}

int main(int argc,char** argv){
    paired=argc==2;
    tight=paired&&string_view(argv[1])=="--tight";
    assert(argc==1||tight||(paired&&string_view(argv[1])=="--paired"));
    int prec,n;
    cin>>prec>>n>>t>>a>>c>>b;
    assert(cin&&prec==bits&&0<n&&n<=617);
    for(int j:{t,a,b,c})assert(j>=0&&j<n);
    for(int i=0;i<n;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    for(int k:{0,1}){
        int count;cin>>count;assert(cin&&count>=0);
        for(int i=0;i<count;i++){
            Case r;
            for(int &z:r){cin>>z;assert(cin&&((0<=z&&z<n)||z==617||(k&&z==618)));}
            rows[k].push_back(terms(r));
        }
    }
    cin>>ws;assert(cin.eof());
    if(paired)cache.setup();
    for(int d:{1,-1})for(Arc x:{Arc{d,0,S},Arc{d,-S,0}})
        if(!cover(x,22))return 1;
    cout<<leaves<<endl;
}
