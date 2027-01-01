// Choose the two triangles on the 429 side before placing old site 560.
#include "long_straight_refine.hpp"

Cache cache;
vector<Case> firstRows, local, finish, L337, R337, leftRows, rightRows, other, across;
vector<Arc> xs, ys, xs337, ys337, theta;
int calls, leaves, visits, limit, by337, by333, by560;

// q < -1/2 rules out both signs. An unresolved root never proves a leaf.
int place(int k,int t,V a,V b,int s){
    int ok=root(629,t,a,b,s);
    if(ok>0){
        V v=p[629]-p[t];
        B unit(-S,S);
        p[k]=p[t]+V{meet(v.x,unit),meet(v.y,unit),meet(v.z,unit)};
    }
    return ok;
}

// The first two new sites at 334 stay fixed throughout each inner cover.
// Test all positions of the old 560 in the necessary band, and both
// final choices for the new bridge 619 between 334 and 560.
bool closeup(Arc th,int depth){
    V a=Edge{334,186,187}.ray(th),b=p[618]-p[334];
    p[560]=p[334]+a;
    for(int s:{1,-1}){
        int ok=place(619,334,a,b,s);
        if(ok<0)return true;
        if(ok&&cache.hit(finish))continue;
        return depth&&closeup(child(th,false),depth-1)&&closeup(child(th,true),depth-1);
    }
    return true;
}
bool closed(){
    for(auto th:theta)if(!closeup(th,9))return false;
    ++by560;
    return true;
}

// None of the following tests depends on 560, 561 or 619.
bool bridge(Arc x,bool left,int depth){
    tip(623,left?Edge{337,428,184}:Edge{337,558,183},x);
    if(cache.hit(left?L337:R337))return true;
    return depth&&bridge(child(x,false),left,depth-1)&&bridge(child(x,true),left,depth-1);
}
bool blocked337(){
    for(auto x:xs337)if(!bridge(x,true,14))return false;
    for(auto y:ys337)if(!bridge(y,false,14))return false;
    ++by337;
    return true;
}
bool inner(Arc x,Arc y,int depth){
    if(++visits>limit)return false;
    V a=tip(620,{333,429,187},x);
    V b=tip(621,{333,523,188},y);
    if(cache.hit(leftRows)||cache.hit(rightRows))return true;
    for(int s:{1,-1}){
        int ok=place(622,333,a,b,s);
        if(ok<0)return true;
        if(ok&&(cache.hit(across)||cache.hit(other)))continue;
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return inner(child(x,false),y,depth-1)&&inner(child(x,true),y,depth-1);
        return inner(x,child(y,false),depth-1)&&inner(x,child(y,true),depth-1);
    }
    return true;
}
bool blocked333(int depth){
    assert(visits<INT_MAX-20000);
    limit=visits+(depth<9?40:depth<16?150:depth<24?1800:10000);
    int levels=depth<10?10:depth<16?16:depth<24?25:36;
    for(auto x:xs)for(auto y:ys)if(!inner(x,y,levels))return false;
    ++by333;
    return true;
}

bool visit(Arc x,Arc y,int depth=0){
    assert(++calls<800000);
    tip(617,{334,429,187},x);
    tip(618,{334,617,429},y);
    // Only try the more expensive 333 cover in one quadrant.
    bool attempt=x.d<0&&y.d<0&&x.h<=0&&y.h<=0;
    if(cache.hit(firstRows)||cache.hit(local)||closed()||blocked337()||
            (attempt&&blocked333(depth))){
        ++leaves;
        return true;
    }
    if(depth>=46)return false;
    if(x.h-x.l>=y.h-y.l)
        return visit(child(x,false),y,depth+1)&&visit(child(x,true),y,depth+1);
    return visit(x,child(y,false),depth+1)&&visit(x,child(y,true),depth+1);
}

int count_rows(){
    int n;cin>>n;assert(cin&&n>0);return n;
}
int main(){
    int prec;
    cin>>prec;
    assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    for(auto rows:{&firstRows,&local,&finish,&L337,&R337,&leftRows,&rightRows,&other,&across}){
        int n=count_rows();
        while(n--){
            Case c;
            for(int& i:c){cin>>i;assert(cin&&i>=0&&i<=623);}
            rows->push_back(terms(c));
        }
    }
    for(auto list:{&theta,&xs337,&ys337,&xs,&ys}){
        int n=count_rows();
        while(n--)list->push_back(read_arc());
    }
    cache.setup();
    int n=count_rows();
    while(n--){
        auto x=read_arc(),y=read_arc();
        if(!visit(x,y))return 1;
    }
    cin>>ws;
    assert(cin.eof());
    cout<<"link 334 leaves "<<leaves<<" local "<<leaves-by560-by337-by333
        <<" 560 "<<by560<<" 337 "<<by337<<" 333 "<<by333<<" inner visits "<<visits<<endl;
}
