// Modes 0 and 1 share the old 531 turn and the left bridge at 311.
// Mode 0 tests them against the right bridge at 344. Mode 1 tests
// the remaining arc against the other bridge and both last roots at 311.
// Mode 2 uses the far 566 turn and checks both roots at 291.
// Mode 3 uses the independent turn of 569 and checks both roots at 345.
// Modes 4 and 5 use the near 566 turn at 291 and 345 respectively.
// Modes 6 and 7 check their individual bridge filters without using
// the second bridge or any assumption about the last root.
// Modes 8 and 9 are modes 5 and 7 with the negative root at 567.
// Mode 10 checks the 345 fan against a projected 291--551 bridge.
#include "long_straight_angles.hpp"

vector<Case> joint, early;
Cache cache;
V base;
long long visits=0, emptyBoxes=0, hits=0, both=0;
int mode;
bool negative567;
bool usePrior;
Arc prior;
vector<Case> crossings;

// Both branches of a split must collide. The witness may differ
// between branches or between roots of the last vertex at 345.
bool across(Arc x,int depth){
    tip(620,{291,551,105},x);
    if(cache.hit(crossings))return true;
    return depth>0 && across(child(x,false),depth-1) && across(child(x,true),depth-1);
}
bool closesBox(Arc h,Arc l,Arc r){
    Edge left,right;
    if(mode==3){
        p[569]=base;
        p[569]=p[176]+Edge{176,345,569}.ray(h);
        left={345,566,175};
        right={345,569,176};
    }else{
        bool old566=mode==2||mode>=4;
        const Edge axis=old566?Edge{175,345,566}:Edge{204,311,531};
        const int anchor=old566?346:310, solved=old566?567:530;
        p[axis.j]=base;
        V y=axis.ray(h),x=p[anchor]-p[axis.t];
        p[axis.j]=p[axis.t]+y;
        B t=meet(x.dot(y),B(1)-(x-y).mag()*half);
        t=meet(t,(x+y).mag()*half-B(1));
        if(Big(2)*t.h<-S){++emptyBoxes;return true;}
        if(t.h>=S||Big(2)*t.l<=-S)return false;
        B k=((B(2)+B(4)*t)*(B(1)-t).inv()).root();
        // The Python proof supplies the root sign in this anchor order.
        V normal=x.cross(y)*k;
        p[solved]=p[axis.t]+(x+y+(mode>=4&&!negative567?normal:normal*B(-1)))*(half*(B(1)+t).inv());
        if(mode==5||mode==7){
            left={345,566,175};
            right={345,569,176};
        }else if(old566){
            left={291,551,105};
            right={291,385,106};
        }else{
            left={311,531,204};
            right=mode==0?Edge{344,407,177}:Edge{311,532,205};
        }
    }
    V a=tip(617,left,l),b=tip(618,right,r);
    if(cache.hit(early)){++hits;return true;}
    if(mode==0||mode>=6)return false;
    B q=meet(a.dot(b),(a+b).mag()*half-B(1));
    q=meet(q,B(1)-(a-b).mag()*half);
    if(Big(2)*q.h<-S){++emptyBoxes;return true;}
    q.l=max(q.l,-S/2);
    if(q.h>=S-S/500)return false;
    B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
    for(int sign:{1,-1}){
        V v=(a+b+a.cross(b)*(B(sign)*k))*(half*(B(1)+q).inv());
        p[619]=p[left.t]+v;
        if(!cache.hit(joint)&&!(usePrior&&across(prior,5)))return false;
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
    cin>>mode;assert(cin&&(mode>=0&&mode<=10));
    usePrior = mode==10;
    if(usePrior)mode=5;
    negative567 = mode>=8;
    if(negative567) mode = mode==8 ? 5 : 7;
    for(int j=0;j<617;j++)for(B*b:{&p[j].x,&p[j].y,&p[j].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*b=B(lo,hi);
    }
    base=p[mode==3?569:(mode==2||mode>=4)?566:531];
    if(mode&&mode<6)read_rows(joint);
    read_rows(early);
    if(usePrior){read_rows(crossings);prior=read_arc();}
    cache.setup();
    int n;cin>>n;assert(cin&&n>0);
    for(int i=0;i<n;i++){
        Arc h=read_arc(),l=read_arc(),r=read_arc();
        visit(h,l,r);
    }
    assert(visits==2*(emptyBoxes+hits+both)-n);
    cout<<n<<" "<<visits<<" "<<emptyBoxes<<" "<<hits<<" "<<both<<endl;
}
