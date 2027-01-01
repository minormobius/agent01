// Project each surviving triple onto a turn and two signs using old faces only.
#include "long_straight_angles.hpp"
Cache cache;
vector<Case> oldrows;
vector<Arc> turns;
int k,j,o,t,v,u,l,b;
int outer,leaves;
// A wide bound returns zero and demands subdivision. A negative
// return indicates there is no feasible sphere root.
int root(int i,int t,V a,V b,int sign){
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S)return -1;
    if(q.h>=S-S/100000000||4*Big(S-q.h)<S-q.l)return 0;
    q.l=max(q.l,-S/2);
    B k=(B(2)+B(4)*q).root()*(B(1)-q).root().inv();
    p[i]=p[t]+(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
    return 1;
}

// Only the following subintervals and signs remain possible.
// Compare the entire closed interval against decimal bounds exactly.
bool keep(Arc x,int s,int r){
    if(x.d!=-1||r!=1)return false;
    Big a=Big(x.l)*10000,b=Big(x.h)*10000;
    if(k==233)return s==1&&a>=5320*S&&b<=5530*S;
    return s==-1&&((a>=-4003*S&&b<=-3996*S)||(a>=-3994*S&&b<=-2658*S));
}
void visit(Arc x,int depth=0){
    assert(++outer<500000);
    V a=Edge{o,t,v}.ray(x);p[k]=p[o]+a;
    for(int s:{1,-1})for(int r:{1,-1}){
        int z=root(j,o,a,p[u]-p[o],s);
        if(z<0)continue;
        int y=root(l,t,p[k]-p[t],p[b]-p[t],r);
        if(y<0)continue;
        if(z&&y&&cache.hit(oldrows))continue;
        if(z&&y&&keep(x,s,r))continue;
        assert(depth<21);
        visit(child(x,false),depth+1);visit(child(x,true),depth+1);return;
    }
    ++leaves;
}
int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    cin>>k>>j>>o>>t>>v>>u>>l>>b;
    assert(cin&&k>=0&&k<617&&j>=0&&j<617&&o>=0&&o<617&&t>=0&&t<617&&v>=0&&v<617&&u>=0&&u<617);
    assert((k==233||k==234)&&l>=0&&l<617&&b>=0&&b<617);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(oldrows);
    cache.setup();
    int n;cin>>n;assert(cin&&n>0&&n<50);
    while(n--)turns.push_back(read_arc());
    string extra;assert(!(cin>>extra));
    for(auto x:turns)visit(x);
    assert(size_t(2*leaves-outer)==turns.size());
    cout<<"turn "<<k<<" outer leaves "<<leaves<<endl;
}
