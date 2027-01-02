// Two independent fans. Their bridge tips stay fixed, their interiors are free.
#include "long_straight_refine.hpp"

struct Box { Arc x; int sign; };
Cache cache;
int calls, visits;
vector<Case> between;

struct Fan {
    Edge axis;
    int other, id;
    vector<Case> first, both;
    vector<Box> live;

    // 0 asks for a split. -1 rules out the entire signed arc.
    int place(Box b){
        Arc x=b.x;
        V a=tip(id,axis,x);
        if(cache.hit(first))return -1;
        int t=axis.t;
        int ok=root(id+1,t,a,p[other]-p[t],b.sign);
        if(ok!=1)return ok;
        p[id+1]=refine(p[id+1],p[t],p[id],p[other],B(1));
        return cache.hit(both)?-1:1;
    }

    void screen(Box b){
        ++calls;
        if(place(b)<0)return;
        if(b.x.h-b.x.l<=S/64){
            live.push_back(b);
            return;
        }
        for(bool hi:{false,true})screen({child(b.x,hi),b.sign});
    }
} fans[2];

bool cover(Box a,Box b,int depth){
    if(++visits>100000)return false;
    int left=fans[0].place(a);
    if(left<0)return true;
    int right=fans[1].place(b);
    if(right<0)return true;
    if(left && right && cache.hit(between))return true;
    if(!depth)return false;
    for(bool hi:{false,true}){
        Box u=a,v=b;
        if(a.x.h-a.x.l>=b.x.h-b.x.l)u.x=child(a.x,hi);
        else v.x=child(b.x,hi);
        if(!cover(u,v,depth-1))return false;
    }
    return true;
}

int main(){
    int prec,n;
    cin>>prec>>n;
    assert(cin && prec==bits && n>0 && n<=617);
    for(int i=0;i<n;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;
        cin>>l>>h;
        assert(cin);
        *v=B(l,h);
    }
    int next=617;
    for(auto &f:fans){
        f.id=next;
        next+=2;
        auto &[t,i,j]=f.axis;
        cin>>t>>i>>j>>f.other;
        assert(cin);
        for(int k:{t,i,j,f.other})assert(k>=0 && k<n);
        read_rows(f.first);
        read_rows(f.both);
    }
    read_rows(between);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    for(auto &f:fans)for(int d:{1,-1})for(int s:{1,-1})
        for(Arc x:{Arc{d,-S,0},Arc{d,0,S}})f.screen({x,s});
    for(Box a:fans[0].live)for(Box b:fans[1].live)
        if(!cover(a,b,48))return 1;
    cout<<calls<<" "<<fans[0].live.size()<<" "<<fans[1].live.size()<<" "<<visits<<endl;
}
