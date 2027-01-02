// The last near-return of the inner point at 344 to the old vertex 177.
#define SEVEN_PRICE_LIBRARY
#include "long_straight_price569.cpp"

namespace projection {
int count344, sectors;

bool near344(V b,V c){
    V w=p[177]-p[344], a=p[176]-p[344], d=p[619]-p[344];
    if((d-w).mag().h>=S/1024 || (b-a).mag().h>=S/1024)return false;
    // delta at the first tip is a positive multiple of b-a.
    if(delta[617].k!=176 || w.dot(delta[617].dir).l<0)return false;
    V h=p[178]-p[177], j=p[343]-p[177], f=p[407]-p[177], k=c*B(-1);
    V q=a-w*half;
    return w.dot(h).h < -S/4 && w.dot(j).h < -S/4 && w.dot(f).h < -S/4 &&
           det(w,h,j).l>S/8 && det(w,j,f).l>S/8 &&
           det(w,f,k).l>S/8 && det(w,k,h).l>S/8 &&
           q.dot(h).l>S/10 && q.dot(k).l>S/10;
}

bool block(Arc x, Arc y, int depth){
    assert(++count344<1000000);
    V b=tip(617,{344,568,176},x);
    if(cache.hit(rows[0]))return true;
    V c=tip(618,{344,407,177},y);
    if(cache.hit(rows[1]))return true;
    for(int s:{1,-1}){
        int ok=root(619,344,b,c,s);
        if(ok<0)return true;
        if(ok){
            // Intersect the broad root enclosure with the unit ray box
            // before taking determinants and squared distances.
            B unit(-S,S);
            V r=p[619]-p[344];
            p[619]=p[344]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
            if(cache.hit(rows[2]))continue;
        }
        if(ok && near344(b,c)){
            ++sectors;
            continue;
        }
        if(!depth)return false;
        if(width(x)>=width(y))
            return block(child(x,false),y,depth-1)&&block(child(x,true),y,depth-1);
        return block(x,child(y,false),depth-1)&&block(x,child(y,true),depth-1);
    }
    return true;
}

int run(){
    int prec;
    cin>>prec>>t;
    assert(cin && prec==bits && (t==344||t==572||t==310));
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    for(int i=0;i<(t==572?4:3);i++)read_rows(rows[i]);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    vector<Arc> all;
    for(int s:{-1,1})for(Arc z:{Arc{s,0,S},Arc{s,-S,0}})all.push_back(z);
    if(t==344){
        for(auto x:all)for(auto y:all)if(!block(x,y,42))return 1;
        assert(sectors);
        cout<<"344 visits, sectors "<<count344<<" "<<sectors<<endl;
    }else if(t==310){
        price::a={310,530,204};
        price::b={310,426,203};
        for(int i=0;i<3;i++)price::rows[i]=rows[i];
        price::cache.setup();
        if(!price::complete_cover())return 1;
        cout<<"310 visits "<<price::visits<<endl;
    }else{
        j=573; k=308; c=202;
        vector<Arc> left,right;
        for(Arc z:all){
            screen(0,z,left);
            screen(1,z,right);
        }
        for(auto l:left)for(auto r:right)for(auto x:all)
            if(!cover(l,r,x,52))return 1;
        cout<<"572 visits "<<visits<<endl;
    }
    return 0;
}
}
#ifndef SEVEN_PROJECTION_LIBRARY
int main(){return projection::run();}
#endif
