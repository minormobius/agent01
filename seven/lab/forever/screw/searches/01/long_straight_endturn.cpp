// The first cover uses the old center turn and 386. The second
// discards 386 and reconstructs the far end of the four-site chain.
#include "long_straight_angles.hpp"
Cache cache;
vector<Case> rows;
int center,neighbor,opposite,other;
int calls,closed,kept;

bool allowed(Arc x,int sign){
    if(center==233)
        return x.d==-1&&sign==1&&1000*x.l>=532*S&&1000*x.h<=553*S;
    if(x.d==1)return sign==1;
    return sign==-1&&1000*x.l>=-401*S&&1000*x.h<=-264*S;
}

void visit(Arc x,int depth=0){
    assert(++calls<100000);
    V a=Edge{109,neighbor,opposite}.ray(x),b=p[other]-p[109];
    p[center]=p[109]+a;
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S){++closed;return;}
    bool skip=false;
    for(int s:{-1,1}){
        if(allowed(x,s)){skip=true;continue;}
        if(q.h<S-S/100000000&&4*Big(S-q.h)>=S-q.l){
            q.l=max(q.l,-S/2);
            B k=(B(2)+B(4)*q).root()*(B(1)-q).root().inv();
            p[386]=p[109]+(a+b+a.cross(b)*(k*s))*(half*(B(1)+q).inv());
            if(cache.hit(rows))continue;
        }
        assert(depth<24);
        visit(child(x,false),depth+1);
        visit(child(x,true),depth+1);
        return;
    }
    if(skip)++kept;else ++closed;
}

vector<Case> baseRows,rootRows;
int before,after,nodes,endpoint,axis,reference,wing;

void checkEnd(Arc x,Arc y,int depth=0){
    assert(++nodes<100000);
    p[center]=p[109]+Edge{109,neighbor,opposite}.ray(x);
    V a=p[center]-p[neighbor],b=Edge{neighbor,axis,reference}.ray(y);
    p[endpoint]=p[neighbor]+b;
    if(cache.hit(baseRows)){++before;return;}
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S){++after;return;}
    for(int sign:{-1,1}){
        // At 233 the goal of this cover is only to discard the negative
        // root for 553. At 234 it excludes both signs on the positive chart.
        if(center==233&&sign==1)continue;
        if(q.h<S-S/1000){
            q.l=max(q.l,-S/2);
            B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
            V r=(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
            B unit(-S,S);
            p[wing]=p[neighbor]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
            if(cache.hit(rootRows))continue;
        }
        assert(depth<34);
        if(x.h-x.l>y.h-y.l){
            checkEnd(child(x,false),y,depth+1);
            checkEnd(child(x,true),y,depth+1);
        }else{
            checkEnd(x,child(y,false),depth+1);
            checkEnd(x,child(y,true),depth+1);
        }
        return;
    }
    ++after;
}

int main(){
    int prec;cin>>prec>>center;assert(cin&&prec==bits&&(center==233||center==234));
    neighbor=center==233?110:115;
    opposite=center==233?69:78;
    other=center==233?234:233;
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    endpoint=center==233?552:591;
    axis=center==233?232:235;
    reference=center==233?111:116;
    wing=center==233?553:590;
    read_rows(rows);read_rows(baseRows);read_rows(rootRows);
    cache.setup();
    int n;cin>>n;assert(cin&&n>0&&n<50);
    vector<Arc> second;
    for(int i=0;i<n;i++){
        auto x=read_arc();visit(x);
        if(center==234&&x.d==1)second.push_back(x);
    }
    if(center==233)second.push_back({-1,532*S/1000,(553*S+999)/1000});
    string extra;assert(!(cin>>extra));
    assert(2*(closed+kept)-calls==n);
    cout<<"turn "<<center<<" eliminated / retained "<<closed<<" "<<kept<<endl;
    assert(!second.empty());
    for(auto x:second)for(int d:{-1,1})for(int sign:{-1,1})
        checkEnd(x,sign<0?Arc{d,-S,0}:Arc{d,0,S});
    assert(2*(before+after)-nodes==4*int(second.size()));
    cout<<"turn "<<endpoint<<" leaves before / after root "<<before<<" "<<after<<endl;
}
