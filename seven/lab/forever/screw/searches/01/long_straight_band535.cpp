// Two necessary fan projections while the old turn at 534 varies.
#define SEVEN_PROJECTION_LIBRARY
#include "long_straight_switch313.cpp"

namespace moving {
constexpr Z h=S/128;
vector<Arc> all;
V saved;
struct Bounds { int lo,hi,a,b,c,g; };
const Bounds table[]={
    {-469,-421,100,0,26,2}, {-421,-385,110,0,27,1},
    {-385,-349,118,0,28,0}, {-349,-307,103,0,31,-2},
    {-307,-265,101,4,33,-4}, {-265,-229,100,30,35,-5}
};
long long n313,n344,nsector,parts;

bool close_return=false;

bool prove(Arc turn, Bounds w){
    p[534]=saved;
    V u=Edge{207,313,534}.ray(turn);
    p[534]=p[207]+u;
    int ok=root(535,207,u,p[314]-p[207],-1);
    if(ok<0)return true;
    if(!ok)return false;
    for(int i=0;i<3;i++)p[535]=refine(p[535],p[207],p[534],p[314],B(1));
    for(auto y:all){
        if(close_return){
            if(!price::cover({1,-w.b*h,0},y,42))return false;
            continue;
        }
        for(Arc x:{Arc{1,-w.a*h,-w.b*h},Arc{1,0,S},Arc{-1,-S,-w.c*h}})
            if(!price::cover(x,y,42))return false;
        for(Arc x:{Arc{1,-S,0},Arc{1,0,S},Arc{-1,-S,w.g*h},Arc{-1,116*h,S}})
            if(!projection::block(x,y,42))return false;
    }
    if(close_return)return true;
    for(auto x:all)
        for(Arc y:{Arc{-1,-19*h,0},Arc{-1,0,S},Arc{1,-S,0},Arc{1,0,80*h}})
            if(!projection::block(x,y,42))return false;
    return true;
}

bool split(Arc turn,Bounds w,int depth){
    price::visits=projection::count344=projection::sectors=0;
    if(prove(turn,w)){
        ++parts;
        n313+=price::visits; n344+=projection::count344; nsector+=projection::sectors;
        return true;
    }
    if(!depth){cerr<<"unresolved at "<<double(turn.l)*2048/S<<endl;return false;}
    return split(child(turn,false),w,depth-1)&&split(child(turn,true),w,depth-1);
}

void read_input(){
    int prec;
    cin>>prec;
    assert(cin && prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*v=B(lo,hi);
    }
    for(auto &group:price::rows)read_rows(group);
    for(int i=0;i<3;i++)read_rows(rows[i]);
    cin>>ws;assert(cin.eof());
    saved=p[534];
    cache.setup();price::cache.setup();
    for(int s:{-1,1})for(Arc z:{Arc{s,0,S},Arc{s,-S,0}})all.push_back(z);
    price::a={313,415,206};price::b={313,534,207};
}

int run(){
    read_input();
    int end=-469;
    for(auto w:table){
        assert(w.lo==end && w.lo<w.hi);
        end=w.hi;
        for(int j=w.lo;j<w.hi;j+=6)
            if(!split({-1,j*(S/2048),min(w.hi,j+6)*(S/2048)},w,8))return 1;
        cout<<"through "<<end<<" cumulative "<<parts<<" "<<n313<<" "<<n344<<" "<<nsector<<endl;
    }
    assert(end==-229);
    return 0;
}
}
#ifndef SEVEN_BAND535_LIBRARY
int main(){return moving::run();}
#endif
