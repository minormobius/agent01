// Allow 600 to turn about 126--240 from 125. At every pair of old
// angles, 601 may take either root. Each fan starts on two full circles.
#include "long_straight_refine.hpp"

Cache cache;
vector<Case> frontRows,backRows,rows,first,second;
vector<Arc> circle;
int leaves,calls,limit,attempts;

bool test(Arc x,Arc y,int depth){
    assert(++calls<30000000);
    if(calls>limit)return false;
    V a=tip(617,{240,593,125},x),b=tip(618,{240,600,126},y);
    if(cache.hit(first)||cache.hit(second))return true;
    for(int s:{1,-1}){
        int z=root(619,240,a,b,s);
        if(z<0)return true;
        if(z){
            V r=p[619]-p[240];
            B unit(-S,S);
            p[619]=p[240]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
            if(cache.hit(rows))continue;
        }
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return test(child(x,false),y,depth-1)&&test(child(x,true),y,depth-1);
        return test(x,child(y,false),depth-1)&&test(x,child(y,true),depth-1);
    }
    return true;
}

bool attempt(Arc x,Arc y,int depth){
    V a=tip(600,{126,240,125},x);
    if(cache.hit(frontRows))return true;
    tip(593,{125,240,126},y);
    for(int sign:{1,-1}){
        int z=root(601,126,a,p[241]-p[126],sign);
        if(z<0)return true;
        if(!z)return false;
        if(cache.hit(backRows))continue;
        p[601]=refine(p[601],p[126],p[600],p[241],B(1));
        if(cache.hit(backRows))continue;
        // Exhausting an inner budget forces a split of the old angles.
        if(depth<5)return false;
        limit=calls+(depth<8?1400:depth<14?5500:80000);
        for(auto l:circle)for(auto r:circle)if(!test(l,r,depth<8?16:36))return false;
    }
    return true;
}

void sweep(Arc x,Arc y,int depth=0){
    assert(++attempts<50000);
    if(attempt(x,y,depth)){++leaves;return;}
    assert(depth<24);
    for(bool h:{false,true}){
        if(depth<5||x.h-x.l>=y.h-y.l)sweep(child(x,h),y,depth+1);
        else sweep(x,child(y,h),depth+1);
    }
}

int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(frontRows);read_rows(backRows);read_rows(rows);
    string extra;assert(!(cin>>extra));
    cache.setup();
    for(auto row:rows){
        int mask=0;
        for(int term:row)for(int j:keys[abs(term)-1])if(j>=617)mask|=1<<(j-617);
        if(mask==1)first.push_back(row);
        if(mask==2)second.push_back(row);
    }
    for(int d:{-1,1}){
        circle.push_back({d,-S,0});
        circle.push_back({d,0,S});
    }
    for(auto x:circle)sweep(x,{1,70*S/1000,(175*S+999)/1000});
    assert(2*leaves-attempts==4);
    cout<<"240 with 600 and 601 free, old leaves "<<leaves<<" fan visits "<<calls<<endl;
}
