// First turn one old point, recover one or two wings, then cover the full
// two-angle fan at 233. The driver omits all positions being reconstructed.
#include "long_straight_angles.hpp"
Cache cache;
vector<Case> oldrows,newrows;
vector<Arc> turns,aa,bb;
int k,j,o,t,v,u,l,b;
int outer,inner,leaves;
// A wide bound returns zero and demands subdivision. A negative
// return indicates there is no feasible sphere root.
int root(int i,int t,V a,V b,int sign){
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S)return -1;
    if(q.h>=S-S/1000)return 0;
    q.l=max(q.l,-S/2);
    B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
    V r=(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
#ifdef SEVEN_BOUND_ROOTS
    // An exact sphere root is at unit distance from its center.
    // Keep intermediate determinants in range on coarse angular boxes.
    B unit(-S,S);
    r={meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
#endif
    p[i]=p[t]+r;
    return 1;
}
bool test(Arc x,Arc y,int depth){
    assert(++inner<2000000);
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    for(int s:{1,-1}){
        int z=root(619,233,a,b,s);
        if(z<0)return true;
        if(z&&cache.hit(newrows))continue;
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)return test(child(x,false),y,depth-1)&&test(child(x,true),y,depth-1);
        return test(x,child(y,false),depth-1)&&test(x,child(y,true),depth-1);
    }
    return true;
}
bool sweep(int depth){
    for(auto x:aa)for(auto y:bb)if(!test(x,y,depth))return false;
    return true;
}
void visit(Arc x,int depth=0){
    assert(++outer<50000);
    V a=Edge{o,t,v}.ray(x);p[k]=p[o]+a;
    for(int s:{1,-1})for(int r:{1,-1}){
        if(l<0&&r==-1)continue;
        int z=root(j,o,a,p[u]-p[o],s);
        if(z<0)continue;
        int y=l<0?1:root(l,t,p[k]-p[t],p[b]-p[t],r);
        if(y<0)continue;
        if(z&&y&&cache.hit(oldrows))continue;
        if(z&&y&&sweep(depth<8?18:34))continue;
        assert(depth<22);
        visit(child(x,false),depth+1);visit(child(x,true),depth+1);return;
    }
    ++leaves;
}
int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    cin>>k>>j>>o>>t>>v>>u>>l>>b;
    assert(cin&&((l==-1&&b==-1)||(l>=0&&l<617&&b>=0&&b<617)));
    assert(cin&&k>=0&&k<617&&j>=0&&j<617&&o>=0&&o<617&&t>=0&&t<617&&v>=0&&v<617&&u>=0&&u<617);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(oldrows);read_rows(newrows);
    cache.setup();
    for(auto a:{&turns,&aa,&bb}){
        int n;cin>>n;assert(cin&&n>0&&n<50);
        while(n--)a->push_back(read_arc());
    }
    string extra;assert(!(cin>>extra));
    for(auto x:turns)visit(x);
    assert(size_t(2*leaves-outer)==turns.size());
    cout<<"turn "<<k<<" outer leaves "<<leaves<<" inner visits "<<inner<<endl;
}
