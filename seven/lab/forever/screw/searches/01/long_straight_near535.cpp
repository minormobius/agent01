// Elbow proof with a free 534,535 pair on the projected negative chart.
#include "long_straight_refine.hpp"
namespace near_turn {
vector<Case> moving_rows;
vector<pair<V,V>> bands;
Cache hits;
void prepare(){
    read_rows(moving_rows);
    hits.setup();
    V saved=p[534];
    for(int i=-469;i<-229;i+=6){
        p[534]=saved;
        V u=Edge{207,313,534}.ray({-1,i*(S/2048),(i+6)*(S/2048)});
        p[534]=p[207]+u;
        int ok=root(535,207,u,p[314]-p[207],-1);
        assert(ok==1);
        for(int j=0;j<3;j++)p[535]=refine(p[535],p[207],p[534],p[314],B(1));
        bands.push_back({p[534],p[535]});
    }
    assert(bands.size()==40);
}

bool blocked(){
    for(auto [a,b]:bands){
        p[534]=a;p[535]=b;
        if(!hits.hit(moving_rows))return false;
    }
    return true;
}
}
#define SEVEN_NEAR535
#include "long_straight_elbow569.cpp"
