// Like long_straight_seven413.cpp, recording both signs. The four bits
// stand for (++),(+-),(-+),(--). Keep every unresolved branch.
#include "long_straight_refine.hpp"

int o, j, a, b, k, c, l;
V saved;
Cache cache;
vector<Case> central, first, second;
int excluded, kept;

void visit(Arc z, int depth) {
    p[a] = saved;
    V x = Edge{o,j,a}.ray(z);
    p[a] = p[o]+x;
    if(cache.hit(central)) {++excluded; return;}
    int mask = 0;
    for(int s : {-1, 1}) {
        int left = root(b,o,x,p[k]-p[o],s);
        if(left < 0) {++excluded; return;}
        if(left && cache.hit(first)) continue;
        for(int w : {-1, 1}) {
            int right = root(c,j,p[a]-p[j],p[l]-p[j],w);
            if(right < 0) {++excluded; return;}
            if(!left || !right || !cache.hit(second)) mask |= ((w==1 ? 1 : 2) * (s==1?1:4));
        }
    }
    if(!mask) {++excluded; return;}
    if(!depth) {
        assert(z.h-z.l==S/32768 && z.l%(S/32768)==0);
        cout << z.d << " " << z.l/(S/32768) << " " << mask << "\n";
        ++kept;
        return;
    }
    for(bool high : {false,true}) visit(child(z,high),depth-1);
}

int main() {
    int prec;
    cin >> prec >> o >> j >> a >> b >> k >> c >> l;
    assert(cin && prec==bits);
    for(int v : {o,j,a,b,k,c,l}) assert(0<=v && v<617);
    for(int i=0; i<617; i++) for(B *v : {&p[i].x,&p[i].y,&p[i].z}) {
        Z lo,hi; cin >> lo >> hi;
        assert(cin);
        *v = B(lo,hi);
    }
    saved = p[a];
    read_rows(central);
    read_rows(first);
    read_rows(second);
    cin >> ws;
    assert(cin.eof());
    cache.setup();
    for(int d : {-1,1}) for(Arc z : {Arc{d,-S,0},Arc{d,0,S}}) visit(z,15);
    cout << excluded << " " << kept << endl;
}
