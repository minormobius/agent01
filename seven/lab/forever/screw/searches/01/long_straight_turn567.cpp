// Cover the complete bridge circle over the old edge 566--567.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> rows;
int visits;

bool exclude(Arc x,int depth){
    ++visits;
    tip(617,{566,567,175},x);
    if(cache.hit(rows))return true;
    if(!depth)return false;
    return exclude(child(x,false),depth-1)&&exclude(child(x,true),depth-1);
}

int main(){
    int precision;
    cin>>precision;
    assert(cin && precision==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    read_rows(rows);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    for(int d:{1,-1})for(Arc x:{Arc{d,-S,0},Arc{d,0,S}})
        if(!exclude(x,19))return 1;
    cout<<visits<<endl;
}
