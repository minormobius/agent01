// Cover two angles at 233. Each root must be blocked locally, force
// a crossing for every admissible 378 tip, or exclude both roots at
// 236 for every position of its one free tip.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> old233, old236, conflict, cross378;
vector<Arc> inner;
bool fixed589;
int probes, boxes, leaves;
V fixedTip;
// A zero return means refine, a negative return means infeasible.
int root(int i,int t,V a,V b,int sign){
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S)return -1;
    if(q.h>=S-S/1000)return 0;
    q.l=max(q.l,-S/2);
    B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
    p[i]=p[t]+(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
    return 1;
}
// Reuse labels 617..619 for the 236 triple. The order of the tips
// is always 589 then 388. The retained point has no delta substitution.
bool covered(Arc t,int depth){
    assert(++probes<3000000);
    V a,b;
    if(fixed589){
        p[617]=fixedTip;a=p[617]-p[236];b=tip(618,{236,388,117},t);
    }else{
        a=tip(617,{236,589,116},t);p[618]=fixedTip;b=p[618]-p[236];
    }
    bool ok=true;
    for(int s:{1,-1}){
        int z=root(619,236,a,b,s);
        if(z<0)return true;
        if(z&& (cache.hit(old236)||cache.hit(conflict)))continue;
        ok=false;break;
    }
    if(ok)return true;
    return depth>0&&covered(child(t,false),depth-1)&&covered(child(t,true),depth-1);
}
bool sweep(Arc x, int depth){
    tip(623,{378,479,112},x);
    if(cache.hit(cross378))return true;
    return depth>0 && sweep(child(x,false),depth-1) && sweep(child(x,true),depth-1);
}
vector<Arc> gateArcs;
void visit(Arc x,Arc y,int depth=0){
    assert(++boxes<100000);
    V a=tip(620,{233,386,109},x),b=tip(621,{233,553,110},y);
    for(int sign:{1,-1}){
        int z=root(622,233,a,b,sign);
        if(z<0)break;
        if(z&&cache.hit(old233))continue;
        if(z&&sweep(gateArcs[0],12)&&sweep(gateArcs[1],12))continue;
        bool ok=z;
        for(auto t:inner)if(!ok||!covered(t,22)){
            assert(depth<38);
            ok=false;break;
        }
        if(ok)continue;
        for(bool hi:{false,true}){
            if(x.h-x.l>=y.h-y.l)visit(child(x,hi),y,depth+1);
            else visit(x,child(y,hi),depth+1);
        }
        return;
    }
    ++leaves;
}
int main(){
    int prec,k;cin>>prec>>k;assert(cin&&prec==bits&&(k==589||k==388));fixed589=k==589;
    for(int i=0;i<=617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    fixedTip=p[617];
    for(auto* rows:{&old233,&old236,&conflict,&cross378}){
        int n;cin>>n;assert(cin&&n>0);
        for(int i=0;i<n;i++){
            Case c;for(int& x:c){cin>>x;assert(cin&&x>=0&&x<=623);}
            rows->push_back(terms(c));
        }
    }
    cache.setup();
    for(int i=0;i<2;i++)gateArcs.push_back(read_arc());
    int n;cin>>n;assert(cin&&n==(fixed589?4:3));
    for(int i=0;i<n;i++)inner.push_back(read_arc());
    for(int i=0;i<4;i++){Arc l=read_arc(),r=read_arc();visit(l,r);}
    assert(boxes==2*leaves-4);
    cout<<"fixed tip to "<<k<<" outer leaves "<<leaves<<" inner visits "<<probes<<endl;
}
