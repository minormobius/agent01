// Project a pair of old sites onto the turn of its first member.
// Every surviving 1/2048 interval is returned, including unresolved roots.
#include "long_straight_refine.hpp"
#include <string>

int depth = 11;
int o, j, a, b, k;
V saved;
Cache cache;
vector<Case> first, both;
int contacts, pieces;

void visit(Arc z, int remaining) {
    p[a] = saved;
    V x = Edge{o,j,a}.ray(z);
    p[a] = p[o]+x; // This is an old site, so do not cancel the zero turn.
    if(cache.hit(first)) {++contacts; return;}
    int mask = 0;
    for(int s : {-1,1}) {
        int ok = root(b,o,x,p[k]-p[o],s);
        if(ok < 0) {++contacts; return;}
        if(!ok || !cache.hit(both)) mask |= (s==1 ? 1 : 2);
    }
    if(!mask) {++contacts; return;}
    if(!remaining) {
        assert(z.h-z.l == (S>>depth) && z.l%(S>>depth) == 0);
        cout << z.d << " " << z.l/(S>>depth) << " " << mask << "\n";
        ++pieces;
        return;
    }
    for(bool high : {false,true}) visit(child(z,high),remaining-1);
}

int main(int argc, char** argv) {
    if(argc != 1) {
        assert(argc==2 && string(argv[1])=="--empty");
        depth = 15;
    }
    int prec;
    cin >> prec >> o >> j >> a >> b >> k;
    assert(cin && prec==bits);
    for(int i : {o,j,a,b,k}) assert(0<=i && i<617);
    for(int i=0; i<617; i++) for(B *v : {&p[i].x,&p[i].y,&p[i].z}) {
        Z l,h; cin >> l >> h;
        assert(cin);
        *v = B(l,h);
    }
    saved = p[a];
    read_rows(first);
    read_rows(both);
    cin >> ws;
    assert(cin.eof());
    cache.setup();
    for(int d : {-1,1}) for(Arc z : {Arc{d,-S,0},Arc{d,0,S}}) visit(z,depth);
    cout << contacts << " " << pieces << endl;
}
