// Separate necessary conditions on the *same* bridge across 233--553.
// Each native cover needs only one full fan at a time.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> local236, to233, to235, local233, to378;
vector<Arc> tip235, tip378;
int boxes, leaves, cuts;
bool first;

// Each center has two tips a,b in relative coordinates. Test both signs
// of the final vertex. q = -1/2 is included, q near +1 needs subdivision.
bool bridge(Arc x, int depth){
    if(first)tip(624,{235,588,116},x);
    else tip(623,{378,479,112},x);
    if(cache.hit(first?to235:to378))return true;
    return depth>0 && bridge(child(x,false),depth-1) && bridge(child(x,true),depth-1);
}
bool exclude(V a,V b){
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S)return true;
    if(q.h>=S-S/1000)return false;
    q.l=max(q.l,-S/2);
    B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
    for(int sign:{1,-1}){
        p[first?619:622]=p[first?236:233]+
            (a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
        if(first){
            if(cache.hit(local236)||cache.hit(to233))continue;
        }else if(cache.hit(local233))continue;
        for(Arc x:first?tip235:tip378)if(!bridge(x,first?9:12))return false;
        ++cuts;
    }
    return true;
}
void visit(Arc x,Arc y,int depth=0){
    assert(++boxes<500000);
    V a,b;
    if(first){
        a=tip(617,{236,589,116},x);
        b=tip(618,{236,388,117},y);
    }else{
        a=tip(620,{233,386,109},x);
        b=tip(621,{233,553,110},y);
    }
    if(exclude(a,b)){++leaves;return;}
    assert(depth<42);
    for(bool hi:{false,true}){
        if(x.h-x.l>y.h-y.l)visit(child(x,hi),y,depth+1);
        else visit(x,child(y,hi),depth+1);
    }
}
vector<Arc> read_arcs(){
    int n;cin>>n;assert(cin&&0<n&&n<100);
    vector<Arc> arcs;
    for(int i=0;i<n;i++)arcs.push_back(read_arc());
    return arcs;
}
int main(int argc,char** argv){
    const bool only236=argc==2&&string(argv[1])=="--236";
    assert(argc==1||only236);
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    for(auto* rows:{&local236,&to233,&to235,&local233,&to378}){
        if(only236&&rows==&local233)break;
        int n;cin>>n;assert(cin&&0<n&&n<500);
        for(int i=0;i<n;i++){
            Case c;for(int& x:c){cin>>x;assert(cin&&x>=0&&x<=624);}
            rows->push_back(terms(c));
        }
    }
    cache.setup();
    tip235=read_arcs();
    if(!only236)tip378=read_arcs();
    auto l=read_arcs(),r=read_arcs(),low=read_arcs();
    vector<Arc> left,high;
    if(!only236){left=read_arcs();high=read_arcs();}
    string extra;assert(!(cin>>extra));
    for(bool mode:{true,false}){
        if(only236&&!mode)break;
        first=mode;
        int starts=0;
        boxes=leaves=cuts=0;
        if(first){
            for(Arc z:low){
                tip(621,{233,553,110},z);
                for(Arc a:l)for(Arc b:r){++starts;visit(a,b);}
            }
        }else{
            for(Arc a:left)for(Arc b:high){++starts;visit(a,b);}
        }
        assert(boxes==2*leaves-starts);
        cout<<"fan "<<(first?236:233)<<" roots of trees "<<starts
            <<" leaves "<<leaves<<" successful bridge tests "<<cuts<<endl;
    }
}
