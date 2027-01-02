// Cover U at 569 and both V roots. For every surviving box require
// a complete exclusion of both free bridge circles and both roots at 313.
#define SEVEN_PRICE_LIBRARY
#include "long_straight_price569.cpp"

namespace fixed_pair {
long long total,solved,fanvis,maxvis;
bool check(Arc z,int depth){
    ++total;
    // 598 is tip 630. T+ at zero would identify U with old 568.
    V u=tip(591,{569,598,568},z);
    if(cache.hit(rows[0]))return true;
    for(int sign:{1,-1}){
        int ok=root(592,569,u,p[599]-p[569],sign);
        if(ok<0)return true;
        if(ok){
            B unit(-S,S);
            V v=p[592]-p[569];
            p[592]=p[569]+V{meet(v.x,unit),meet(v.y,unit),meet(v.z,unit)};
            if(cache.hit(rows[1]))continue;
            for(int j=0;j<2;j++)p[592]=refine(p[592],p[569],p[591],p[599],B(1));
            if(cache.hit(rows[1]))continue;
            if(width(z)<=S/128 && price::complete_cover()){
                ++solved;
                fanvis+=price::visits;
                maxvis=max(maxvis,1LL*price::visits);
                continue;
            }
        }
        if(!depth){cerr<<"fail "<<z.d<<" "<<double(z.l)/S<<" "<<sign<<endl;return false;}
        // An unresolved root or incomplete inner cover forces a split.
        // Recheck both branches in both children.
        return check(child(z,false),depth-1)&&check(child(z,true),depth-1);
    }
    return true;
}

int run(){
    int prec;cin>>prec;assert(cin && prec==bits);
    for(int i=0;i<617;i++)for(B* x:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*x=B(l,h);
    }
    read_rows(rows[0]);read_rows(rows[1]);
    for(auto &g:price::rows)read_rows(g);
    cin>>ws;assert(cin.eof());
    cache.setup();price::cache.setup();
    price::a={313,415,206};price::b={313,534,207};
    for(int d:{1,-1})for(Arc z:{Arc{d,-S,0},Arc{d,0,S}})
        if(!check(z,24))return 1;
    cout<<total<<" "<<solved<<" "<<fanvis<<" "<<maxvis<<endl;
    return 0;
}
}
int main(){return fixed_pair::run();}
