#include "long_straight_refine.hpp"
#include <deque>
#include <memory>
#include <string_view>

Cache cache;
vector<Case> check[7];
int calls,leaves,old,nodes;

// Each node belongs to just one fan. Cache only checks independent of
// the other fan. A surviving sign stores an enclosure of the last point.
// A crossing between fans may close a product, never either factor.
struct Box{
    Arc x,y;
    int k;
    int t;
    int count=0;
    V a,b,z[2];
    Alt d,e;
    unique_ptr<Box> l,r;
    Box(Arc x,Arc y,int t,int base=617):x(x),y(y),k(base),t(t){
        ++nodes;
        int i=k==617?0:3;
        Edge first, second;
        switch(t){
            case 326: first={326,420,219}; second={326,510,220}; break;
            case 333: first={333,429,187}; second={333,523,188}; break;
            case 334: first={334,560,186}; second={334,429,187}; break;
            case 337: first={337,428,184}; second={337,558,183}; break;
            default: abort();
        }
        V u=tip(k,first,x),v=tip(k+1,second,y);
        a=p[k]; b=p[k+1]; d=delta[k];e=delta[k+1];
        if(cache.hit(check[i])||cache.hit(check[i+1]))return;
        for(int s:{1,-1}){
            int ok=root(629,t,u,v,s);
            if(ok<0)return;
            B unit(-S,S);
            // An unresolved root gives one outer bound for BOTH signs.
            V w=ok?p[629]-p[t]:V{unit,unit,unit};
            p[k+2]=p[t]+V{meet(w.x,unit),meet(w.y,unit),meet(w.z,unit)};
            if(!cache.hit(check[i+2]))z[count++]=p[k+2];
            if(!ok)break;
        }
    }
    Z size()const{return max(x.h-x.l,y.h-y.l);}
    void set(){
        p[k]=a;p[k+1]=b;delta[k]=d;delta[k+1]=e;
    }
    void split(){
        if(l)return;
        if(x.h-x.l>=y.h-y.l){
            l=make_unique<Box>(child(x,false),y,t,k);
            r=make_unique<Box>(child(x,true),y,t,k);
        }else{
            l=make_unique<Box>(x,child(y,false),t,k);
            r=make_unique<Box>(x,child(y,true),t,k);
        }
    }
    // Look ahead on a single fan. False requires two dead children
    // or a node already excluded. True permits an unresolved node.
    int live=0;
    bool viable(int depth){
        if(!count)return false;
        if(depth<=live)return true;
        split();
        if(l->viable(depth-1)||r->viable(depth-1)){live=depth;return true;}
        count=0;return false;
    }
};
bool contact(Box &a,Box &b){
    a.set();b.set();
    for(int j=0;j<a.count;j++)for(int k=0;k<b.count;k++){
        p[619]=a.z[j];p[622]=b.z[k];
        if(!cache.hit(check[6]))return false;
    }
    return true;
}
bool visit(Box &a,Box &b,int depth){
    ++calls;
    if(!a.count||!b.count){++old;return true;}
    if(!a.viable(5)||!b.viable(b.t==337?24:b.t==326?10:5)){++old;return true;}
    if(contact(a,b)){++leaves;return true;}
    if(!depth||calls>300000)return false;
    if(a.size()>=b.size()){
        a.split();
        return visit(*a.l,b,depth-1)&&visit(*a.r,b,depth-1);
    }
    b.split();
    return visit(a,*b.l,depth-1)&&visit(a,*b.r,depth-1);
}
int rows(){
    int n;cin>>n;assert(cin&&n>0);return n;
}
int main(int argc,char** argv){
    assert(argc==1||argc==2);
    string_view option=argc==1?"":argv[1];
    assert(option.empty()||option=="--326"||option=="--337"||option=="--against326");
    int center=option=="--326"?326:334;
    int neighbor=option=="--against326"?326:option=="--337"?337:333;
    int prec;
    cin>>prec;
    assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    for(auto &g:check)for(int n=rows();n;--n){
        Case c;
        for(int& i:c){cin>>i;assert(cin&&i>=0&&i<=622);}
        g.push_back(terms(c));
    }
    vector<Arc> xs,ys;
    for(auto list:{&xs,&ys})for(int n=rows();n;--n)list->push_back(read_arc());
    cache.setup();
    deque<Box> core;
    for(auto x:xs)for(auto y:ys)core.emplace_back(x,y,neighbor,620);
    int n=rows();
    for(int i=0;i<n;i++){
        auto x=read_arc(),y=read_arc();
        assert(x.d==(neighbor==333?-1:1));
        Box a(x,y,center);
        for(auto &b:core)if(!visit(a,b,46))return 1;
    }
    cin>>ws;
    assert(cin.eof()&&calls==2*(old+leaves)-int(core.size())*n);
    cout<<"nodes "<<nodes<<" local "<<old<<" cross "<<leaves<<" visits "<<calls<<endl;
}
