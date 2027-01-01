// For every fan at 233, exclude all 235 fans or all 378--479 bridges.
// The driver checks the input contacts separately for each stage.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> local233, cross378, local235, cross235;
vector<Arc> first233, second233, fan378, first235, second235;
int outer, inner, leaves, by235, by378;

// Negative means infeasible. Zero requires subdivision.
int root(int i,int t,V a,V b,int sign){
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S)return -1;
    if(q.h>=S-S/1000)return 0;
    q.l=max(q.l,-S/2);
    B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
    p[i]=p[t]+(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
    return 1;
}
bool bridge(Arc z,int depth){
    tip(623,{378,479,112},z);
    if(cache.hit(cross378))return true;
    return depth>0&&bridge(child(z,false),depth-1)&&bridge(child(z,true),depth-1);
}
bool blocked(Arc x,Arc y,int depth){
    assert(++inner<3000000);
    V a=tip(620,{235,591,115},x), b=tip(621,{235,588,116},y);
    for(int s:{1,-1}){
        int z=root(622,235,a,b,s);
        if(z<0)return true;
        if(z&&(cache.hit(local235)||cache.hit(cross235)))continue;
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return blocked(child(x,false),y,depth-1)&&blocked(child(x,true),y,depth-1);
        return blocked(x,child(y,false),depth-1)&&blocked(x,child(y,true),depth-1);
    }
    return true;
}
bool excludes235(){
    for(auto a:first235)for(auto b:second235)if(!blocked(a,b,23))return false;
    return true;
}
void visit(Arc x,Arc y,int depth=0){
    assert(++outer<50000);
    V a=tip(617,{233,386,109},x), b=tip(618,{233,553,110},y);
    for(int s:{1,-1}){
        int z=root(619,233,a,b,s);
        if(z<0)break;
        if(z&&cache.hit(local233))continue;
        if(z&&all_of(fan378.begin(),fan378.end(),[](Arc r){return bridge(r,12);})){
            ++by378;
            continue;
        }
        if(z&&excludes235()){++by235;continue;}
        assert(depth<32);
        for(bool h:{false,true}){
            if(x.h-x.l>y.h-y.l)visit(child(x,h),y,depth+1);
            else visit(x,child(y,h),depth+1);
        }
        return;
    }
    ++leaves;
}
int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    for(auto* rows:{&local233,&cross378,&local235,&cross235}){
        int n;cin>>n;assert(cin&&n>0&&n<500);
        for(int i=0;i<n;i++){
            Case c;for(int& x:c){cin>>x;assert(cin&&x>=0&&x<=623);}
            rows->push_back(terms(c));
        }
    }
    cache.setup();
    for(auto arcs:{&first233,&second233,&fan378,&first235,&second235}){
        int n;cin>>n;assert(cin&&n>0&&n<50);
        while(n--)arcs->push_back(read_arc());
    }
    string extra;assert(!(cin>>extra));
    for(auto a:first233)for(auto b:second233)visit(a,b);
    assert(size_t(2*leaves-outer)==first233.size()*second233.size());
    cout<<"233 leaves "<<leaves<<" 235 visits "<<inner
        <<" successful tests at 378 and 235 "<<by378<<" "<<by235<<endl;
}
