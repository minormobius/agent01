// Necessary ranges on an old circle. Keep unresolved cells at the mesh limit.
#include "long_straight_refine.hpp"

int t,i,j,c,a,k,b,l;
Cache cache;
vector<Case> first,second,last;
Z step;

// Optional necessary tests on individual new bridge tips. Unresolved
// branches always keep the old angle. Only call with all old roots placed.
vector<pair<Edge,vector<Case>>> bridges;
bool blocked(Arc z,const Edge &edge,const vector<Case> &rows,int depth){
    tip(617,edge,z);
    if(cache.hit(rows))return true;
    return depth && blocked(child(z,false),edge,rows,depth-1) &&
                    blocked(child(z,true),edge,rows,depth-1);
}
bool impossible(){
    for(const auto &[edge,rows]:bridges){
        if(blocked({1,-S,0},edge,rows,10) && blocked({1,0,S},edge,rows,10) &&
           blocked({-1,-S,0},edge,rows,10) && blocked({-1,0,S},edge,rows,10))
            return true;
    }
    return false;
}

void visit(Arc z){
    V ray=tip(t,{i,j,c},z);
    if(cache.hit(first))return;
    // Usually b is attached to j,t,l. In the alternate charts for
    // 332 and 334 it depends on a instead, with centers k,a,l.
    bool chain=t==429||t==522;
    int o=chain?k:j, u=chain?a:t;
    for(int r:{-1,1}){
        int ok=root(a,i,ray,p[k]-p[i],r);
        if(ok<0)break;
        if(ok && z.h-z.l<=S/512)p[a]=refine(p[a],p[i],p[t],p[k],B(1));
        if(ok && cache.hit(second))continue;
        for(int s:{-1,1}){
            bool ready=ok;
            if(b && ok){
                int status=root(b,o,p[u]-p[o],p[l]-p[o],s);
                if(status<0)break;
                if(status && z.h-z.l<=S/512)p[b]=refine(p[b],p[o],p[u],p[l],B(1));
                if(status && cache.hit(last))continue;
                ready=status;
            }
            if(z.h-z.l>step){
                // Both signs are recomputed in both children.
                for(bool high:{false,true})visit(child(z,high));
                return;
            }
            assert(z.h-z.l==step && z.l%step==0);
            if(ready && impossible()){
                if(!b)break;
                continue;
            }
            cout<<z.d<<" "<<r<<" "<<(b?s:0)<<" "<<z.l/step<<"\n";
            if(!b)break;
        }
    }
}

int main(){
    int prec;
    cin>>prec>>t>>i>>j>>c>>a>>k>>b>>l;
    assert(cin&&prec==bits);
    for(int z:{t,i,j,c,a,k,b,l})assert(0<=z&&z<617);
    step=S/(t==429?4096:t==522?1024:2048);
    for(int q=0;q<617;q++)for(B *v:{&p[q].x,&p[q].y,&p[q].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*v=B(lo,hi);
    }
    read_rows(first);
    read_rows(second);
    if(b)read_rows(last);
    int count;cin>>count;assert(cin && 0<=count && count<=6);
    while(count--){
        Edge edge;
        cin>>edge.t>>edge.i>>edge.j;
        for(int x:{edge.t,edge.i,edge.j})assert(cin && 0<=x && x<617);
        bridges.emplace_back();
        bridges.back().first=edge;
        read_rows(bridges.back().second);
    }
    cin>>ws;assert(cin.eof());
    cache.setup();
    for(int d:{-1,1})for(Arc z:{Arc{d,-S,0},Arc{d,0,S}})visit(z);
}
