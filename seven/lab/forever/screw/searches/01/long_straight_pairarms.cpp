// Two pairs joined by a common fan. First project from the right pair to
// the tip on 233--386. Only one chart of that tip needs the right pair
// thereafter. Every use of those contacts must cover its full remaining turn.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> leftOld,rightOld,tipRows,localRows,rightRows;
vector<Case> first,second,both,finalRows;
vector<Arc> leftTurns,rightTurns,circle;
int pinned,projectionLeaves,inner,outer,leaves,checks,cuts;
const Arc leftRange{-1,207*S/1000,(594*S+999)/1000};
const Arc rightRange{-1,651*S/1000,(918*S+999)/1000};
const Arc narrowRight{-1,652*S/1000,(658*S+999)/1000};
const Arc narrowTip{-1,-(605*S+999)/1000,-600*S/1000};
const Arc otherTip{1,0,(231*S+999)/1000};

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

int place(bool rightSide,Arc x,int sign){
    if(rightSide){
        V a=Edge{115,234,109}.ray(x);
        p[590]=p[115]+a;
        return sphere(591,115,a,p[235]-p[115],sign);
    }
    V a=Edge{110,233,109}.ray(x);
    p[553]=p[110]+a;
    return sphere(552,110,a,p[232]-p[110],sign);
}

void pin(bool rightSide,Arc x,int sign,int depth=0){
    Arc band=rightSide?rightRange:leftRange;
    if(sign==1&&x.d==band.d&&x.l>=band.l&&x.h<=band.h)return;
    int z=place(rightSide,x,sign);
    if(z<0||(z&&cache.hit(rightSide?rightOld:leftOld))){++pinned;return;}
    assert(depth<22);
    pin(rightSide,child(x,false),sign,depth+1);
    pin(rightSide,child(x,true),sign,depth+1);
}

// Eliminate a whole rectangle of 590-turn and first-tip parameters.
void project(Arc y,Arc a,int depth=0){
    int z=place(true,y,1);
    tip(617,{233,386,109},a);
    if(z<0||(z&&(cache.hit(rightOld)||cache.hit(tipRows)))){++projectionLeaves;return;}
    assert(depth<36);
    if(y.h-y.l>2*(a.h-a.l)){
        project(child(y,false),a,depth+1);
        project(child(y,true),a,depth+1);
    }else{
        project(y,child(a,false),depth+1);
        project(y,child(a,true),depth+1);
    }
}

// Store enclosures of 590 and 591 once. A negative flag means the
// interval is impossible even without the new tips. Zero means unresolved.
struct Node{
    V a,b;
    int z,l=-1,r=-1;
};
vector<Node> tree;
int grow(Arc y,int depth){
    int k=tree.size();
    tree.emplace_back();
    int h=place(true,y,1);
    if(h>0&&cache.hit(rightOld))h=-1;
    tree[k].z=h;tree[k].a=p[590];tree[k].b=p[591];
    if(depth&&h>=0){
        tree[k].l=grow(child(y,false),depth-1);
        tree[k].r=grow(child(y,true),depth-1);
    }
    return k;
}
bool blocked(int k,int depth){
    const Node &q=tree[k];
    assert(++checks<20000000);
    if(q.z<0)return true;
    p[590]=q.a;p[591]=q.b;
    if(q.z&&cache.hit(rightRows))return true;
    return depth&&q.l>=0&&blocked(q.l,depth-1)&&blocked(q.r,depth-1);
}

bool test(Arc x,Arc y,int depth){
    assert(++inner<2000000);
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    if(cache.hit(first)||cache.hit(second)||cache.hit(both))return true;
    for(int s:{-1,1}){
        int z=sphere(619,233,a,b,s);
        if(z<0)return true;
        if(z&&cache.hit(finalRows))continue;
        // Right contacts apply only to descendants of narrowTip.
        if(z&&x.d==-1&&depth%3==0&&blocked(0,depth?4:9)){++cuts;continue;}
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return test(child(x,false),y,depth-1)&&test(child(x,true),y,depth-1);
        return test(x,child(y,false),depth-1)&&test(x,child(y,true),depth-1);
    }
    return true;
}
bool sweep(Arc a,int d){
    for(auto b:circle)if(!test(a,b,d))return false;
    return true;
}

void scan(Arc x,Arc a,int depth=0){
    assert(++outer<50000);
    int z=place(false,x,1);
    if(z<0||(z&&cache.hit(leftOld))||(z&&sweep(a,depth<7?15:depth<13?24:36))){
        ++leaves;return;
    }
    assert(depth<22);
    scan(child(x,false),a,depth+1);
    scan(child(x,true),a,depth+1);
}

int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    for(auto a:{&leftOld,&rightOld,&tipRows,&localRows,&rightRows})read_rows(*a);
    for(auto row:localRows){
        int mask=0;
        for(int term:row)for(int j:keys[abs(term)-1])if(j>=617)mask|=1<<(j-617);
        if(mask==1)first.push_back(row);
        else if(mask==2)second.push_back(row);
        else if(mask==3)both.push_back(row);
        else finalRows.push_back(row);
    }
    for(auto arcs:{&leftTurns,&rightTurns}){
        int n;cin>>n;assert(cin&&n>0&&n<50);
        while(n--)arcs->push_back(read_arc());
    }
    string extra;assert(!(cin>>extra));
    cache.setup();
    for(int s:{-1,1}){
        for(auto x:leftTurns)pin(false,x,s);
        for(auto y:rightTurns)pin(true,y,s);
    }
    cout<<"old exclusions "<<pinned<<endl;
    project(rightRange,{-1,-(610*S+999)/1000,narrowTip.l});
    project(rightRange,{-1,narrowTip.h,(96*S+999)/1000});
    project({-1,rightRange.l,narrowRight.l},narrowTip);
    project({-1,narrowRight.h,rightRange.h},narrowTip);
    cout<<"projection leaves "<<projectionLeaves<<endl;
    assert(grow(narrowRight,9)==0);
    for(int d:{-1,1})for(int s:{-1,1})circle.push_back(s<0?Arc{d,-S,0}:Arc{d,0,S});
    for(auto a:{narrowTip,otherTip}){
        outer=inner=leaves=checks=cuts=0;
        scan(leftRange,a);
        assert(2*leaves-outer==1);
        cout<<"chart "<<a.d<<" leaves "<<leaves<<" visits "<<inner
            <<" right tests "<<checks<<" right cuts "<<cuts<<endl;
    }
}
