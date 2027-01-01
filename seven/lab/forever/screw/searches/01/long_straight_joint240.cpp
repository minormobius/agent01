// On the negative chart for 593, two incompatible bounds on the same
// tip across 233--553. All six working groups have disjoint labels.
#include "long_straight_refine.hpp"

using Rows=vector<Case>;
using Arcs=vector<Arc>;
Cache cache;
Rows early,late,ax,ay,local233,bx,by,local235,cx,cy,local236;
Rows toD,to235,toE,toB,to378;
Arcs circle,first233,lowB,highB,D,E,otherE,first235,first378;
int visits,leaves,n233,n235,n236,n378;

int place(int i,int t,V a,V b,int s){
    int z=root(i,t,a,b,s);
    if(z>0){
        B u(-S,S);
        V v=p[i]-p[t];
        p[i]=p[t]+V{meet(v.x,u),meet(v.y,u),meet(v.z,u)};
    }
    return z;
}

// Project one full circle against the old disk for the current old box.
// Retain *all* unresolved intervals. Merge only adjacent intervals on
// the same side of zero, so the factored signs still apply.
void project(Arcs& out,int i,Edge edge,const Rows& rows,Arc a,int depth){
    tip(i,edge,a);
    if(cache.hit(rows))return;
    if(depth){
        for(bool h:{false,true})project(out,i,edge,rows,child(a,h),depth-1);
    }else if(!out.empty()&&out.back().d==a.d&&out.back().h==a.l&&a.l!=0){
        out.back().h=a.h;
    }else out.push_back(a);
}
Arcs remaining(int i,Edge edge,const Rows &rows){
    Arcs r;
    for(Arc a:circle)project(r,i,edge,rows,a,7);
    return r;
}

// At 235 the positive chart of E is tested without 233. When E is
// negative the caller has already placed the entire 233 fan.
bool fan235(Arc x,Arc y,int depth,bool alone){
    assert(++n235<20000000);
    V a=tip(620,{235,591,115},x),b=tip(621,{235,588,116},y);
    if(cache.hit(bx)||cache.hit(by))return true;
    for(int s:{1,-1}){
        int z=place(622,235,a,b,s);
        if(z<0)return true;
        if(z&&(cache.hit(local235)||(!alone&&cache.hit(to235))))continue;
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return fan235(child(x,false),y,depth-1,alone)&&fan235(child(x,true),y,depth-1,alone);
        return fan235(x,child(y,false),depth-1,alone)&&fan235(x,child(y,true),depth-1,alone);
    }
    return true;
}
bool excludes235(bool alone){
    for(auto x:first235)for(auto y:alone?otherE:E)
        if(!fan235(x,y,alone?32:23,alone))return false;
    return true;
}

bool bridge(int i,Edge edge,Arc x,const Rows& rows,int depth){
    tip(i,edge,x);
    if(cache.hit(rows))return true;
    return depth>0&&bridge(i,edge,child(x,false),rows,depth-1)
                  &&bridge(i,edge,child(x,true),rows,depth-1);
}
bool every(const Arcs& arcs,int i,Edge edge,const Rows& rows,int depth){
    for(auto x:arcs)if(!bridge(i,edge,x,rows,depth))return false;
    return true;
}

// For a fixed 233 box first try D alone. The other tip and the last
// point of 378 can also block 233 when some D survives on its own.
bool fan378(Arc x,Arc y,int depth){
    assert(++n378<2000000);
    V a=tip(627,{378,387,111},x),b=tip(623,{378,479,112},y);
    if(cache.hit(toD))return true;
    for(int s:{1,-1}){
        int z=place(628,378,a,b,s);
        if(z<0)return true;
        if(z&&cache.hit(to378))continue;
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return fan378(child(x,false),y,depth-1)&&fan378(child(x,true),y,depth-1);
        return fan378(x,child(y,false),depth-1)&&fan378(x,child(y,true),depth-1);
    }
    return true;
}
bool excludes378(){
    if(every(D,623,{378,479,112},toD,12))return true;
    for(auto x:first378)for(auto y:D)if(!fan378(x,y,12))return false;
    return true;
}

// Low B. Exclude the full 236 by the old disk, all low B, or all E.
// High B. Exclude the full 233 by the old disk, all 378, or all 235.
// Every inner failure, including a call near a double root that cannot
// decide the signs, requires a different test or more subdivision.
bool visit(Arc x,Arc y,int depth,bool low){
    V a,b;
    if(low){
        assert(++n236<2000000);
        a=tip(624,{236,589,116},x);b=tip(625,{236,388,117},y);
        if(cache.hit(cx)||cache.hit(cy))return true;
    }else{
        assert(++n233<2000000);
        a=tip(617,{233,386,109},x);b=tip(618,{233,553,110},y);
        if(cache.hit(ax)||cache.hit(ay))return true;
    }
    for(int s:{1,-1}){
        int z=place(low?626:619,low?236:233,a,b,s);
        if(z<0)return true;
        if(z&&low){
            if(cache.hit(local236)||every(lowB,618,{233,553,110},toB,8)
               ||every(E,621,{235,588,116},toE,12))continue;
        }else if(z){
            if(cache.hit(local233)||excludes378()||(depth<33&&excludes235(false)))continue;
        }
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return visit(child(x,false),y,depth-1,low)&&visit(child(x,true),y,depth-1,low);
        return visit(x,child(y,false),depth-1,low)&&visit(x,child(y,true),depth-1,low);
    }
    return true;
}

bool attempt(Arc a,bool low){
    tip(593,{125,240,126},a);
    if(cache.hit(early))return true;
    for(int s:{1,-1}){
        int z=place(592,125,p[593]-p[125],p[239]-p[125],s);
        if(z<0)return true;
        if(!z)return false;
        if(cache.hit(late))continue;
        p[592]=refine(p[592],p[125],p[239],p[593],B(1));
        if(cache.hit(late))continue;
        first235=remaining(620,{235,591,115},bx);
        if(!excludes235(true))return false;
        if(low){
            auto xs=remaining(624,{236,589,116},cx);
            auto ys=remaining(625,{236,388,117},cy);
            for(auto x:xs)for(auto y:ys)if(!visit(x,y,42,true))return false;
        }else{
            for(auto x:first233)for(auto y:highB)if(!visit(x,y,36,false))return false;
        }
    }
    return true;
}
void sweep(Arc a,bool low,int depth=0){
    assert(++visits<5000);
    if(attempt(a,low)){++leaves;return;}
    assert(depth<16);
    for(bool h:{false,true})sweep(child(a,h),low,depth+1);
}
int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    for(auto* rows:{&early,&late,&ax,&ay,&local233,&bx,&by,&local235,
                    &cx,&cy,&local236,&toD,&to235,&toE,&toB,&to378}){
        int n;cin>>n;assert(cin&&n>0&&n<500);
        for(int i=0;i<n;i++){
            Case c;for(int& x:c){cin>>x;assert(cin&&x>=0&&x<=628);}
            rows->push_back(terms(c));
        }
    }
    cache.setup();
    for(auto arcs:{&first233,&lowB,&highB,&D,&E,&otherE,&first378}){
        int n;cin>>n;assert(cin&&n>0&&n<50);
        while(n--)arcs->push_back(read_arc());
    }
    string extra;assert(!(cin>>extra));
    for(int d:{-1,1})for(int s:{-1,1})circle.push_back(s<0?Arc{d,-S,0}:Arc{d,0,S});
    for(bool low:{false,true}){
        visits=leaves=n233=n235=n236=n378=0;
        sweep({-1,920*S/1000,(990*S+999)/1000},low);
        assert(2*leaves-visits==1);
        cout<<(low?"low":"high")<<" B, old leaves "<<leaves
            <<" visits at 233 235 236 378: "<<n233<<" "<<n235<<" "<<n236<<" "<<n378<<endl;
    }
}
