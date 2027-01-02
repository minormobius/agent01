// Conditional exclusion of 313 or 344 by the far semicircle at 569.
#define SEVEN_PROJECTION_LIBRARY
#include "long_straight_switch313.cpp"
#include <memory>

namespace far_side {
constexpr Z h=S/128;
#ifdef SEVEN_TURN535
constexpr bool moving_pair=true;
#else
constexpr bool moving_pair=false;
#endif
#ifdef SEVEN_RESTORE344
constexpr Z lower344=-16*h;
#else
constexpr Z lower344=(moving_pair?-5:1)*h;
#endif
constexpr int first_x=moving_pair?-12:8, last_x=moving_pair?128:124;
vector<Arc> all;
vector<Case> fan[4], contact[3], bridge;
long long boxes, kept, parts, calls313, calls344, trees, covered313, covered344;

bool project_tips(){
    price::a={313,415,206};
    price::b={313,534,207};
    for(auto y:all){
        for(Arc x:{Arc{1,-S,0},Arc{1,0,S},Arc{-1,-S,-27*h}})
            if(!price::cover(x,y,42))return false;
        for(Arc x:{Arc{1,-S,0},Arc{1,0,S},Arc{-1,-S,0},Arc{-1,0,h},Arc{-1,116*h,S}})
            if(!projection::block(x,y,42))return false;
    }
    for(auto x:all)
        for(Arc y:{Arc{-1,-19*h,0},Arc{-1,0,S},Arc{1,-S,0},Arc{1,0,80*h}})
            if(!projection::block(x,y,42))return false;
    return true;
}

void clip(int i,int center){
    B unit(-S,S);
    V v=p[i]-p[center];
    p[i]=p[center]+V{meet(v.x,unit),meet(v.y,unit),meet(v.z,unit)};
}

bool block313(Arc x,int depth){
    ++calls313;
    tip(617,{313,415,206},x);
    if(cache.hit(bridge))return true;
    return depth && block313(child(x,false),depth-1) && block313(child(x,true),depth-1);
}

// A lazily evaluated subdivision of the two tip angles at 344.
// Only old-site tests and enclosures independent of 569 may be stored.
// Test every surviving root against the current 569 every time.
struct Node {
    Arc x,y;
    V b,c,d[2];
    Alt db,dc;
    bool simple=false;
    int n=0;
    unique_ptr<Node> next[2];

    Node(Arc x,Arc y):x(x),y(y){
        ++trees;
        V u=tip(617,{344,568,176},x);
        V v=tip(618,{344,407,177},y);
        if(cache.hit(rows[0])||cache.hit(rows[1]))return;
        b=p[617]; c=p[618]; db=delta[617]; dc=delta[618];
        for(int sign:{1,-1}){
            int ok=root(619,344,u,v,sign);
            if(ok<0)return;
            if(!ok){simple=true;return;}
            clip(619,344);
            if(!cache.hit(rows[2]))d[n++]=p[619];
        }
    }

    bool block(int depth){
        ++calls344;
        if(!simple&&!n)return true;
        p[617]=b; p[618]=c; delta[617]=db; delta[618]=dc;
        if(cache.hit(contact[0])||cache.hit(contact[1]))return true;
        bool split=simple;
        for(int i=0;i<n&&!split;i++){
            p[619]=d[i];
            if(!cache.hit(contact[2]))split=true;
        }
        if(!split)return true;
        if(!depth)return false;
        bool first=width(x)>=width(y);
        for(bool high:{false,true}){
            bool k=first?high:!high;
            if(!next[k])next[k]=make_unique<Node>(first?child(x,k):x,first?y:child(y,k));
            if(!next[k]->block(depth-1))return false;
        }
        return true;
    }
};

bool block344(){
    static Node left({-1,lower344,116*h},{-1,-S,-19*h});
    static Node right({-1,lower344,116*h},{1,80*h,S});
    return left.block(20) && right.block(20);
}

enum Task { Project, Small, Middle, Large, Alone };

bool incompatible313(Arc x){
    if(!moving_pair)return block313({-1,-27*h,S},12);
    if(!block313({-1,-35*h,S},12)||!block313({1,-S,-100*h},12))return false;
    // For x>=80 leave the short return to 206 open. Check it too
    // on the entire preceding interval (including the endpoint).
    return x.h>80*h || block313({1,-30*h,0},12);
}

bool test(Arc x,Arc y,Arc z,Task task,int depth){
    if(++boxes>3000000)return false;
    tip(591,{569,568,176},x);
    if(cache.hit(fan[0]))return true;
    V b=tip(590,{569,345,176},y);
    if(cache.hit(fan[1]))return true;
    V u=tip(592,{569,591,568},z);
    if(cache.hit(fan[2]))return true;
    if(task==Project && x.d==-1 && x.l>=first_x*h && x.h<=last_x*h && y.l>=-16*h && y.h<=0){
        bool positive=z.d==1 ? z.l>=80*h : z.h<=-80*h;
        bool negative=z.d==1 ? z.h<=-80*h : z.l>=80*h;
        if((x.h<=39*h && negative) || (x.l>=76*h && positive)){
            ++kept;
            return true;
        }
    }
    for(int sign:{1,-1}){
        int ok=root(593,569,u,b,sign);
        if(ok<0)return true;
        if(ok){
            clip(593,569);
            if(cache.hit(fan[3]))continue;
            if(width(x)<=S/32){
                for(int j=0;j<2;j++)p[593]=refine(p[593],p[569],p[592],p[590],B(1));
                if(cache.hit(fan[3]))continue;
                if(task==Middle && incompatible313(x)){++covered313;continue;}
                if((task==Small || task==Large) && block344()){++covered344;continue;}
            }
        }
        if(!depth)return false;
        for(bool high:{false,true}){
            Arc a=x,b=y,c=z;
            if(width(x)>=width(y)&&width(x)>=width(z))a=child(x,high);
            else if(width(z)>=width(y))c=child(z,high);
            else b=child(y,high);
            if(!test(a,b,c,task,depth-1))return false;
        }
        return true;
    }
    return true;
}

bool band(Task task,int start,int stop){
    for(int i=start;i<stop;i++)for(int d:{1,-1}){
        Arc z=(d==1)==(task!=Small)?Arc{d,80*h,S}:Arc{d,-S,-80*h};
        if(!test({-1,i*h,(i+1)*h},{-1,-16*h,0},z,task,48))return false;
        ++parts;
    }
    cout<<"band "<<start<<" "<<stop<<" cumulative "<<boxes<<" "<<covered313<<" "
        <<covered344<<" "<<calls313<<" "<<calls344<<" "<<trees<<endl;
    return true;
}

int run(){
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
    for(auto &group:price::rows)read_rows(group);
    for(int i=0;i<3;i++)read_rows(rows[i]);
    for(auto &group:contact)read_rows(group);
    read_rows(bridge);
    cin>>ws;
    assert(cin.eof());
    cache.setup();price::cache.setup();
    for(int s:{-1,1})for(Arc z:{Arc{s,0,S},Arc{s,-S,0}})all.push_back(z);
    if(!moving_pair && !project_tips())return 1;
    cout<<"313,344 visits and sectors "<<price::visits<<" "
        <<projection::count344<<" "<<projection::sectors<<endl;
    for(auto x:all)for(auto y:all)if(y.d==-1)for(auto z:all)
        if(!test(x,y,z,Project,66))return 1;
    cout<<"569 visits, retained "<<boxes<<" "<<kept<<endl;
    int cut=moving_pair?99:101;
    if(!band(Middle,76,cut)||!band(Large,cut,last_x)||!band(Small,first_x,39))return 1;
    assert(kept && parts==(moving_pair?206:158) && covered313 && covered344);
    return 0;
}
}
#ifndef SEVEN_FAR_LIBRARY
int main(){return far_side::run();}
#endif
