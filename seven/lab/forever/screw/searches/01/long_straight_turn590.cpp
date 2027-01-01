// Crossings on the 235 fan while 591 rotates and 590 follows.
#include "long_straight_angles.hpp"

Edge leftEdge{235,591,115},rightEdge{235,588,116};
vector<Case> rows, bridgeRows;
Cache cache;
V original591;
long long dead=0, met=0, impossible=0, tests=0;
void visit(Arc h,Arc l,Arc r,int depth=0){
    ++tests;
    assert(tests<3000000);
    p[591]=original591;
    p[591]=p[115]+Edge{115,235,591}.ray(h);
    V a=tip(617,leftEdge,l), b=tip(618,rightEdge,r);
    // The Python driver excludes the negative root for 590.
    {
        V x=p[234]-p[115], y=p[591]-p[115];
        B t=meet(x.dot(y),B(1)-(x-y).mag()*half);
        t=meet(t,(x+y).mag()*half-B(1));
        assert(t.h<S && 2*t.l>-S);
        B k=((B(2)+B(4)*t)*(B(1)-t).inv()).root();
        p[590]=p[115]+(x+y+x.cross(y)*k)*(half*(B(1)+t).inv());
    }
    // This pool only uses indices through 618. The last tip is unset.
    if(cache.hit(bridgeRows)){++met;return;}
    // Three equivalent enclosures since a and b are unit vectors.
    B q=meet(a.dot(b),(a+b).mag()*half-B(1));
    q=meet(q,B(1)-(a-b).mag()*half);
    if(Big(2)*q.h<-S){++dead;return;}
    // Only the feasible part q >= -1/2 can contribute a solution.
    q.l=max(q.l,-S/2);
    if(q.h<S-S/500){
        B z=B(2)+B(4)*q;
        z.l=max(Z(0),z.l);
        B k=(z*(B(1)-q).inv()).root();
        bool hit=true;
        for(int sign:{1,-1}){
            V v=(a+b+a.cross(b)*(B(sign)*k))*(half*(B(1)+q).inv());
            p[619]=p[235]+v;
            if(!cache.hit(rows)){hit=false;break;}
        }
        if(hit){++impossible;return;}
    }
    if(depth>=60){
        cerr.precision(16); for(auto x:{h,l,r})cerr<<x.d<<" "<<x.l/double(S)<<" "<<x.h/double(S)<<"   ";
        cerr<<tests<<" unresolved\n";abort();
    }
    Z u=h.h-h.l, v=l.h-l.l, w=r.h-r.l;
    for(bool high:{false,true}){
        if(u>=v&&u>=w)visit(child(h,high),l,r,depth+1);
        else if(v>w)visit(h,child(l,high),r,depth+1);
        else visit(h,l,child(r,high),depth+1);
    }
}
int main(){
    for(int j=0;j<617;j++)for(B*b:{&p[j].x,&p[j].y,&p[j].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*b=B(lo,hi);
    }
    original591=p[591];
    read_rows(rows);read_rows(bridgeRows);
    cache.setup();
    int n;cin>>n;assert(cin&&n>0);
    for(int i=0;i<n;i++){
        Arc h=read_arc(),l=read_arc(),r=read_arc();
        visit(h,l,r);
    }
    assert(tests==2*(dead+met+impossible)-n);
    cout<<n<<" "<<tests<<" "<<dead<<" "<<met<<" "<<impossible<<endl;
}
