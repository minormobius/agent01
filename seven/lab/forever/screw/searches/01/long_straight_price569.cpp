// One three-old-face star with both bridge tips free.
#define SEVEN_ENDS_LIBRARY
#include "long_straight_five426.cpp"

namespace price {

Edge a,b;
Cache cache;
vector<Case> rows[3];
int visits;

bool cover(Arc x,Arc y,int depth){
    if(++visits>1000000)return false;
    V u=tip(617,a,x);
    if(cache.hit(rows[0]))return true;
    V v=tip(618,b,y);
    if(cache.hit(rows[1]))return true;
    for(int sign:{1,-1}){
        int ok=root(619,a.t,u,v,sign);
        if(ok<0)return true;
        if(ok){
            // A unit ray can have no component outside [-1,1].
            // This also bounds determinants on wide control boxes.
            V r=p[619]-p[a.t];
            B unit(-S,S);
            p[619]=p[a.t]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
            if(cache.hit(rows[2]))continue;
        }
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return cover(child(x,false),y,depth-1) && cover(child(x,true),y,depth-1);
        return cover(x,child(y,false),depth-1) && cover(x,child(y,true),depth-1);
    }
    return true;
}

bool complete_cover(){
    visits=0;
    for(int i:{1,-1})for(int j:{1,-1})
        for(Arc x:{Arc{i,-S,0},Arc{i,0,S}})for(Arc y:{Arc{j,-S,0},Arc{j,0,S}})
            if(!cover(x,y,42))return false;
    return true;
}

int leaves;
long long cost;

bool band(Arc x,Arc y,int sign){
    turn(566,{175,345,176},x);
    V ray=turn(567,{175,566,345},y);
    if(root(346,175,ray,p[171]-p[175],1)!=1)return false;
    for(int i=0;i<3;i++)p[346]=refine(p[346],p[175],p[567],p[171],B(1));
    if(a.t==291){
        if(root(405,171,p[346]-p[171],p[347]-p[171],sign)!=1)return false;
        for(int i=0;i<3;i++)p[405]=refine(p[405],p[171],p[346],p[347],B(1));
    }
    return complete_cover();
}

void split(Arc x,Arc y,int sign,int depth){
    if(band(x,y,sign)){
        ++leaves;
        cost+=visits;
        return;
    }
    assert(depth>0);
    for(bool hi:{false,true}){
        if(width(x)>width(y))split(child(x,hi),y,sign,depth-1);
        else split(x,child(y,hi),sign,depth-1);
    }
}

int run(int argc,char** argv){
    int prec;
    cin>>prec>>a.t>>a.i>>a.j>>b.t>>b.i>>b.j;
    assert(cin && prec==bits && a.t==b.t);
    for(int i:{a.t,a.i,a.j,b.i,b.j})assert(0<=i && i<617);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    for(auto &group:rows)read_rows(group);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    if(argc==1){
        if(!complete_cover())return 1;
        cout<<visits<<endl;
    }else{
        assert(argc==2 && string(argv[1])=="--band");
        assert(a.t==345 || a.t==291);
        for(int i=a.t==345?-8:1;i<10;i++){
            Arc x{-1,i*(S/128),(i+1)*(S/128)}, y{1,0,S/16};
            split(x,y,1,12);
            if(a.t==291)split(x,y,-1,12);
        }
        cout<<leaves<<" "<<cost<<endl;
        if(a.t==345){
            leaves=0;
            cost=0;
            for(int i=5;i<10;i++)
                split({-1,i*(S/128),(i+1)*(S/128)},{1,17*(S/128),40*(S/128)},1,12);
            cout<<leaves<<" "<<cost<<endl;
        }
    }
    return 0;
}
}

#ifndef SEVEN_PRICE_LIBRARY
int main(int argc,char** argv){return price::run(argc,argv);}
#endif
