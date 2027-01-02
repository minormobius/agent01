// Cover two linked pairs of old sites on 1/64 cells.
#include "long_straight_refine.hpp"

int o,j,a,b,k,v,w,c,d,l;
V pa,pc;
vector<Case> first, leftwing, second, rightwing, between;
Cache cache;
vector<Arc> first_arcs;
int products, keeps;

V place_first(Arc r) {
    if(a==573) return tip(a,{o,j,203},r);
    p[a]=pa;
    V t=Edge{o,j,a}.ray(r);
    p[a]=p[o]+t;
    return t;
}

void collect(Arc r, int depth) {
    V t=place_first(r);
    if(cache.hit(first)) return;
    for(int sign : {-1,1}) {
        int ok=root(b,o,t,p[k]-p[o],sign);
        if(ok<0) return;
        if(ok && cache.hit(leftwing)) continue;
        if(!depth) first_arcs.push_back(r);
        else for(bool high : {false,true}) collect(child(r,high),depth-1);
        return;
    }
}

void combine(Arc x, Arc y, V u) {
    ++products;
    V t=place_first(y);
    int mask=0;
    for(int s : {-1,1}) {
        int r=root(b,o,t,p[k]-p[o],s);
        if(r<0) return;
        if(r && cache.hit(leftwing)) continue;
        for(int z : {-1,1}) {
            int ok=root(d,v,u,p[l]-p[v],z);
            if(ok<0) break;
            if(ok && cache.hit(rightwing)) continue;
            if(ok && r && cache.hit(between)) continue;
            mask |= z>0 ? 1 : 2;
        }
    }
    if(!mask) return;
    assert(x.h-x.l==S/64 && x.l%(S/64)==0);
    assert(y.h-y.l==S/64 && y.l%(S/64)==0);
    cout<<x.d<<" "<<x.l/(S/64)<<" "<<y.d<<" "<<y.l/(S/64)<<" "<<mask<<"\n";
    ++keeps;
}

void sweep(Arc x, int depth) {
    p[c]=pc;
    V u=Edge{v,w,c}.ray(x);
    p[c]=p[v]+u;
    if(cache.hit(second)) return;
    if(depth) {
        for(bool h : {false,true}) sweep(child(x,h),depth-1);
        return;
    }
    for(Arc y : first_arcs) combine(x,y,u);
}

int main() {
    int prec;
    cin>>prec>>o>>j>>a>>b>>k>>v>>w>>c>>d>>l;
    assert(cin && prec==bits);
    for(int i : {o,j,a,b,k,v,w,c,d,l}) assert(0<=i && i<617);
    for(int i=0; i<617; ++i) for(B *u : {&p[i].x,&p[i].y,&p[i].z}) {
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *u=B(lo,hi);
    }
    for(auto group : {&first,&leftwing,&second,&rightwing,&between}) read_rows(*group);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    pa=p[a]; pc=p[c];
    for(int s : {1,-1}) for(Arc t : {Arc{s,-S,0},Arc{s,0,S}}) collect(t,6);
    for(int s : {1,-1}) for(Arc t : {Arc{s,-S,0},Arc{s,0,S}}) sweep(t,6);
    cout<<first_arcs.size()<<" "<<products<<" "<<keeps<<endl;
}
