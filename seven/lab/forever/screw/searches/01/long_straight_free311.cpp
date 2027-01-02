// Both bridge angles and the first internal angle are free.
// The last vertex lies on the two branches of a three-sphere intersection.
#include "long_straight_refine.hpp"
#include <string>

int t, j, k, c;
vector<Case> rows[4];
Cache cache;
int visits, leaves[4];

Z width(Arc z){return z.h-z.l;}

void screen(int side,Arc z,vector<Arc>& keep){
    tip(617+side,{t,side?k:j,c},z);
    if(cache.hit(rows[side])){
        ++leaves[side];
        return;
    }
    if(width(z)<=S/64){
        keep.push_back(z);
        return;
    }
    for(bool high:{false,true})screen(side,child(z,high),keep);
}

bool cover(Arc a,Arc b,Arc x,int depth){
    if(++visits>1000000)return false;
    tip(617,{t,j,c},a);
    if(cache.hit(rows[0])){++leaves[0];return true;}
    V v=tip(618,{t,k,c},b);
    if(cache.hit(rows[1])){++leaves[1];return true;}
    V u=tip(619,{t,617,j},x);
    if(cache.hit(rows[2])){++leaves[2];return true;}
    for(int sign:{-1,1}){
        int ok=root(620,t,u,v,sign);
        if(ok<0)break;
        if(ok&&cache.hit(rows[3]))continue;
        if(!depth)return false;
        if(width(x)>=width(a)&&width(x)>=width(b))
            return cover(a,b,child(x,false),depth-1)&&cover(a,b,child(x,true),depth-1);
        if(width(a)>=width(b))
            return cover(child(a,false),b,x,depth-1)&&cover(child(a,true),b,x,depth-1);
        return cover(a,child(b,false),x,depth-1)&&cover(a,child(b,true),x,depth-1);
    }
    ++leaves[3];
    return true;
}

#ifndef SEVEN_FAN_LIBRARY
int main(int argc,char**argv){
    int prec,n;
    cin>>prec>>n>>t>>j>>k>>c;
    assert(cin&&prec==bits&&n==617);
    for(int z:{t,j,k,c})assert(0<=z&&z<n);
    for(int i=0;i<n;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    if(argc==2 && (string(argv[1])=="--turn426" || string(argv[1])=="--wide426")){
        assert(t==426 && c==203 && j==310 && k==309);
        // T+ from 204 about 203--310. As for a new tip, zero is
        // excluded by injectivity, so delta[426] may be used.
        Z length=5;
        if(string(argv[1])=="--wide426") cin>>length;
        assert(cin && 0<length && length<=4096);
        tip(426,{203,310,204},Arc{1,-length*(S/4096),0});
    }else if(argc==2 && string(argv[1])=="--frame567"){
        assert(t==567 && j==346 && k==566 && c==175);
        // Only in the frame of long_straight_frame567.py, 0 < w <= 1/8000.
        // Divide 567 minus 345 by 2 R w / (1 + w^2) before taking signs.
        delta[567]={345,V{B(0),B(0,(S+7999)/8000),B(1)}};
    }else if(argc!=1){
        // Only for the T+ turn of 429 about 187--333 from 188.
        // Parameter zero coincides with 188, forbidden by injectivity.
        assert(argc==2&&string(argv[1])=="--turn429"&&t==429);
        Z l,h;cin>>l>>h;assert(cin&&-S<=l&&l<=h&&h<=0);
        V u=p[333]-p[187],v=p[188]-p[187];
        delta[429]={188,((u-v*2)*B(l,h)+u.cross(v)*2)*B(-1)};
    }
    for(auto &group:rows)read_rows(group);
    cin>>ws;assert(cin.eof());
    cache.setup();
    vector<Arc> a,b,turn;
    for(int d:{-1,1})for(Arc z:{Arc{d,0,S},Arc{d,-S,0}}){
        screen(0,z,a);
        screen(1,z,b);
        turn.push_back(z);
    }
    for(Arc l:a)for(Arc r:b)for(Arc x:turn)
        if(!cover(l,r,x,52))return 1;
    cout<<visits;
    for(int n:leaves)cout<<" "<<n;
    cout<<endl;
}
#endif
