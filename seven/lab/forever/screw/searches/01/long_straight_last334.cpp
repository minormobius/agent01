// The two changed sites are old vertices. Parameterize i about t--c
// from v, then recover j as a sphere root about c, g and i.
#include "long_straight_refine.hpp"

int i,j,t,g,c,v,leaves,hits;
vector<Case> first, both, bridge;
Cache cache;
struct Rule { Arc x; int s; };
vector<Rule> allow;

bool visit(Arc x,int depth){
    // On the positive chart at zero, i would coincide with the
    // distinct old vertex v. The same cancellation as for a tip is valid.
    tip(i,{t,c,v},x);
    if(cache.hit(first)){++hits;++leaves;return true;}
    for(int s:{-1,1}){
        bool accept=false;
        for(auto [y,d]:allow)
            if(d==s&&x.d==y.d&&y.l<=x.l&&x.h<=y.h)accept=true;
        if(accept)continue;
        int z=root(j,c,p[g]-p[c],p[i]-p[c],s);
        if(z<0||(z&&cache.hit(both)))continue;
        if(depth>=24)return false;
        return visit(child(x,false),depth+1)&&visit(child(x,true),depth+1);
    }
    ++leaves;
    return true;
}

// Recheck the entire positive strip at 560 with only the first
// bridge of 333 added. No position for 561 is needed here.
int visits;
bool cut(Arc y,int depth){
    ++visits;
    tip(617,{333,429,187},y);
    if(cache.hit(bridge))return true;
    return depth&&cut(child(y,false),depth-1)&&cut(child(y,true),depth-1);
}

int main(){
    int prec;
    cin>>prec>>i>>j>>t>>g>>c>>v;
    assert(cin&&prec==bits);
    for(int k:{i,j,t,g,c,v})assert(k>=0&&k<617);
    for(int k=0;k<617;k++)for(B *q:{&p[k].x,&p[k].y,&p[k].z}){
        Z l,h;cin>>l>>h;assert(cin);*q=B(l,h);
    }
    read_rows(first);read_rows(both);
    if(i==560)read_rows(bridge);
    cache.setup();
    int count;cin>>count;assert(cin&&count>0);
    while(count--){
        int d,u,a,b,s;
        cin>>d>>u>>a>>b>>s;
        assert(cin&&(d==1||d==-1)&&(u==1||u==-1)&&(s==1||s==-1));
        assert(0<=a&&a<b&&b<=1000);
        // Inward rounding because these intervals are allowed conclusions.
        Z l=(a*S+999)/1000,h=b*S/1000;
        if(i==560&&d==1)assert(u==1&&a>=712&&b<=716);
        allow.push_back({u==1?Arc{d,l,h}:Arc{d,-h,-l},s});
    }
    cin>>ws;assert(cin.eof());
    for(int d:{1,-1})for(Arc x:{Arc{d,-S,0},Arc{d,0,S}})
        if(!visit(x,0))return 1;
    if(i==560){
        assert(t==334&&c==186&&v==187);
        tip(560,{t,c,v},{1,712*S/1000,(716*S+999)/1000});
        for(int d:{-1,1})for(Arc y:{Arc{d,-S,0},Arc{d,0,S}})
            if(!cut(y,20))return 1;
        cout<<"positive 560 against 333--429 visits "<<visits<<endl;
    }
    cout<<"turn "<<i<<" leaves "<<leaves<<" first hits "<<hits<<endl;
}
