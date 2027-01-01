// The old 531 turn and the left bridge at 311 are common to both modes.
// Mode 0 tests them against the right bridge at 344. Mode 1 tests
// the remaining arc against the other bridge and both last roots at 311.
#include "long_straight_angles.hpp"

vector<Case> joint, early;
Cache cache;
V base;
long long visits=0, emptyBoxes=0, hits=0, both=0;
int mode;
bool closesBox(Arc h,Arc l,Arc r){
    p[531]=base;
    V y=Edge{204,311,531}.ray(h),x=p[310]-p[204];
    p[531]=p[204]+y;
    B t=meet(x.dot(y),B(1)-(x-y).mag()*half);
    t=meet(t,(x+y).mag()*half-B(1));
    if(Big(2)*t.h<-S){++emptyBoxes;return true;}
    if(t.h>=S||Big(2)*t.l<=-S)return false;
    B k=((B(2)+B(4)*t)*(B(1)-t).inv()).root();
    // The Python proof removes the positive root in this anchor order.
    p[530]=p[204]+(x+y-x.cross(y)*k)*(half*(B(1)+t).inv());
    V a=tip(617,{311,531,204},l);
    V b=tip(618,mode==0?Edge{344,407,177}:Edge{311,532,205},r);
    if(cache.hit(early)){++hits;return true;}
    if(mode==0)return false;
    B q=meet(a.dot(b),(a+b).mag()*half-B(1));
    q=meet(q,B(1)-(a-b).mag()*half);
    if(Big(2)*q.h<-S){++emptyBoxes;return true;}
    q.l=max(q.l,-S/2);
    if(q.h>=S-S/500)return false;
    k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
    for(int sign:{1,-1}){
        V v=(a+b+a.cross(b)*(B(sign)*k))*(half*(B(1)+q).inv());
        p[619]=p[311]+v;
        if(!cache.hit(joint))return false;
    }
    ++both;
    return true;
}
void visit(Arc h,Arc l,Arc r,int depth=0){
    ++visits;assert(visits<5000000);
    if(closesBox(h,l,r))return;
    if(depth>=60){
        for(auto x:{h,l,r})cerr<<x.d<<" "<<x.l/double(S)<<" "<<x.h/double(S)<<"   ";
        cerr<<visits<<" unresolved\n";exit(1);
    }
    Z u=h.h-h.l,v=l.h-l.l,w=r.h-r.l;
    for(bool high:{false,true}){
        if(u>=v&&u>=w)visit(child(h,high),l,r,depth+1);
        else if(v>w)visit(h,child(l,high),r,depth+1);
        else visit(h,l,child(r,high),depth+1);
    }
}
int main(){
    cin>>mode;assert(cin&&(mode==0||mode==1));
    for(int j=0;j<617;j++)for(B*b:{&p[j].x,&p[j].y,&p[j].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*b=B(lo,hi);
    }
    base=p[531];
    if(mode)read_rows(joint);
    read_rows(early);
    cache.setup();
    int n;cin>>n;assert(cin&&n>0);
    for(int i=0;i<n;i++){
        Arc h=read_arc(),l=read_arc(),r=read_arc();
        visit(h,l,r);
    }
    assert(visits==2*(emptyBoxes+hits+both)-n);
    cout<<n<<" "<<visits<<" "<<emptyBoxes<<" "<<hits<<" "<<both<<endl;
}
