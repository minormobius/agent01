// Four moving old vertices. Split on the 590 turn. On each subinterval
// either every 235 turn fails on old faces or every fan at 233 fails.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> singleRows,fanRows,chainRows;
vector<Arc> starts,first,second,turns;
int outer,inner,chains,bySingle,byChain,byFan;

// Return -1 for an empty sphere intersection, 0 for an inconclusive
// enclosure and 1 for an enclosed candidate with the specified sign.
int sphere(int i,int o,V a,V b,int sign){
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S)return -1;
    if(q.h>=S-S/1000)return 0;
    q.l=max(q.l,-S/2);
    B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
    V r=(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
    B unit(-S,S);
    p[i]=p[o]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
    return 1;
}

bool fan(Arc x,Arc y,int depth){
    assert(++inner<2000000);
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    for(int s:{1,-1}){
        int z=sphere(619,233,a,b,s);
        if(z<0)return true;
        if(z&&cache.hit(fanRows))continue;
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return fan(child(x,false),y,depth-1)&&fan(child(x,true),y,depth-1);
        return fan(x,child(y,false),depth-1)&&fan(x,child(y,true),depth-1);
    }
    return true;
}

bool chain(Arc y,int depth){
    assert(++chains<2000000);
    V a=Edge{115,116,78}.ray(y);
    p[235]=p[115]+a;
    for(int t:{-1,1}){
        int h=sphere(588,116,p[235]-p[116],p[589]-p[116],t);
        if(h<0)continue;
        for(int s:{-1,1}){
            int z=sphere(591,115,a,p[590]-p[115],s);
            if(z<0)continue;
            if(h&&z&&cache.hit(chainRows))continue;
            return depth&&chain(child(y,false),depth-1)&&chain(child(y,true),depth-1);
        }
    }
    return true;
}

void visit(Arc x,int depth=0){
    assert(++outer<50000);
    p[590]=p[115]+Edge{115,234,109}.ray(x);
    if(cache.hit(singleRows)){++bySingle;return;}
    bool ok=true;
    // The inner depth budgets affect speed only. A failed cover is
    // never an exclusion, even at a terminal outer interval.
    for(auto y:turns)if(!chain(y,depth<5?5:depth<12?10:17)){ok=false;break;}
    if(ok){++byChain;return;}
    ok=true;
    for(auto a:first)for(auto b:second)if(ok&&!fan(a,b,depth<6?14:34))ok=false;
    if(ok){++byFan;return;}
    assert(depth<19);
    visit(child(x,false),depth+1);
    visit(child(x,true),depth+1);
}

int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    for(auto rows:{&singleRows,&fanRows,&chainRows})read_rows(*rows);
    cache.setup();
    for(auto arcs:{&starts,&first,&second,&turns}){
        int n;cin>>n;assert(cin&&n>0&&n<50);
        while(n--)arcs->push_back(read_arc());
    }
    string extra;assert(!(cin>>extra));
    for(auto x:starts)visit(x);
    assert(2*(bySingle+byChain+byFan)-outer==int(starts.size()));
    cout<<"590 leaves by single / chain / fan "<<bySingle<<" "<<byChain<<" "<<byFan
        <<" visits at 235 / 233 "<<chains<<" "<<inner<<endl;
}
