// Project an arbitrary 426 onto cells compatible with the old disk
// and at least one possible position of the bridge on 310--426.
#include "long_straight_refine.hpp"
#include <string>

Cache cache;
vector<Case> outer, middle, inner, bridge;
int leaves, cells, blocked, tests;
bool disk_only=false;

bool test(Arc x, int depth) {
    tip(617, {310,426,203}, x);
    ++tests;
    if(cache.hit(bridge)) return true;
    if(!depth) return false;
    return test(child(x,false),depth-1) && test(child(x,true),depth-1);
}

bool blocked_bridge() {
    for(int d : {1,-1}) for(Arc r : {Arc{d,-S,0},Arc{d,0,S}})
        if(!test(r,9)) return false;
    return true;
}

void sweep(Arc z, int depth) {
    // The zero of T+ would identify 426 with 204.
    V x = tip(426, {203,310,204}, z);
    if(cache.hit(outer)) {++leaves; return;}
    int mask = 0;
    for(int s : {-1,1}) {
        int ok = root(309,203,x,p[202]-p[203],s);
        if(ok < 0) break;
        if(!ok) {mask=3; break;}
        if(cache.hit(middle)) continue;
        bool live = inner.empty(); // With 572 free, omit the 573 test.
        if(!live) for(int w : {-1,1}) {
            int result = root(573,202,p[309]-p[202],p[572]-p[202],w);
            if(result < 0) break;
            if(!result || !cache.hit(inner)) {live=true; break;}
        }
        if(!live) continue;
        // This test is independent of the position of 573.
        if(!disk_only && blocked_bridge()) {++blocked; continue;}
        mask |= s>0 ? 1 : 2;
    }
    if(!mask) {++leaves; return;}
    if(!depth) {
        assert(z.h-z.l==S/4096 && z.l%(S/4096)==0);
        cout << z.d << " " << z.l/(S/4096) << " " << mask << "\n";
        ++cells;
        return;
    }
    for(bool h : {false,true}) sweep(child(z,h),depth-1);
}

int main(int argc, char** argv) {
    disk_only=argc==2 && string(argv[1])=="--disk-only";
    assert(argc==1 || disk_only || (argc==2 && string(argv[1])=="--free572"));
    int prec;
    cin >> prec;
    assert(cin && prec==bits);
    for(int i=0; i<617; ++i) for(B *v : {&p[i].x,&p[i].y,&p[i].z}) {
        Z lo,hi;
        cin >> lo >> hi;
        assert(cin);
        *v = B(lo,hi);
    }
    read_rows(outer);
    read_rows(middle);
    if(argc==1 || disk_only) read_rows(inner);
    read_rows(bridge);
    cin >> ws;
    assert(cin.eof());
    cache.setup();
    for(int d : {1,-1}) for(Arc u : {Arc{d,-S,0},Arc{d,0,S}}) sweep(u,12);
    cout << leaves << " " << cells << " " << blocked << " " << tests << endl;
}
