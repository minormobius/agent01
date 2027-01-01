// Full 239, 241 outside its projected interval, or 239 together with
// a free bridge over 241--392 in that interval. One test per process.
#include "long_straight_refine.hpp"
Cache cache;
vector<Case> rows,first,second,against;
int mode,center,calls,leaves,emptyRoots;
Edge leftEdge,rightEdge;

bool blocked(Arc x,int depth){
    tip(620,{241,392,127},x);
    if(cache.hit(against))return true;
    return depth>0&&blocked(child(x,false),depth-1)&&blocked(child(x,true),depth-1);
}

void visit(Arc x,Arc y,int depth=0){
    assert(++calls<200000);
    V a=tip(617,leftEdge,x),b=tip(618,rightEdge,y);
    if(cache.hit(first)||cache.hit(second)){++leaves;return;}
    for(int s:{1,-1}){
        int z=root(619,center,a,b,s);
        if(z<0){++leaves;++emptyRoots;return;}
        if(z){
            V r=p[619]-p[center];
            B u(-S,S);
            p[619]=p[center]+V{meet(r.x,u),meet(r.y,u),meet(r.z,u)};
            if(cache.hit(rows))continue;
            if(mode==2&&blocked({1,210*S/1000,(330*S+999)/1000},12))continue;
        }
        assert(depth<46);
        for(bool h:{false,true}){
            if(x.h-x.l>=y.h-y.l)visit(child(x,h),y,depth+1);
            else visit(x,child(y,h),depth+1);
        }
        return;
    }
    ++leaves;
}

int main(){
    int prec;cin>>prec>>mode;assert(cin&&prec==bits&&0<=mode&&mode<=2);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(rows);
    if(mode==2)read_rows(against);
    string extra;assert(!(cin>>extra));
    cache.setup();
    for(auto row:rows){
        int mask=0;
        for(int term:row)for(int j:keys[abs(term)-1])if(j>=617)mask|=1<<(j-617);
        if(mask==1)first.push_back(row);
        if(mask==2)second.push_back(row);
    }
    vector<Arc> circle={{-1,-S,0},{-1,0,S},{1,-S,0},{1,0,S}},leftArcs=circle;
    if(mode==1){
        center=241;leftEdge={241,392,127};rightEdge={241,601,126};
        leftArcs.back().h=(210*S+999)/1000;
        leftArcs.push_back({1,330*S/1000,S});
    }else{
        center=239;leftEdge={239,592,125};rightEdge={239,391,124};
    }
    for(auto x:leftArcs)for(auto y:circle)visit(x,y);
    assert(size_t(2*leaves-calls)==leftArcs.size()*circle.size());
    cout<<"contact or bridge leaves "<<leaves-emptyRoots<<" infeasible "<<emptyRoots<<endl;
}
