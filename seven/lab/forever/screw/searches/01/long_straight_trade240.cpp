// Replay one projection or one full fan in a fresh process.
#include "long_straight_refine.hpp"

Cache cache;
vector<Case> early,late,rows,first,second;
vector<Arc> circle;
int t,leaves,visits,calls,limit,attempts;

// 593 is a new choice here. Its coincidence with 126 is forbidden.
// 592 has two possible signs about (125,593,239).
int pair_root(int sign){
    return root(592,125,p[593]-p[125],p[239]-p[125],sign);
}
void cover(Arc x,int depth=0){
    assert(++visits<200000);
    tip(593,{125,240,126},x);
    if(cache.hit(early)){++leaves;return;}
    for(int sign:{-1,1}){
        int z=pair_root(sign);
        if(z<0){++leaves;return;}
        if(z&&cache.hit(late))continue;
        assert(depth<24);
        cover(child(x,false),depth+1);
        cover(child(x,true),depth+1);
        return;
    }
    ++leaves;
}

Edge leftEdge,rightEdge;
bool test(Arc x,Arc y,int depth){
    assert(++calls<30000000);
    if(calls>limit)return false;
    V a=tip(617,leftEdge,x),b=tip(618,rightEdge,y);
    if(cache.hit(first)||cache.hit(second))return true;
    for(int s:{1,-1}){
        int z=root(619,t,a,b,s);
        if(z<0)return true;
        if(z){
            V r=p[619]-p[t];
            B unit(-S,S);
            p[619]=p[t]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
            if(cache.hit(rows))continue;
        }
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return test(child(x,false),y,depth-1)&&test(child(x,true),y,depth-1);
        return test(x,child(y,false),depth-1)&&test(x,child(y,true),depth-1);
    }
    return true;
}
bool fan(int depth){
    limit=calls+(depth<4?1800:depth<10?9000:120000);
    for(auto x:circle)for(auto y:circle)if(!test(x,y,depth<6?18:42))return false;
    return true;
}
bool attempt(Arc x,int depth){
    tip(593,{125,240,126},x);
    if(t==240)return fan(depth); // omit 592 entirely
    assert(t==239);
    if(cache.hit(early))return true;
    for(int sign:{1,-1}){
        int z=pair_root(sign);
        if(z<0)return true;
        if(!z)return false;
        if(cache.hit(late))continue;
        if(!fan(depth))return false;
    }
    return true;
}
void sweep(Arc x,int depth=0){
    assert(++attempts<50000);
    if(attempt(x,depth)){++leaves;return;}
    assert(depth<19);
    sweep(child(x,false),depth+1);
    sweep(child(x,true),depth+1);
}
int main(){
    int prec;cin>>prec>>t;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    if(t==0||t==1||t==239){read_rows(early);read_rows(late);}
    if(t>1)read_rows(rows);
    string extra;assert(!(cin>>extra));
    cache.setup();
    if(t==0||t==1){
        cover({-1,-S,0});
        if(t==0)cover({-1,0,S});
        else{
            cover({-1,0,(920*S+999)/1000});
            cover({-1,990*S/1000,S});
        }
        cover({1,-S,0});cover({1,0,(70*S+999)/1000});cover({1,175*S/1000,S});
        assert(2*leaves-visits==5+t);
        cout<<"593 projection leaves "<<leaves<<endl;
        return 0;
    }
    for(auto row:rows){
        int mask=0;
        for(int term:row)for(int j:keys[abs(term)-1])if(j>=617)mask|=1<<(j-617);
        if(mask==1)first.push_back(row);
        if(mask==2)second.push_back(row);
    }
    for(int d:{-1,1})for(int s:{-1,1})circle.push_back(s<0?Arc{d,-S,0}:Arc{d,0,S});
    if(t==234){
        leftEdge={234,386,109};rightEdge={234,590,115};
        assert(fan(20));
    }else{
        if(t==240){leftEdge={240,593,125};rightEdge={240,600,126};}
        else{assert(t==239);leftEdge={239,592,125};rightEdge={239,391,124};}
        sweep({1,70*S/1000,(175*S+999)/1000});
        assert(2*leaves-attempts==1);
    }
    cout<<"fan "<<t<<" outer leaves "<<leaves<<" inner visits "<<calls<<endl;
}
