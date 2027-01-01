// Turn the center of a three-site path, then take all four combinations
// of sphere roots for the two ends. Discard only by a certified crossing
// or an impossible root. Angles in the conclusion are in thousandths.
#include "long_straight_refine.hpp"
#include <string_view>

int k,j,o,t,v,u,l,b;
Cache cache;
vector<Case> middle, firstRows, secondRows, both;
struct Range { int d,s,r,lo,hi; };
vector<Range> keep;
int leaves;

// Optional second cover. Hold the enclosure of the old motion fixed
// while checking the complete necessary turn of the 334--560 bridge.
vector<Case> bridge;
int visits,removed;
bool blocked(Arc x,int depth){
    if(++visits>1000000)return false;
    tip(617,{334,560,186},x);
    if(cache.hit(bridge))return true;
    return depth&&blocked(child(x,false),depth-1)&&blocked(child(x,true),depth-1);
}

bool cover(Arc x,int depth){
    V a=tip(k,{o,t,v},x);
    if(cache.hit(middle)){++leaves;return true;}
    for(int s:{1,-1}){
        int z=root(j,o,p[u]-p[o],a,s);
        if(z<0||(z&&cache.hit(firstRows)))continue;
        for(int r:{1,-1}){
            bool allowed=false;
            for(auto q:keep)
                if(x.d==q.d&&s==q.s&&r==q.r&&x.l*1000>=q.lo*S&&x.h*1000<=q.hi*S)
                    allowed=true;
            if(allowed)continue;
            int y=root(l,t,p[b]-p[t],p[k]-p[t],r);
            if(y<0||(y&&cache.hit(secondRows))||(z&&y&&cache.hit(both)))continue;
            if(z&&!bridge.empty()&&blocked({-1,680*S/1000,S},min(18,max(1,21-depth)))){
                ++removed;
                continue;
            }
            if(!depth){
                cerr<<k<<" unresolved "<<x.d<<" "<<s<<" "<<r<<" "<<double(x.l)/S<<endl;
                return false;
            }
            return cover(child(x,false),depth-1)&&cover(child(x,true),depth-1);
        }
    }
    ++leaves;
    return true;
}

int main(int argc,char** argv){
    assert(argc==1||(argc==2&&string_view(argv[1])=="--bridge"));
    int prec;
    cin>>prec>>k>>j>>o>>t>>v>>u>>l>>b;
    assert(cin&&prec==bits);
    for(int i:{k,j,o,t,v,u,l,b})assert(i>=0&&i<617);
    for(int i=0;i<617;i++)for(B *q:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*q=B(lo,hi);
    }
    for(auto *q:{&middle,&firstRows,&secondRows,&both})read_rows(*q);
    if(argc==2){
        assert(j==420&&o==219&&((k==325&&u==326)||(k==326&&u==325)));
        read_rows(bridge);
    }
    cache.setup();
    int n;
    cin>>n;assert(cin&&(n>0||(argc==2&&n==0)));
    while(n--){
        Range q;
        cin>>q.d>>q.s>>q.r>>q.lo>>q.hi;
        assert(cin&&-1000<=q.lo&&q.lo<q.hi&&q.hi<=1000);
        for(int a:{q.d,q.s,q.r})assert(a==1||a==-1);
        keep.push_back(q);
    }
    cin>>ws;assert(cin.eof());
    for(int d:{-1,1})for(Arc x:{Arc{d,-S,0},Arc{d,0,S}})
        if(!cover(x,22))return 1;
    if(argc==2)cout<<"blocked "<<removed<<" inner visits "<<visits<<endl;
    cout<<"turn "<<k<<" leaves "<<leaves<<endl;
}
