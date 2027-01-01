// Both old positions can move. The driver first excludes one root
// for each order of the old turn and checks every edge/face incidence.
#include "long_straight_angles.hpp"

vector<Case> joint, early;
Cache cache;
V saved[2], original568;
long long visits=0, emptyBoxes=0, hits=0, both=0;
enum Task { at235, at236, clash, at344, enclosed344 };
Task task;

void oldPair(Arc h){
    int i=task==at236;
    int first=588+i, other=589-i;
    p[first]=saved[i];
    p[first]=p[116]+Edge{116,235+i,first}.ray(h);
    V x=p[236-i]-p[116],y=p[first]-p[116];
    B t=meet(x.dot(y),B(1)-(x-y).mag()*half);
    t=meet(t,(x+y).mag()*half-B(1));
    assert(t.h<S && Big(2)*t.l>-S);
    B k=((B(2)+B(4)*t)*(B(1)-t).inv()).root();
    // Positive at 589 given 588. Negative at 588 given 589.
    p[other]=p[116]+(x+y+x.cross(y)*(k*B(1-2*i)))*(half*(B(1)+t).inv());
}

bool closesBox(Arc h,Arc l,Arc r){
    if(task==at344){
        // Independent turn after projecting the unit constraint on 568-569.
        p[568]=original568;
        p[568]=p[176]+Edge{176,344,568}.ray(h);
    }else if(task!=enclosed344)oldPair(h);
    if(task==clash){
        tip(617,{235,588,116},l);
        tip(618,{236,589,116},r);
        if(cache.hit(early)){++hits;return true;}
        return false;
    }
    const Edge left=task>=at344?Edge{344,568,176}:
                    task==at235?Edge{235,591,115}:Edge{236,589,116};
    const Edge right=task>=at344?Edge{344,407,177}:
                     task==at235?Edge{235,588,116}:Edge{236,388,117};
    V a=tip(617,left,l), b=tip(618,right,r);
    if(cache.hit(early)){++hits;return true;}
    B q=meet(a.dot(b),(a+b).mag()*half-B(1));
    q=meet(q,B(1)-(a-b).mag()*half);
    if(Big(2)*q.h<-S){++emptyBoxes;return true;}
    // Keep the double root. Subdivide when too close to parallel.
    q.l=max(q.l,-S/2);
    if(q.h>=S-S/500)return false;
    B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
    for(int sign:{1,-1}){
        V v=(a+b+a.cross(b)*(B(sign)*k))*(half*(B(1)+q).inv());
        p[619]=p[left.t]+v;
        if(!cache.hit(joint))return false;
    }
    ++both;
    return true;
}
void visit(Arc h,Arc l,Arc r,int depth=0){
    ++visits;assert(visits<5000000);
    if(closesBox(h,l,r))return;
    assert(depth<60);
    Z u=h.h-h.l,v=l.h-l.l,w=r.h-r.l;
    for(bool high:{false,true}){
        if(u>=v&&u>=w)visit(child(h,high),l,r,depth+1);
        else if(v>w)visit(h,child(l,high),r,depth+1);
        else visit(h,l,child(r,high),depth+1);
    }
}
int main(){
    int mode;
    cin>>mode;assert(cin&&0<=mode&&mode<=enclosed344);
    task=Task(mode);
    for(int j=0;j<617;j++)for(B*b:{&p[j].x,&p[j].y,&p[j].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*b=B(lo,hi);
    }
    original568=p[568];saved[0]=p[588];saved[1]=p[589];
    if(task!=clash)read_rows(joint);
    read_rows(early);
    cache.setup();
    int n;cin>>n;assert(cin&&n>0);
    for(int i=0;i<n;i++){
        // For enclosed344 the caller supplies the whole old box.
        Arc h=task==enclosed344?Arc{1,0,0}:read_arc();
        Arc l=read_arc(),r=read_arc();
        visit(h,l,r);
    }
    assert(visits==2*(emptyBoxes+hits+both)-n);
    cout<<n<<" "<<visits<<" "<<emptyBoxes<<" "<<hits<<" "<<both<<endl;
}
