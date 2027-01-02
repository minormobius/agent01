// No use of 534, 535 or the rest of the fan at 313.
#define SEVEN_RESTORE344
#define SEVEN_FAR_LIBRARY
#define SEVEN_TURN535
#include "long_straight_far569.cpp"

namespace far_side {
int restore(){
    int prec;
    cin>>prec;
    assert(cin && prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    for(auto &group:fan)read_rows(group);
    for(int i=0;i<3;i++)read_rows(rows[i]);
    for(auto &group:contact)read_rows(group);
    read_rows(bridge);
    vector<Case> central;
    read_rows(central);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    for(int s:{-1,1})for(Arc z:{Arc{s,0,S},Arc{s,-S,0}})all.push_back(z);

    // Projection with only the old sites in the smaller support.
    for(auto y:all)
        for(Arc x:{Arc{1,-S,0},Arc{1,0,S},Arc{-1,-S,lower344},Arc{-1,116*h,S}})
            if(!projection::block(x,y,42))return 1;
    for(auto x:all)
        for(Arc y:{Arc{-1,-19*h,0},Arc{-1,0,S},Arc{1,-S,0},Arc{1,0,80*h}})
            if(!projection::block(x,y,42))return 1;
    cout<<"344 projection, sectors "<<projection::count344<<" "<<projection::sectors<<endl;
    for(auto x:all)for(auto y:all)if(y.d==-1)for(auto z:all)
        if(!test(x,y,z,Project,66))return 1;
    cout<<"569 projection, retained "<<boxes<<" "<<kept<<endl;
    if(!band(Alone,76,80)||!band(Large,99,last_x)||!band(Small,first_x,39))return 1;
    assert(kept && covered344 && !calls313);
    // Only this last step assumes that the 313--415 bridge exists.
    if(!block313({1,-100*h,-27*h},20)||!block313({1,0,126*h},20))return 1;
    cout<<"313 bridge against old faces "<<calls313<<endl;
    bridge.swap(central);
    if(!band(Middle,80,99))return 1;
    assert(covered313 && parts==206);
    return 0;
}
}
int main(){return far_side::restore();}
