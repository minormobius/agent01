// Parameterize from 171 rather than 345 to separate both folds at 175.
#define SEVEN_PRICE_LIBRARY
#include "long_straight_price569.cpp"

namespace quartet {
constexpr Z h=S/128;
V original, span566;
int scaled;

void rotate346(Arc z){
    // The starting direction is a reference direction, not another
    // distinct label. z=0 is legal and has no scaled difference.
    p[346]=original;
    p[346]=p[175]+Edge{175,171,346}.ray(z);
}

bool overlap(B x,B y){return x.l<=y.h && y.l<=x.h;}

bool wing(){
    for(int sign:{1,-1}){
        int ok=root(405,171,p[346]-p[171],p[347]-p[171],sign);
        if(ok<0)return false;
        if(!ok)return true;
        for(int m=0;m<2;m++)p[405]=refine(p[405],p[171],p[346],p[347],B(1));
        if(!cache.hit(contacts[1]))return true;
    }
    return false;
}

bool blocked(V u){
    V w=p[566];
    if(!(overlap(w.x,span566.x)&&overlap(w.y,span566.y)&&overlap(w.z,span566.z)))return true;
    if(cache.hit(contacts[3]))return true;
    // w-346 is perpendicular to u and to the sum of the two unit
    // rays from 175. Test both senses of their common normal.
    V dir=u.cross((p[346]-p[175])+(w-p[175]));
    if(!dir.mag().l)return false;
    for(int sign:{-1,1}){
        delta[566]={346,dir*B(sign)};
        bool hit=cache.hit(contacts[3]);
        delta[566].k=-1;
        if(!hit)return false;
    }
    ++scaled;
    return true;
}

bool possible(Arc z,Arc y){
    rotate346(z);
    if(cache.hit(contacts[0])||!wing())return false;
    V u=turn(567,{175,346,171},y);
    if(5*Big((p[567]-p[345]).mag().h)<3*Big(S))return false;
    if(cache.hit(contacts[2]))return false;
    for(int sign:{1,-1}){
        int ok=root(566,175,u,p[345]-p[175],sign);
        if(ok<0)return false;
        if(!ok)return true;
        for(int m=0;m<3;m++)p[566]=refine(p[566],p[175],p[567],p[345],B(1));
        if(!blocked(u))return true;
    }
    return false;
}

void split(Arc z,Arc y){
    ++products;
    if(!possible(z,y))return;
    assert(max(width(y),width(z))>S/512);
    for(bool high:{false,true}){
        if(width(y)>width(z))split(z,child(y,high));
        else split(child(z,high),y);
    }
}

void old(int d,int l,int r){
    products=scaled=0;
    for(int i=l;i<r;i++)for(int s:{1,-1})for(Arc y:{Arc{s,-S,0},Arc{s,0,S}})
        split({d,i*h,(i+1)*h},y);
    cout<<"old "<<d<<" "<<l<<" "<<r<<" "<<products<<" "<<scaled<<endl;
}

bool blocked569(){
    vector<Arc> left,right;
    for(int s:{-1,1})for(Arc z:{Arc{s,0,S},Arc{s,-S,0}}){
        screen(0,z,left);
        screen(1,z,right);
    }
    visits=0;
    for(Arc u:left)for(Arc v:right)
        for(int s:{-1,1})for(Arc z:{Arc{s,0,S},Arc{s,-S,0}})
            if(!cover(u,v,z,33))return false;
    return true;
}

void fan345(int d,int l,int r){
    long long cost=0;
    int count=0;
    for(int i=l;i<r;i++){
        rotate346({d,i*h,(i+1)*h});
        for(int x=-8;x<10;x+=4){
            turn(566,{175,345,176},{-1,x*h,min(x+4,10)*h});
            assert(price::complete_cover());
            ++count;
            cost+=price::visits;
        }
    }
    cout<<"345 "<<d<<" "<<l<<" "<<r<<" "<<count<<" "<<cost<<endl;
}

void run(){
    int prec;
    cin>>prec;
    assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,r;cin>>l>>r;assert(cin);*v=B(l,r);
    }
    for(auto &group:contacts)read_rows(group);
    for(auto &group:price::rows)read_rows(group);
    for(auto &group:rows)read_rows(group);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    price::cache.setup();
    price::a={345,566,175};
    price::b={345,569,176};
    t=569;j=345;k=568;c=176;
    original=p[346];
    // Negative controls with the unmodified old disk.
    assert(!price::complete_cover());
    turn(566,{175,345,176},{-1,-8*h,10*h});
    span566=p[566];
    delta[566].k=-1;
    // T+ zero at 346 and the entire 567 circle include the original.
    bool survives=false;
    for(int s:{-1,1})for(int i=-128;i<128;i++)
        if(possible({1,0,0},{s,i*h,(i+1)*h}))survives=true;
    assert(survives);

    old(1,-128,-8);
    old(1,40,64);
    old(-1,-86,128);
    // No rows of either free fan use 405 or 567. At 345, 619
    // is a sphere root. Only afterwards use it as a tip for 569.
    fan345(1,64,128);
    fan345(-1,-128,-86);
    turn(566,{175,345,176},{-1,-8*h,10*h});
    long long cost=0;
    for(int i=-8;i<40;i++){
        rotate346({1,i*h,(i+1)*h});
        assert(blocked569());
        cost+=visits;
    }
    cout<<"569 1 -8 40 48 "<<cost<<endl;
}
}
int main(){quartet::run();}
