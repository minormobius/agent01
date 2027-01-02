// Project the positive chart on 345--569 and cover the resulting 568 fans.
#define SEVEN_PRICE_LIBRARY
#include "long_straight_price569.cpp"

namespace elbow {
#ifdef SEVEN_NEAR535
constexpr int first_x=23;
#else
constexpr int first_x=25;
#endif
vector<Arc> arcs;
long long boxes, sectors, kept, cells, cost;

// Test the broken path U,V,B against F,W,A. Origins at 569.
// B is on the positive chart from A and B=A violates injectivity.
bool cone(){
    V w=p[568]-p[569],a=p[176]-p[569],f=p[617]-p[569];
    V u=p[619]-p[569],v=p[620]-p[569],b=p[618]-p[569];
    V n=w-a*half,m=w-f*half;
    if(delta[618].k!=176)return false;
    V diff=delta[618].dir;
    return det(w,f,a).l>0 && det(w,f,u).l>0 && det(w,u,a).l>0 &&
           det(w,diff,a).h<0 && w.dot(diff).l>0 &&
           n.dot(u).l>0 && n.dot(v).l>0 &&
           m.dot(u).l>0 && m.dot(v).l>0 && m.dot(b).l>0;
}

bool project(Arc x,Arc y,Arc z,int depth){
    if(++boxes>3000000)return false;
    tip(617,{569,568,176},x);
    if(cache.hit(rows[0]))return true;
    V b=tip(618,{569,345,176},y);
    if(cache.hit(rows[1]))return true;
    V u=tip(619,{569,617,568},z);
    if(cache.hit(rows[2]))return true;
#ifdef SEVEN_NEAR535
    if(near_turn::blocked())return true;
#endif
    if(x.d==-1 && x.l>=first_x*S/32 && z.d==1 && z.l>=20*S/32 && z.h<=23*S/32){
        ++kept;
        return true;
    }
    for(int sign:{1,-1}){
        int ok=root(620,569,u,b,sign);
        if(ok<0)return true;
        if(ok){
            B unit(-S,S);
            V v=p[620]-p[569];
            p[620]=p[569]+V{meet(v.x,unit),meet(v.y,unit),meet(v.z,unit)};
            if(cache.hit(rows[3]))continue;
            if(cone()){
                ++sectors;
                continue;
            }
        }
        if(!depth)return false;
        if(width(x)>=width(y)&&width(x)>=width(z))
            return project(child(x,false),y,z,depth-1)&&project(child(x,true),y,z,depth-1);
        if(width(z)>=width(y))
            return project(x,y,child(z,false),depth-1)&&project(x,y,child(z,true),depth-1);
        return project(x,child(y,false),z,depth-1)&&project(x,child(y,true),z,depth-1);
    }
    return true;
}

bool fan568(Arc x,Arc z){
    // Reverse the common axis. The first vertex after 630 in the
    // 569 link has local label 590, the common tip has label 617.
    Arc rev{-1,-x.h,-x.l};
    tip(617,{568,569,176},rev);
    tip(590,{569,617,568},z);
    visits=0;
    for(auto y:arcs)for(auto v:arcs)if(!cover(rev,y,v,25))return false;
    cost+=visits;
    ++cells;
    return true;
}

bool split(Arc x,Arc z,int depth){
    if(fan568(x,z))return true;
    if(!depth)return false;
    for(bool hi:{false,true}){
        if(width(x)>=width(z)){
            if(!split(child(x,hi),z,depth-1))return false;
        }else if(!split(x,child(z,hi),depth-1))return false;
    }
    return true;
}

int run(){
    int prec;
    cin>>prec>>t;
    assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    for(int i=0;i<(t<379?3:4);i++)read_rows(rows[i]);
#ifdef SEVEN_NEAR535
    if(t==569)near_turn::prepare();
#endif
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    for(int d:{1,-1})for(Arc a:{Arc{d,0,S},Arc{d,-S,0}})arcs.push_back(a);
    if(t==569){
        for(auto x:arcs)for(auto y:arcs)if(y.d==1)for(auto z:arcs)
            if(!project(x,y,z,66))return 1;
        assert(kept&&sectors);
        cout<<"569 visits, wedge tests used, retained "<<boxes<<" "<<sectors<<" "<<kept<<endl;
    }else if(t==568){
        j=569;k=344;c=176;
        for(int i=first_x;i<32;i++)for(int n=20;n<23;n++){
            Arc x{-1,i*(S/32),(i+1)*(S/32)},z{1,n*(S/32),(n+1)*(S/32)};
            if(!split(x,z,12))return 1;
        }
        cout<<"568 rectangles, visits "<<cells<<" "<<cost<<endl;
    }else if(t==572){
        j=573;k=308;c=202;
        vector<Arc> left,right;
        for(auto a:arcs){
            screen(0,a,left);
            screen(1,a,right);
        }
        for(auto x:left)for(auto y:right)for(auto z:arcs)
            if(!cover(x,y,z,52))return 1;
        cout<<"572 visits "<<visits<<endl;
    }else{
        for(int i=0;i<3;i++)price::rows[i]=rows[i];
        price::cache.setup();
        if(t==345){
            price::a={345,566,175};price::b={345,569,176};
            for(auto x:arcs)for(auto y:arcs)if(y.d==1)
                if(!price::cover(x,y,42))return 1;
        }else{
            assert(t==311);
            price::a={311,532,205};price::b={311,531,204};
            if(!price::complete_cover())return 1;
        }
        cout<<t<<" visits "<<price::visits<<endl;
    }
    return 0;
}
}
int main(){return elbow::run();}
