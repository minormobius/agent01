// Bound the two moving vertices of an old hinge, before adding the new fans.
#include "long_straight_refine.hpp"

int a,b,i,j,c,k;
vector<Case> first, both;
Cache cache;
int visits, kept[2];

bool visit(Arc z,int depth){
    ++visits;
    V x=tip(a,{i,j,c},z);
    if(cache.hit(first))return true;
    // Only generate roots once the input intervals are reasonably narrow.
    if(depth>=3){
        bool resolved=true;
        for(int sign:{1,-1}){
            int ok=root(b,i,x,p[k]-p[i],sign);
            if(ok<0)return true;
            if(!ok){resolved=false;break;}
            if(cache.hit(both))continue;
            Z l=1000*z.l,h=1000*z.h;
            if(sign==1){
                if(a==523 && z.d==-1 && l>=40*S && h<=180*S){++kept[0];continue;}
                if(a==558 && z.d==-1 && l>=-980*S && h<=-790*S){++kept[0];continue;}
                if(a==558 && z.d==1 && l>=700*S && h<=764*S){++kept[1];continue;}
            }
            resolved=false;
            break;
        }
        if(resolved)return true;
    }
    return depth<12 && visit(child(z,false),depth+1) && visit(child(z,true),depth+1);
}

int main(){
    int prec;
    cin>>prec>>a>>i>>j>>c>>b>>k;
    assert(cin && prec==bits);
    assert((a==523 && i==188 && j==333 && c==187 && b==522 && k==332) ||
           (a==558 && i==183 && j==337 && c==184 && b==559 && k==338));
    for(int t=0;t<617;t++)for(B *v:{&p[t].x,&p[t].y,&p[t].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(first);
    read_rows(both);
    cin>>ws;assert(cin.eof());
    cache.setup();
    for(int d:{-1,1})for(Arc z:{Arc{d,-S,0},Arc{d,0,S}})
        if(!visit(z,0))return 1;
    assert(kept[0] && (a==523 || kept[1]));
    cout<<"hinge "<<a<<" visits "<<visits<<" retained tests "<<kept[0]<<" "<<kept[1]<<endl;
}
