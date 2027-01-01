// Project the 232 turn from the old geometry around 387. Then discard
// 387 and check both projected intervals against the turn of 553.
#include "long_straight_angles.hpp"
Cache cache;
vector<Case> projection,oldrows,newrows,first,second,third;
vector<Arc> starts,aa,bb,turns;
int outer,inner,byold,byfan,cut,kept;
const Arc bands[]={{-1,-(341*S+999)/1000,-340*S/1000},
                   {-1,-(231*S+999)/1000,-212*S/1000}};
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

void project(Arc y,int depth=0){
    for(auto band:bands)if(y.d==band.d&&y.l>=band.l&&y.h<=band.h){
        ++kept;return;
    }
    p[232]=p[110]+Edge{110,111,69}.ray(y);
    for(int sign:{-1,1}){
        int z=sphere(387,111,p[232]-p[111],p[378]-p[111],sign);
        if(z<0||(z&&cache.hit(projection)))continue;
        assert(depth<24);
        project(child(y,false),depth+1);
        project(child(y,true),depth+1);
        return;
    }
    ++cut;
}

bool test(Arc x,Arc y,int depth){
    assert(++inner<2000000);
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    if(cache.hit(first)||cache.hit(second)||cache.hit(third))return true;
    for(int s:{1,-1}){
        int z=sphere(619,233,a,b,s);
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
void visit(Arc x,Arc y,int d=0){
    ++outer;
    V a=Edge{110,233,109}.ray(x),b=Edge{110,111,69}.ray(y);
    p[553]=p[110]+a;p[232]=p[110]+b;
    bool F=false;
    for(int s:{-1,1}){
        int z=sphere(552,110,a,b,s);
        if(z<0)continue;
        if(z&&cache.hit(oldrows))continue;
        if(z&&sweep(d<6?14:d<14?22:34)){F=true;continue;}
        assert(d<32);
        if(x.h-x.l>=y.h-y.l){visit(child(x,false),y,d+1);visit(child(x,true),y,d+1);}
        else{visit(x,child(y,false),d+1);visit(x,child(y,true),d+1);}
        return;
    }
    if(F)++byfan;else ++byold;
}
int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);}
    read_rows(projection);read_rows(oldrows);read_rows(newrows);
    for(auto row:newrows){
        int mask=0;
        for(int term:row)for(int j:keys[abs(term)-1])if(j>=617)mask|=1<<(j-617);
        if(mask==1)first.push_back(row);
        if(mask==2)second.push_back(row);
        if(mask==3)third.push_back(row);
    }
    cache.setup();
    for(auto arcs:{&starts,&aa,&bb,&turns}){
        int n;cin>>n;assert(cin&&n>0&&n<50);
        while(n--)arcs->push_back(read_arc());
    }
    string extra;assert(!(cin>>extra));
    for(auto y:turns)project(y);
    cout<<"232 projection, eliminated / retained leaves "<<cut<<" "<<kept<<endl;
    for(auto band:bands){
        byold=byfan=outer=inner=0;
        for(auto x:starts)visit(x,band);
        assert(2*(byold+byfan)-outer==int(starts.size()));
        cout<<"old / fan leaves, inner visits "<<byold<<" "<<byfan<<" "<<inner<<endl;
    }
}
